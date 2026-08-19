const { app, BrowserWindow, nativeImage, dialog } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');

const isDev = process.env.NODE_ENV === 'development';

// ─── Backend process handle ───────────────────────────────────────────────────
let backendProcess = null;

/**
 * Resolve the path to the Spring Boot JAR.
 * - In development: use the Maven target directory directly.
 * - In production:  the JAR is bundled via electron-builder extraResources.
 */
function getJarPath() {
  if (isDev) {
    return path.join(__dirname, '../backend/target/backend-0.0.1-SNAPSHOT.jar');
  }
  return path.join(process.resourcesPath, 'backend.jar');
}

/**
 * Resolve external application.properties for the backend.
 * In production this sits next to the JAR in resources/.
 */
function getPropsPath() {
  if (isDev) {
    return path.join(__dirname, '../backend/src/main/resources/application.properties');
  }
  return path.join(process.resourcesPath, 'application.properties');
}

/**
 * Locate the java executable. Falls back to plain 'java' on PATH.
 */
function getJavaExe() {
  // 1. Check bundled JRE in electron resources
  const bundledJre = path.join(process.resourcesPath, 'jre', 'bin', 'java.exe');
  if (fs.existsSync(bundledJre)) return bundledJre;

  // 2. Check local dev JAVA_HOME
  const javaHome = process.env.JAVA_HOME;
  if (javaHome) {
    const candidate = path.join(javaHome, 'bin', 'java.exe');
    if (fs.existsSync(candidate)) return candidate;
  }
  return 'java'; // 3. Fallback to system PATH
}

/**
 * Launch the Spring Boot backend as a child process.
 * Passes the external config file location so DB credentials can be edited
 * without repackaging the app.
 */
function startBackend() {
  const jarPath = getJarPath();
  const propsPath = getPropsPath();

  if (!fs.existsSync(jarPath)) {
    // In dev mode the JAR may not be built yet — skip gracefully
    if (isDev) {
      console.warn('[Backend] JAR not found at', jarPath, '- skipping auto-launch in dev mode.');
      return;
    }
    dialog.showErrorBox(
      'Backend Missing',
      `Could not find the backend JAR at:\n${jarPath}\n\nPlease reinstall the application.`
    );
    app.quit();
    return;
  }

  const javaExe = getJavaExe();
  const normalizedProps = propsPath.replace(/\\/g, '/');
  const args = [
    '-jar', jarPath,
    `--spring.config.location=file:${normalizedProps}`,
  ];

  console.log('[Backend] Launching:', javaExe, args.join(' '));

  // Log backend output to a persistent log file in user data directory
  const logDir = path.join(app.getPath('userData'), 'logs');
  if (!fs.existsSync(logDir)) {
    try { fs.mkdirSync(logDir, { recursive: true }); } catch (_) {}
  }
  const logStream = fs.createWriteStream(path.join(logDir, 'backend.log'), { flags: 'a' });

  backendProcess = spawn(javaExe, args, {
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });

  backendProcess.stdout.on('data', (d) => {
    process.stdout.write(`[Backend] ${d}`);
    logStream.write(d);
  });
  backendProcess.stderr.on('data', (d) => {
    process.stderr.write(`[Backend] ${d}`);
    logStream.write(d);
  });

  backendProcess.on('error', (err) => {
    if (err.code === 'ENOENT') {
      dialog.showErrorBox(
        'Java Not Found',
        'Apple Village requires Java 21 to run the backend service.\n\n' +
        'Please install Java 21 (JDK or JRE) from:\nhttps://adoptium.net/\n\n' +
        'Then restart the application.'
      );
    } else {
      dialog.showErrorBox('Backend Error', `Failed to start backend:\n${err.message}`);
    }
    app.quit();
  });

  backendProcess.on('exit', (code, signal) => {
    if (code !== 0 && code !== null) {
      console.error(`[Backend] Exited with code ${code}`);
    }
    backendProcess = null;
  });
}

/**
 * Poll the backend health endpoint until it responds (or we time out).
 * Resolves when ready, rejects on timeout.
 */
function waitForBackend(timeoutMs = 60000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();

    const check = () => {
      http.get('http://localhost:8081/api/products', (res) => {
        if (res.statusCode < 500) {
          resolve();
        } else {
          retry();
        }
      }).on('error', () => {
        retry();
      });
    };

    const retry = () => {
      if (Date.now() - start > timeoutMs) {
        reject(new Error('Backend did not start within 60 seconds.'));
        return;
      }
      setTimeout(check, 1000);
    };

    check();
  });
}

function killBackend() {
  if (backendProcess) {
    console.log('[Backend] Shutting down...');
    backendProcess.kill('SIGTERM');
    backendProcess = null;
  }
}

// ─── Window management ────────────────────────────────────────────────────────
let mainWindow = null;
let splashWindow = null;

function createSplash() {
  splashWindow = new BrowserWindow({
    width: 380,
    height: 300,
    frame: false,
    transparent: false,
    resizable: false,
    center: true,
    skipTaskbar: true,
    backgroundColor: '#09090b',
    webPreferences: { nodeIntegration: false, contextIsolation: true },
  });
  splashWindow.loadFile(path.join(__dirname, 'splash.html'));
}

function setSplashStatus(msg) {
  if (splashWindow && !splashWindow.isDestroyed()) {
    splashWindow.setTitle(`splash:${msg}`);
    splashWindow.webContents.executeJavaScript(
      `document.getElementById('status-msg') && (document.getElementById('status-msg').textContent = ${JSON.stringify(msg)})`
    ).catch(() => {});
  }
}

function createMainWindow() {
  const iconPath = path.join(__dirname, '../assets/icon.ico');
  const iconImage = nativeImage.createFromPath(iconPath);

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: 'Apple Village',
    icon: iconImage,
    show: false, // show only after backend is ready
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  if (!iconImage.isEmpty()) mainWindow.setIcon(iconImage);

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    if (splashWindow && !splashWindow.isDestroyed()) {
      splashWindow.destroy();
      splashWindow = null;
    }
    mainWindow.show();
  });

  mainWindow.on('closed', () => { mainWindow = null; });
}

// ─── App lifecycle ────────────────────────────────────────────────────────────
app.whenReady().then(async () => {
  // In production always launch the backend. In dev, only if JAR exists.
  const jarExists = fs.existsSync(getJarPath());

  if (!isDev || jarExists) {
    createSplash();
    setSplashStatus('Starting backend services...');
    startBackend();

    try {
      setSplashStatus('Waiting for database connection...');
      await waitForBackend(60000);
      setSplashStatus('Loading application...');
    } catch (err) {
      if (splashWindow && !splashWindow.isDestroyed()) splashWindow.destroy();
      const logPath = path.join(app.getPath('userData'), 'logs', 'backend.log');
      dialog.showErrorBox(
        'Backend Startup Failed',
        'The Apple Village backend service did not start in time.\n\n' +
        'Please check:\n' +
        '  • Java 21 is installed\n' +
        '  • Port 8081 is not being used by another application\n' +
        `  • Detailed log file: ${logPath}\n\n` +
        `Error: ${err.message}`
      );
      killBackend();
      app.quit();
      return;
    }
  }

  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', () => {
  killBackend();
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  killBackend();
});
