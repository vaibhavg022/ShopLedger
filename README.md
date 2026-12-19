# 🛒 ShopLedger — POS, Inventory & Khata ERP

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css&logoColor=white)
![Render](https://img.shields.io/badge/Render-000000?style=for-the-badge&logo=render&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-25%20Passed-brightgreen?style=for-the-badge)

A full-stack retail and wholesale management application built with Node.js and Express.js. ShopLedger helps businesses manage point-of-sale billing, inventory, GST invoices, customer credit accounts and sales reporting through a unified dashboard.

---

## 🌐 Live Demo

### 🚀 [Launch ShopLedger](https://shopledger-84k2.onrender.com)

**GitHub Repository:** [ShopLedger](https://github.com/vaibhavg022/ShopLedger)

**Developer:** [Vaibhav Kumar Gupta](https://github.com/vaibhavg022)

---

## Overview

ShopLedger is designed to simplify the daily operations of small and medium-sized retail and wholesale businesses.

The application provides a centralized platform for managing product sales, stock availability, customer payments, outstanding credit balances and GST calculations.

This project also demonstrates practical software engineering skills through debugging an existing codebase, identifying business logic defects, writing characterization tests, implementing targeted fixes and performing regression testing.

---

## Features

### 🛍️ Point of Sale (POS)

- Product catalog with search and category filters
- Quantity selection and cart management
- Live billing preview
- Coupon and promotional discount support
- Cash, UPI and Khata payment modes
- Completed and pending order management

### 📦 Inventory Management

- Physical stock tracking
- Reserved stock management
- Sellable stock calculation
- Low-stock and out-of-stock indicators
- Automatic stock deduction after order placement
- Automatic stock restoration after cancellation
- Inventory valuation and stock audit

### 🧾 GST Invoicing

- HSN-based GST calculation
- Support for configured 5%, 12% and 18% GST slabs
- CGST and SGST calculation
- Coupon discounts applied before tax
- Maximum discount enforcement
- Printable tax invoices
- GST reconciliation and mismatch detection

### 👥 Customer Khata Management

- Customer credit accounts
- Outstanding balance tracking
- Credit limit validation
- Payment settlement recording
- Settlement history
- Automatic debit reversal for cancelled credit orders

### 📅 Order Management

- Newest-first order history
- Customer and order search
- Date-range filtering
- Order status filtering
- Order cancellation
- Individual invoice access

### 📊 Dashboard and Reports

- Gross order revenue
- Total GST collected
- Total discounts applied
- Outstanding Khata receivables
- Inventory summary
- GST reconciliation
- Recent activity audit logs

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js |
| Framework | Express.js |
| Data Storage | JSON-based file storage |
| API | REST-style HTTP endpoints |
| Testing | Node.js Test Runner and Assert |
| Version Control | Git and GitHub |
| Deployment | Render |

---

## System Architecture

```mermaid
flowchart TD
    A[Browser UI] --> B[Express.js Server]

    B --> C[Products Router]
    B --> D[Orders Router]
    B --> E[Customers Router]
    B --> F[Reports Router]
    B --> G[Printable Invoice]

    C --> H[Inventory]
    C --> J[Tax]
    C --> K[Coupons]

    D --> H
    D --> I[Pricing]
    D --> L[Orders]
    D --> M[Khata Ledger]

    I --> J
    I --> K

    E --> M

    F --> N[Reports]
    F --> I

    N --> G
    N --> H
    N --> M

    G --> I

    L --> O[Date Utilities]
    L --> H
    L --> M
    M --> O

    C --> P[Storage Module]
    D --> P
    E --> P
    F --> P

    P --> Q[(JSON Database)]

    R[Configuration] --> J
    R --> K
    R --> H
    R --> G

    style A fill:#2563eb,color:#fff
    style B fill:#16a34a,color:#fff
    style Q fill:#9333ea,color:#fff
    style I fill:#ea580c,color:#fff
    style H fill:#ea580c,color:#fff
    style M fill:#ea580c,color:#fff
```

---

## Project Structure

```text
ShopLedger/
│
├── data/
│   └── demo.json              # Initial demonstration data
│
├── lib/
│   ├── coupons.js             # Coupon validation and discounts
│   ├── dates.js               # Date normalization and utilities
│   ├── inventory.js           # Stock management
│   ├── invoice.js             # GST invoice generation
│   ├── ledger.js              # Customer credit and settlements
│   ├── orders.js              # Order management
│   ├── pricing.js             # Billing calculations
│   ├── reports.js             # Dashboard and reconciliation
│   ├── store.js               # JSON data persistence
│   └── tax.js                 # GST slab calculations
│
├── public/
│   ├── css/
│   │   └── style.css          # Application styling
│   ├── js/
│   │   └── app.js             # Frontend application logic
│   └── index.html             # Main user interface
│
├── routes/
│   ├── customers.js           # Customer APIs
│   ├── orders.js              # Order APIs
│   ├── products.js            # Product APIs
│   └── reports.js             # Reporting APIs
│
├── test/
│   ├── inventory.test.js
│   ├── invoice.test.js
│   └── orders-ledger.test.js
│
├── .gitignore
├── config.js
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

---

## Bug Fixes

Three major software maintenance tickets were addressed using characterization testing, root cause analysis and regression testing.

### 🐛 Ticket 1 — GST Invoice Mismatch

**Problem**

Printable invoices displayed incorrect GST amounts and totals compared with checkout. Seven out of eight original orders failed GST reconciliation.

**Root Cause**

- Duplicate pricing logic in the invoice module
- Incorrect fallback to 18% GST
- Discounts applied after tax
- Coupon discount caps ignored

**Solution**

Reused `pricing.computeTotals()` inside the invoice module to ensure consistent calculations throughout the application.

**Results**

| Metric | Before | After |
|---|---:|---:|
| Orders checked | 8 | 8 |
| GST mismatches | 7 | 0 |
| Matching invoices | 1 | 8 |
| Match rate | 12.5% | 100% |

**Example — Order #1002**

| Component | Before | After |
|---|---:|---:|
| Subtotal | ₹1,020.00 | ₹1,020.00 |
| Discount | ₹120.36 | ₹102.00 |
| GST | ₹183.60 | ₹45.90 |
| Invoice total | ₹1,083.24 | ₹963.90 |

---

### 🐛 Ticket 2 — Order History and Khata Settlement

**Problem**

Order history displayed incorrect chronological ordering, date filters returned unrelated records, and customer settlements corrupted outstanding balances.

**Root Cause**

- Dates stored as `DD/MM/YYYY` were compared as ordinary strings.
- Settlement amounts submitted through the browser were treated as strings.
- JavaScript string concatenation produced incorrect financial totals.

**Solution**

- Normalized dates into sortable `YYYY-MM-DD` comparison keys.
- Implemented chronological descending sorting.
- Corrected inclusive date-range filtering.
- Converted valid settlement amounts into numbers.
- Added validation for invalid settlement amounts.

**Settlement Verification**

| Component | Before Payment | After ₹500 Payment |
|---|---:|---:|
| Opening balance | ₹450.00 | ₹450.00 |
| Total billed | ₹1,982.01 | ₹1,982.01 |
| Total settled | ₹1,200.00 | ₹1,700.00 |
| Balance due | ₹1,232.01 | ₹732.01 |

---

### 🐛 Ticket 3 — Inventory and Order Cancellation

**Problem**

Customers could not purchase the last available unit of a product, and cancelling an order failed to restore physical stock.

**Root Cause**

- Incorrect stock comparison using `>=`
- Incorrect product identifier during cancellation
- Reserved inventory modified instead of physical stock
- Repeated product lines could exceed available inventory

**Solution**

- Allowed purchases equal to the remaining sellable quantity.
- Validated combined quantities across repeated product lines.
- Restored stock using the correct product identifier.
- Preserved wholesale reservations.
- Verified that repeated cancellations cannot restore stock twice.

**Inventory Verification — Order #1007**

| Product | Before Cancellation | After Cancellation | Reserved |
|---|---:|---:|---:|
| A2 Gir Cow Ghee | 1 | 3 | 0 |
| Sunflower Oil | 22 | 24 | 4 |

---

## Installation and Setup

### Prerequisites

- Node.js
- npm
- Git

The application was tested using Node.js 24.22.3.

### 1. Clone the repository

```bash
git clone https://github.com/vaibhavg022/ShopLedger.git
```

### 2. Navigate to the project

```bash
cd ShopLedger
```

### 3. Install dependencies

```bash
npm install
```

### 4. Run automated tests

```bash
node --test
```

### 5. Start the application

```bash
npm start
```

### 6. Open the application

```text
http://localhost:3000
```

Press `Ctrl + C` to stop the server.

The application initializes its JSON database from the included demonstration data when no existing database is present.

---

## API Endpoints

### Product APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Retrieve products |
| GET | `/api/coupons` | Retrieve active coupons |

### Order APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/orders` | Retrieve order history |
| GET | `/api/orders/:id` | Retrieve individual order |
| POST | `/api/orders` | Place a new order |
| POST | `/api/orders/:id/cancel` | Cancel an order |
| GET | `/orders/:id/invoice` | Generate printable invoice |

### Customer APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/customers` | Retrieve customer accounts |
| POST | `/api/customers/:id/settle` | Record Khata settlement |

### Reporting APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/dashboard` | Retrieve dashboard summary |
| GET | `/api/reports/gst-reconciliation` | Check GST reconciliation |
| POST | `/api/pricing/preview` | Calculate checkout preview |

---

## Testing

The project uses Node.js built-in testing modules.

- `node:test`
- `node:assert/strict`

The automated tests use in-memory fixtures to protect stored business data.

### Run all tests

```bash
node --test
```

### Run individual test suites

```bash
node --test test/invoice.test.js
```

```bash
node --test test/orders-ledger.test.js
```

```bash
node --test test/inventory.test.js
```

### Automated Test Results

| Test Suite | Total | Passed | Failed |
|---|---:|---:|---:|
| GST Invoice | 5 | 5 | 0 |
| Order History and Khata | 12 | 12 | 0 |
| Inventory Management | 8 | 8 | 0 |
| **Total** | **25** | **25** | **0** |

```text
ℹ tests 25
ℹ suites 0
ℹ pass 25
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

### Browser Testing Results

The following scenarios were verified through browser-based testing using an isolated local copy and the original sample dataset.

| Test Scenario | Status |
|---|---|
| GST invoice reconciliation | ✅ Passed |
| HSN-based GST calculation | ✅ Passed |
| Coupon discount cap | ✅ Passed |
| Newest-first order sorting | ✅ Passed |
| Cross-month date filtering | ✅ Passed |
| Cross-year date filtering | ✅ Passed |
| Khata settlement calculation | ✅ Passed |
| Last sellable unit purchase | ✅ Passed |
| Excess quantity rejection | ✅ Passed |
| Inventory restoration on cancellation | ✅ Passed |
| Reserved stock preservation | ✅ Passed |
| Data persistence after refresh | ✅ Passed |

**Automated test pass rate: 100%**

---

## Deployment

The application is hosted on Render.

🔗 **Live URL:** https://shopledger-84k2.onrender.com

### Deployment Configuration

| Setting | Value |
|---|---|
| Platform | Render |
| Runtime | Node.js |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check | `/healthz` |

### Environment Variables

| Variable | Purpose |
|---|---|
| `PORT` | Application server port |
| `NODE_ENV` | Application environment |
| `SHOPLEDGER_PASSWORD` | Application access password |
| `SHOPLEDGER_DB` | Database file location |
| `SHOPLEDGER_EXPORT_KEY` | Optional protected data export key |

Credentials should be configured through the hosting provider's environment settings and kept out of version control.

### Data Persistence

ShopLedger currently uses JSON-based file storage. A persistent storage volume is required to retain new transactions across hosting restarts and redeployments.

The demonstration version should be used with sample data only.

---

## Software Engineering Practices

This project demonstrates the following engineering practices:

- Existing codebase analysis
- Root cause identification
- Characterization testing
- Regression testing
- Test-driven bug fixing
- Modular application architecture
- REST API development
- Input validation
- Business logic verification
- Browser-based integration testing
- Git version control
- Cloud deployment

---

## Future Improvements

- [ ] PostgreSQL database integration
- [ ] Role-based authentication and authorization
- [ ] Multi-store management
- [ ] Barcode scanning
- [ ] PDF invoice downloads
- [ ] Automated database backups
- [ ] Sales analytics and interactive charts
- [ ] Supplier management
- [ ] Email invoice delivery
- [ ] GitHub Actions CI/CD integration
- [ ] Mobile-responsive dashboard improvements

---

## Author

### Vaibhav Kumar Gupta

- **GitHub:** [@vaibhavg022](https://github.com/vaibhavg022)
- **Project:** [ShopLedger](https://github.com/vaibhavg022/ShopLedger)
- **Live Application:** [ShopLedger on Render](https://shopledger-84k2.onrender.com)

---

## License

This project is licensed under the ISC License.

---

⭐ If you find this project useful, consider giving it a star!
