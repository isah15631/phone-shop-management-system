# Apple Village — Portable Standalone Edition

## Overview

Apple Village is now a **100% self-contained desktop application**.

- **No MySQL required** — uses an embedded, zero-configuration database (H2 File Database)
- **No Java pre-installation required** — the Java runtime environment is bundled inside the app installer

---

## Installation & Running

1. Double-click `Apple Village Setup 1.0.0.exe`
2. Follow the setup wizard to choose your installation directory (or use default)
3. Double-click the **Apple Village** shortcut on your Desktop!

That's literally it! The app will automatically initialize its database on first launch.

---

## First Login

| Field    | Default Value |
|----------|---------------|
| Username | `admin`       |
| Password | `admin123`    |

> **Security Tip**: Change your password after your first login via **Settings → Users**.

---

## Where is my Data Stored?

Your database file is saved automatically at:
`C:\Users\<YourUsername>\AppData\Local\Programs\Apple Village\resources\data\applevillage_db.mv.db`

Back up this file if you ever want to transfer your store data, products, and sales records to another computer!
