# ShopLedger contributor guide

These instructions apply throughout this repository. Keep changes within the requested ticket. Follow any narrower file, function, or read-only limits in the task.

## Start here

ShopLedger is a Node.js and Express point-of-sale app with inventory, GST invoicing, and Khata customer credit. It uses CommonJS, plain browser JavaScript, and a JSON file store.

- `server.js` serves `public/`, mounts the routers under `/api`, and handles printable invoices at `/orders/:id/invoice`.
- `routes/` handles HTTP input, calls business logic, records audit entries, and saves successful changes.
- `lib/` contains the business rules. `lib/store.js` owns database initialization, reads, writes, and audit logging.
- `config.js` contains shop settings, HSN slabs, coupon rules, and inventory defaults.
- `public/index.html`, `public/js/app.js`, and `public/css/style.css` form the UI. There is no frontend build step.

## Commands

Run commands from the directory containing `package.json`. Node.js 24 was used for verification.

| Task | Command |
| --- | --- |
| Run all tests | `node --test` |
| Check invoice math | `node --test test/invoice.test.js` |
| Check dates and Khata | `node --test test/orders-ledger.test.js` |
| Check stock and cancellation | `node --test test/inventory.test.js` |
| Install server dependencies | `npm ci` with a lockfile, otherwise `npm install` |
| Start the server | `npm start` |

The unit tests use Node's built-in test runner and assertions. They can run before installing Express.

## Protect customer data

- Treat `data/db.json` as live business data. Keep it out of commits, uploads, fixtures, and troubleshooting output. Never reset it to reproduce a bug.
- Build unit-test fixtures in memory. Exercise the relevant library functions directly. Avoid calling the file store in unit tests.
- For browser or HTTP checks, use a disposable copy or set `SHOPLEDGER_DB` to a fresh temporary path before starting Node. The store reads this setting when the module loads. On first startup, `store.initialize()` copies `data/demo.json` only if the target file is missing.
- The demo starts with an empty order history. Recreate historical scenarios using synthetic data. Keep real customer names, contact details, and account records out of test reports.

For an isolated local run, open a fresh PowerShell session in the project root and run the following after installing dependencies.

```powershell
$env:SHOPLEDGER_DB = Join-Path ([System.IO.Path]::GetTempPath()) ("shopledger-" + [guid]::NewGuid() + ".json")
$env:PORT = "3100"
npm start
```

Open <http://localhost:3100>. Stop the test server with Ctrl+C and close the temporary shell when finished. Use another available port if necessary.

## Business rules to preserve

### Checkout and GST

- Resolve prices and HSN codes from the catalog in `routes/orders.js`. Saved lines contain `id`, `sku`, `name`, `hsn`, `price`, and `qty`.
- Use `lib/pricing.js` → `computeTotals(items, coupon)` for checkout, previews, and invoices. Keep coupon eligibility and caps in `lib/coupons.js` and rate resolution in `lib/tax.js`.
- Allocate the capped discount proportionally before applying GST. Preserve line-level rounding, CGST and SGST, and the invoice's gross-line display.
- Check both GST and total against the ledger. A matching grand total alone can hide a tax error.

### Orders and Khata

- Keep stored dates in `DD/MM/YYYY`. Use `dates.normalizeDateKey()` for comparisons with date-picker values in `YYYY-MM-DD`. Both range endpoints are inclusive. Sort newest first, then by descending order ID for same-day sales.
- Validate settlement amounts before changing a customer, settlement ID, or payment history. Accept positive numbers and decimal strings with up to two decimal places. Reject invalid values without mutation.
- Keep amounts numeric. Balance due equals opening balance plus total billed minus total settled. Test both `500` and `"500"` against fresh fixtures.

### Inventory and cancellation

- Sellable units equal `max(0, stock - reserved)`. Aggregate repeated product IDs before comparing quantities. A customer may buy the exact sellable quantity.
- `inventory.reserve()` deducts physical stock, including for pending orders. `inventory.release()` matches the saved line's `id` to the product's `id` and restores physical stock. Preserve wholesale `reserved` units.
- `orders.cancel()` must reject repeat cancellation before any stock or credit changes. Verify that a Khata debit is reversed exactly once.

## Change and verification workflow

1. Inspect the working tree and relevant callers. Preserve existing user changes and follow the surrounding code style.
2. For characterization-only work, pin the observed results, prefix test names with `CURRENT BEHAVIOUR:`, and leave production code unchanged.
3. For a bug fix, reproduce the failure with a focused regression test. Make the smallest correction and update only expectations that described the defect.
4. Run the focused tests and then `node --test`. The original combined suite had 25 passing tests. Report the actual current count, including failures and skips.
5. Review the diff for unrelated edits, secrets, and data changes. Report which checks ran, which were blocked, and any remaining limitations. Distinguish local browser results from hosted verification.

## Deployment

- Keep secrets in the host's environment settings. Never commit passwords, export keys, `.env` files, `node_modules/`, or database backups.
- Production requires `NODE_ENV=production` and `SHOPLEDGER_PASSWORD`. The HTTP Basic username is `shopledger`. Serve it over HTTPS. Keep `/healthz` public and protect the UI, invoices, and customer APIs.
- Export remains disabled unless `SHOPLEDGER_EXPORT_KEY` is configured. Supply it through the `X-Export-Key` header and keep it out of URLs and logs.
- Run one application instance with `SHOPLEDGER_DB` pointing to a persistent volume. The JSON store rewrites the whole file. Ephemeral storage can lose transactions on redeployment.
- Only publish or deploy when requested. Verify the deployed revision and health endpoint before reporting success. Use isolated data for any write checks.
