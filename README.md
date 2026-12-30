# Benko

A black-and-red manga storefront and **demonstration-only** e-commerce system. Orders use simulated Cash on Delivery with zero-centavo shipping. No money is collected or products delivered; use fictional customer details.

## Run locally

Use Node 22. Install with `npm ci`; copy `.env.example` to ignored `.env.local` and supply the public Firebase web app values for project `benko-4e0f0`. Run `npm run dev`. The Vite server supports the read-only MangaDex cover proxy, **not** `/api/orders`; test checkout on an approved Vercel preview with server configuration or an appropriate local Vercel runtime.

`npm run lint`, `npm run build`, `node --test tests/productValidation.test.mjs tests/orderTransitions.test.mjs tests/orderValidation.test.mjs`, and `npm run test:rules` (requires Java and Firebase emulator) are the local checks. Do not run seed tooling against live data without explicit approval.

The storefront uses active Firestore products, not MangaDex listings. Customers can register, browse/filter/search, save wishlist items and addresses, maintain a local cart, place simulated orders and inspect order history. Admin custom claims unlock product/SKU/stock management and order fulfillment. See [architecture](ARCHITECTURE.md), [Firebase setup](FIREBASE_SETUP.md) and the primary [development reference](design-system/benko/MASTER.md).

**Verification status:** The updated wishlist rules were released to
`benko-4e0f0`; remote index definitions were checked but READY state was not
confirmed. Lint, build and ten unit tests passed in the implementation phase.
Emulator tests were skipped by request. The existing production configuration
endpoint returned zero-centavo shipping. GitHub reports a successful Vercel
deployment of commit `607802b` to `benko-v2`; public storefront, cart, signup,
details, filtering, pagination and title search were smoke-tested. Guest
order/admin mutation APIs returned 401/403. Authenticated customer/admin
flows, variable values and Firebase Auth dashboard settings remain unverified.

## Deployment

Verify the existing Vercel project and connected repository in the dashboard (local `.vercel` linkage is not present). Set the public `VITE_FIREBASE_*` variables and server-only `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `ORDER_SHIPPING_FEE_CENTAVOS=0`. Never set Admin SDK credentials with a `VITE_` prefix or commit a service-account file. Review and deploy `firestore.rules` and `firestore.indexes.json` to `benko-4e0f0` only with approval; wait for indexes to be READY. Authorize the deployed hostname under Firebase Authentication and enable email/password and Google providers. After an approved preview deployment, check `GET /api/orders` returns `available: true, shippingFee: 0`, then use designated test accounts/products for the simulated end-to-end flow. Production deployment and data mutation require separate approval.

No payment gateway, courier API, real delivery, or email service is included. External cover art and edition information must be reviewed for rights and accuracy before any commercial use.
