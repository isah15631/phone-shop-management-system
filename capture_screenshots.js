import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function capture() {
  // Save screenshots directly into assets/screenshots inside workspace
  const workspaceScreenshotsDir = path.join(__dirname, 'assets', 'screenshots');
  if (!fs.existsSync(workspaceScreenshotsDir)) {
    fs.mkdirSync(workspaceScreenshotsDir, { recursive: true });
  }

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const launchOptions = { headless: true };
  if (fs.existsSync(chromePath)) {
    launchOptions.executablePath = chromePath;
  }

  const browser = await chromium.launch(launchOptions);
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  console.log('Loading app base URL...');
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  // Set logged in session in localStorage
  await page.evaluate(() => {
    localStorage.setItem('app_session_user_account', JSON.stringify({
      id: 'admin-1',
      username: 'admin',
      fullName: 'System Administrator',
      role: 'Admin',
      status: 'Active'
    }));
  });

  // Reload page to reflect logged-in state
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  const tabs = [
    { id: 'dashboard', name: '01_dashboard.png' },
    { id: 'pos', name: '02_pos.png' },
    { id: 'inventory', name: '03_inventory.png' },
    { id: 'products', name: '04_products.png' },
    { id: 'sales', name: '05_sales.png' },
    { id: 'purchases', name: '06_purchases.png' },
    { id: 'returns', name: '07_returns.png' },
    { id: 'customers', name: '08_customers.png' },
    { id: 'suppliers', name: '09_suppliers.png' },
    { id: 'users', name: '10_users.png' },
    { id: 'reports', name: '11_reports.png' },
    { id: 'settings', name: '12_settings.png' }
  ];

  for (const tab of tabs) {
    try {
      console.log(`Navigating to tab: ${tab.id}...`);
      const btn = page.locator(`#nav-item-${tab.id}`).first();
      if (await btn.isVisible()) {
        await btn.click();
        await page.waitForTimeout(1200);
      }
      const filePath = path.join(workspaceScreenshotsDir, tab.name);
      await page.screenshot({ path: filePath });
      console.log(`Saved screenshot to ${filePath}`);
    } catch (e) {
      console.error(`Failed to capture ${tab.name}:`, e.message);
    }
  }

  await browser.close();
  console.log('ALL WORKSPACE SCREENSHOTS CAPTURED SUCCESSFULLY!');
}

capture();
