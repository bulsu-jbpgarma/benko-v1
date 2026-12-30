# Benko architecture

`design-system/benko/MASTER.md` is the primary development and visual reference.
This document describes the code boundaries, not historical migration phases.

## Routes and responsibilities

| Route | Feature |
| --- | --- |
| `/`, `/products/:id`, `/cart` | Public Firestore catalog, product detail and local browser cart |
| `/sign-in`, `/sign-up` | Firebase email/password and Google Authentication |
| `/account/profile`, `/account/addresses`, `/account/wishlist`, `/account/orders`, `/account/orders/:orderId` | Signed-in customer account, owner-scoped data and orders |
| `/checkout`, `/orders/:orderId/confirmation` | Signed-in simulated COD checkout and persisted order receipt |
| `/admin`, `/admin/products/*`, `/admin/orders/*` | Admin-claim-gated dashboard, inventory and fulfillment |

`src/App.jsx` defines routing. `src/features/auth` handles identity, profiles, saved addresses and wishlist; `src/features/products` owns catalog queries and product validation; `src/features/cart` owns local cart storage and hydration; `src/features/orders` owns checkout, receipts and order queries; `src/features/admin` owns management UI. `src/features/manga` retains storefront presentation and the MangaDex cover lookup/metadata adapter. MangaDex is **not** inventory.

## Collections and security

- `products/{id}`: physical edition, SKU, integer PHP centavo price, stock, `draft`/`active`/`archived`. Public reads require active status; admin claim controls writes.
- `productSkus/{sku}`: immutable reservation created atomically with its product.
- `profiles/{uid}`: owner-editable profile; only the Firebase Admin SDK can grant custom claims.
- `profiles/{uid}/addresses/{id}`: owner-only recipient information; `profiles/{uid}.defaultAddressId` identifies the default.
- `profiles/{uid}/wishlist/{productId}`: owner-only saved active-product IDs and creation timestamp. Removing an unavailable product remains possible.
- `orders/{id}`: backend-written immutable item/price/address snapshots, customer ID, integer totals and fulfillment state. Owner/admin can read; **no browser can write**.

`firestore.rules` is the authority for client database operations. Route guards are UX only. `firestore.indexes.json` lists composite indexes for catalog, inventory and orders. Deploy rules/indexes only after explicit approval; a local file does not prove production parity.

## Serverless orders

`GET /api/orders` reports availability and shipping fee. `POST /api/orders` verifies the Firebase ID token and validates COD, contact, quantities, request size and submission UUID. The Admin SDK reads active product price/stock in a Firestore transaction, compares quoted prices, decrements stock and writes an order snapshot atomically. The deterministic order ID derived from UID and request UUID makes retries idempotent. A failed request retains the cart. `POST /api/orders/:orderId/status` verifies an admin custom claim and enforces `pending → processing → shipped → delivered → completed`; pending/processing can cancel, restoring stock once in the same transaction. Historical `placed` is accepted as pending. No actual payments, shipping, refunds or deliveries exist.

Vercel serves `/api/*` as Node functions and rewrites other paths to the SPA. Vite alone does not serve order functions. Use `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `ORDER_SHIPPING_FEE_CENTAVOS=0` only server-side. Public `VITE_FIREBASE_*` keys configure the Firebase browser SDK. Without server configuration checkout fails closed.

## Limitations and verification

Search is a normalized title prefix, not full-text. Catalog pages contain at most ten Firestore documents; visited pages and their cursors are cached in memory per filter, with a count aggregation per filter. Jumping to a distant page fetches intervening bounded pages; the initial catalog also feeds featured and arrival shelves. Cart persistence is browser-local and cleared on account change; wishlist is account-persistent. Cover images may come from MangaDex and need edition/rights review before any commercial use.

Local unit/lint/build verification and emulator results should be recorded in the final phase report; production checkout, deployment settings, authorized domains, live credentials, index readiness and account end-to-end tests require separately authorized access. No production data or rules should be altered without approval.

In the final deployment phase, the owner authorized releasing the updated
Firestore rules to `benko-4e0f0`; the CLI reported compilation and release.
Remote index definitions match the manifest, but READY state was not confirmed.
The ten local unit tests, lint and build passed in the implementation phase;
emulator tests were skipped by request. The existing production `/api/orders`
reports zero shipping. GitHub reports successful Vercel deployment of commit
`607802b` to `benko-v2`. Public browse/filter/search/page-2/detail/cart/signup
and guest route redirects loaded without observed browser errors; unauthenticated
order/admin mutation requests returned 401/403. Authenticated production
end-to-end flows, environment variable values and Auth dashboard settings
remain unverified.
