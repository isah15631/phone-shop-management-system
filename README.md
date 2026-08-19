# 🛍️ Phone Shop Management System

A full-featured **desktop Point-of-Sale and Inventory Management System** built for phone retail shops. Built with **React + Electron** on the frontend and a **Spring Boot** backend, packaged as a standalone Windows desktop application.

---

## 📸 Screenshots

| Dashboard | Point of Sale | Inventory |
|-----------|---------------|-----------|
| ![Dashboard](assets/screenshots/01_dashboard.png) | ![POS](assets/screenshots/02_pos.png) | ![Inventory](assets/screenshots/03_inventory.png) |

| Products | Sales | Reports |
|----------|-------|---------|
| ![Products](assets/screenshots/04_products.png) | ![Sales](assets/screenshots/05_sales.png) | ![Reports](assets/screenshots/11_reports.png) |

---

## ✨ Features

- **📊 Dashboard** — Real-time sales summary, stock alerts, and KPI cards
- **🛒 Point of Sale (POS)** — Fast checkout with receipt generation
- **📦 Inventory Management** — Track stock levels with adjustment history
- **📱 Product Catalog** — Add, edit, and manage phone products and variants
- **💰 Sales Records** — View and filter all completed sales transactions
- **🛍️ Purchase Orders** — Record supplier purchases and update stock automatically
- **↩️ Returns Management** — Process customer returns with return-slip printing
- **👥 Customer Management** — Customer profiles and purchase history
- **🏭 Supplier Management** — Manage supplier contacts and purchase records
- **👤 User Accounts** — Role-based access for admin and staff
- **📈 Reports** — Generate sales, inventory, and profit reports
- **⚙️ Settings** — Customize shop name, currency, tax, and receipt details

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop Shell | Electron |
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Spring Boot (Java 21) |
| Database | H2 (embedded, file-based) |
| API | REST (Axios) |
| Build | electron-builder (NSIS installer) |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Java JDK 21](https://www.oracle.com/java/technologies/downloads/)
- [Maven](https://maven.apache.org/) (bundled via `mvnw`)

### 1. Clone the repository

```bash
git clone https://github.com/isah15631/phone-shop-management-system.git
cd phone-shop-management-system
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Configure environment

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

### 4. Build the backend

```bash
npm run backend:build
# or directly:
cd backend && ./mvnw package -DskipTests
```

### 5. Run in development mode

```bash
# Run frontend only (browser)
npm run dev

# Run as full Electron desktop app
npm run electron:dev
```

### 6. Build the installer (Windows)

```bash
npm run package:full
```

This produces a Windows NSIS installer in the `dist-electron/` folder.

---

## 📁 Project Structure

```
phone-shop-management-system/
├── electron/           # Electron main process & preload scripts
├── src/
│   ├── components/     # React UI components (views, modals)
│   ├── data/           # Static/seed data files
│   ├── api.ts          # Axios API client
│   ├── types.ts        # TypeScript type definitions
│   └── App.tsx         # Root application component
├── backend/            # Spring Boot REST API
│   └── src/main/java/com/phoneshop/backend/
│       ├── controller/ # REST controllers
│       ├── model/      # JPA entity models
│       └── repository/ # Spring Data repositories
├── assets/             # App icons and screenshots
└── public/             # Static public assets
```

---

## 📄 License

This project is private and proprietary.  
© 2025 **Isah Sulaiman**. All rights reserved.
