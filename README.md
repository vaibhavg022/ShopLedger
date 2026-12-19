# ShopLedger

ShopLedger is a Node.js and Express point-of-sale app for retail and wholesale sales. It tracks physical and reserved stock, records customer credit and repayments in Khata, and produces printable GST invoices.

## Run locally

1. Install Node.js with npm. The verification environment used Node.js 24.22.3 on Windows.
2. Clone this repository or extract its ZIP. Open a terminal in the directory containing `package.json`.
3. Run these commands in order.

   ```sh
   npm install
   node --test
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000). Press **Ctrl+C** in the terminal to stop the server.

If port 3000 is busy, run `$env:PORT = "3100"` in PowerShell before `npm start`, then open [http://localhost:3100](http://localhost:3100).

First startup copies `data/demo.json` to a new `data/db.json` if the database is missing. It includes a sample catalog and a demo customer. The live database is ignored by Git. The automated tests use in-memory fixtures.

## Hosted deployment

Use a single Node.js instance behind HTTPS. Set the start command to `npm start` and health check to `/healthz`. Configure the following variables in the host's settings.

| Variable | Setting |
| --- | --- |
| `NODE_ENV` | `production` |
| `SHOPLEDGER_PASSWORD` | A strong random secret. Sign in as `shopledger`. |
| `SHOPLEDGER_DB` | `/data/db.json` on a persistent volume mounted at `/data` |

Production startup requires a password. Local development without a password listens on loopback only. The health check is public. Data export is disabled unless `SHOPLEDGER_EXPORT_KEY` is set and supplied in the `X-Export-Key` header. Never commit credentials or live customer records. Keep backups of the mounted database.

## Three fixes

### 1. GST invoices

`lib/invoice.js` now uses `pricing.computeTotals()`, the same calculation used at checkout. It applies coupon limits, distributes the discount across items before tax, and uses each item’s GST rate. The printable layout is unchanged.

### 2. Order History and Customer Khata

`lib/dates.js` and `lib/orders.js` compare dates in year-month-day order while preserving stored `DD/MM/YYYY` values. Date filters include both endpoints. Orders on the same day appear in descending order ID.

`lib/ledger.js` converts valid payment strings to numbers before adding them to the settled total. Invalid payments leave the ledger unchanged. `routes/customers.js` uses the validated amount in the audit entry.

### 3. Inventory and cancellation

`lib/inventory.js` checks the combined quantity across lines for each product. Customers can buy all available units while wholesale reservations remain protected. Cancellation uses the saved line’s `id` to restore physical stock. The existing cancellation check prevents a second return.

## Automated test results

Run `node --test` or `npm test` from the project directory.

| Test file | Passed | Failed |
| --- | ---: | ---: |
| `test/invoice.test.js` | 5 | 0 |
| `test/orders-ledger.test.js` | 12 | 0 |
| `test/inventory.test.js` | 8 | 0 |
| **Total** | **25** | **0** |

All 25 tests passed from a fresh extraction. None were skipped.

## Browser verification

All three tickets passed in a temporary copy of the original packaged app. These historical results used the supplied starting data. The GitHub demo starts with an empty order history. The original database was unchanged, and the temporary server was stopped afterward.

| Screen or action | Observed result |
| --- | --- |
| Inventory & GST Audit | All 8 original invoices matched checkout. Order #1004 applied the ₹150 SAVE10 cap. |
| Printable invoices | #1002 showed ₹102 discount, ₹45.90 GST and ₹963.90 total. #1007 showed 12% on ghee and 5% on oil, totaling ₹127 GST. |
| Order History | Orders appeared from #1008 down to #1001. March 1–15, 2022 returned only #1008 and #1007. December 28, 2021 through January 5, 2022 returned only #1002 and #1001. |
| Customer Khata | A simulated ₹500 payment for Demo Customer increased total settled from ₹1,200 to ₹1,700 and reduced the balance from ₹1,232.01 to ₹732.01. The balance persisted after refresh. |
| Last-unit sale | Checkout rejected two ghee units when one was available. Order #1009 then sold the last available ghee and chilli units for ₹750.40. All three reserved chilli packets remained reserved. |
| Cancellation | Cancelling #1009 restored both products. Cancelling #1007 then raised physical ghee stock from 1 to 3 and sunflower oil from 22 to 24. Four oil units remained reserved. Cancelled rows no longer offered a Cancel button. |

The fixes apply to future transactions. They do not reconstruct previously corrupted balances or missing stock returns.
