# BENKO Firestore and first administrator (Phase 1)

Firebase Authentication stays as-is. Admin access requires a Firebase Auth **custom
claim**, not an email address or a writable Firestore role. Every account without
`admin: true` is a customer by default. Do not put private keys in Vite variables,
the repository, or Vercel.

## 1. Create Firestore on the free Spark plan

1. Open [Firebase Console](https://console.firebase.google.com/) and select the
   project used by the existing BENKO web app.
2. Go to **Build → Firestore Database → Create database**. Choose the default
   database, a region near your users, and **production mode** (not open test mode).
   The region cannot be changed later. Spark supports Firestore within its free
   quota; no Cloud Functions, Storage, or paid search service is needed here.
3. Rules are in `firestore.rules`; deploy them **before** adding real inventory:

   ```powershell
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules --project YOUR_PROJECT_ID
   ```

   Replace `YOUR_PROJECT_ID` with the Firebase **project ID** shown in Project
   settings. The repository intentionally contains no `.firebaserc` tying it to
    your personal project. Phase 3 query indexes are declared separately in
    `firestore.indexes.json`; deploying rules alone does not deploy them.
   Firebase CLI login is for deploying rules; it does **not** give a browser
   customer admin access.

## 2. Assign your first admin securely

1. Create or sign in to the intended account on BENKO first. Find its exact
   email address in **Firebase Console → Authentication → Users**.
2. On your **own computer**, install the [Google Cloud CLI](https://cloud.google.com/sdk/docs/install)
   if needed. Log in with a Google account that has permission to administer
   Firebase Authentication users for this project (the project owner can do so).
   Application Default Credentials are stored by the CLI **outside this repo**:

   ```powershell
   gcloud auth application-default login
   gcloud auth application-default set-quota-project YOUR_PROJECT_ID
   ```

3. In the BENKO project folder, with dependencies installed (`npm install`),
   run the one-time Admin SDK script. Use your **existing Firebase Auth account
   email**, not a password or API key:

   ```powershell
   $env:FIREBASE_PROJECT_ID = "YOUR_PROJECT_ID"
   node scripts/grant-admin.mjs "your-email@example.com" --confirm
   ```

4. **Sign out and back in** on BENKO to obtain a refreshed ID token, then visit
   `/admin`. Without the claim, signed-in customers see an access-denied page.
    The admin workspace is available after the claim refreshes.

The script runs locally with Application Default Credentials and the
`firebase-admin` **development dependency**. It is not imported by the web
app and is never deployed to the browser. The account performing the operation
needs appropriate Google Cloud IAM permissions. If you see a permissions error,
check the signed-in Google account and project ID; do **not** download a service
account JSON file into this repository. Only rerun the script for accounts you
intend to trust with full inventory administration.

## 3. Test rules locally

Firestore's emulator requires a supported Java runtime (Java 21 recommended).
After installing Java and ensuring `java -version` works, run:

```powershell
npm run test:rules
```

The command starts the **local** Firestore emulator with a `demo-` project ID,
runs `tests/firestore.rules.test.mjs`, and stops it. It does not access the real
Firebase project. Tests cover public/hidden products, customer writes and
profile promotion attempts, admin create/update, atomic unique SKU reservations,
invalid prices/stock/status, and hard-deletion denial. Firebase rules only take
effect on the real database **after deployment**; retest after any rules change.

## Product contract for subsequent phases

- `products/{autoId}` is a physical volume/edition; `mangaId` is optional
  metadata and is **not** the Firestore document ID.
- `status` is `draft`, `active`, or `archived`. It is separate from `stock`:
  an active product can be out of stock. Only active products are public.
- `titleNormalized` is the trimmed, case-folded title for prefix queries;
  writes must populate it alongside `title`. Firestore does not provide
  full-text or arbitrary substring search. Admin writes are trusted, while
  rules enforce its presence, length, and absence of ASCII uppercase letters.
- `price` is an integer in PHP centavos; `currency` must be `PHP`; `stock` and
  `volume` are nonnegative/positive integers respectively. `imageUrl` is an
  external HTTPS URL or empty string; no images are stored in Firestore.
- `createdAt` and `updatedAt` use server timestamps. **New Arrivals will be
  derived from `createdAt`**, not stored as a separate boolean. Archived SKUs
  remain reserved. Creation must atomically write both `products/{autoId}` and
  `productSkus/{SKU}`; SKU changes and hard deletion are not supported.
- A signed-in user's `profiles/{uid}` can contain only `displayName` and
  server-maintained timestamps. No profile contains a role; the admin claim
  comes only from a trusted Admin SDK process. Unspecified paths are denied.

The customer storefront still uses demo inventory until the coordinated
Phase 6 migration.

## Phase 3: inventory management

The admin product list, editor and archive action now use Firestore. Before using
every search/genre/status combination, check **Firestore Database → Indexes**:
`firestore.indexes.json` declares the product query indexes. If this is a new
database with no unrelated custom indexes, deploy them from the project folder:

```powershell
npx.cmd firebase-tools deploy --only firestore:indexes --project benko-4e0f0
```

**If the project already has custom indexes, compare them first.** Index
deployment can remove indexes not represented in this repository. New indexes
may take a few minutes to build. Firestore error messages also offer a direct
link to create a missing index. The existing security rules are unchanged.

Search is a case-insensitive **title prefix** search; when a search begins
`BK-`, it searches the generated SKU prefix instead. Genre is an exact match.
Filters run in Firestore before each 10-item cursor page. Previous pages are
cached in memory, and counts are aggregation queries (not full collection
downloads). Indexes and counts use Spark's free Firestore quota.

SKU is generated automatically and reserved atomically with the new product.
It cannot be edited; archiving keeps it reserved. Prices entered as pesos are
stored as integer centavos. New Arrivals will use `createdAt` in a later phase,
and the customer storefront still uses its existing demo catalog until Phase 6.
Overview counts are intentionally not connected until Phase 5.

For a **local-only UI preview**, `.env.local` may contain
`VITE_DEV_ADMIN_BYPASS=true`. Restart Vite after changing it. The bypass runs
only in Vite development mode on `localhost`/`127.0.0.1`; a production build
does not accept it. It never grants a Firebase claim or bypasses Firestore
Security Rules. To read or write products locally, still sign in with a real
Firebase admin account. Never set this flag in Vercel.

### Configuration checklist and verification (2026-12-30)

- Configure Firebase web app `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`,
  `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`,
  `VITE_FIREBASE_MESSAGING_SENDER_ID` and `VITE_FIREBASE_APP_ID` in ignored
  `.env.local` **and** the hosting environment. `VITE_FIREBASE_MEASUREMENT_ID`
  is optional for Analytics. Firebase web configuration is public, but never
  place Admin SDK credentials in Vite variables. The required local variable
  names are present; hosting values were not inspected.
- Enable the intended Firebase Authentication providers (email/password and/or
  Google) and authorize the actual hosting domain in Firebase Auth settings.
  Confirm the first admin's `admin: true` custom claim and refresh their sign-in
  token. A route guard or local bypass cannot replace this claim.
- Deploy `firestore.rules` to the correct Firebase project. The user previously
  reported doing so; this check ran the **repository rules in the emulator**,
  not a deployed-rule comparison. Check the console if the rules were changed.
- **Index deployment remains outstanding:** a read-only `firebase firestore:indexes
  --project benko-4e0f0` on 2026-12-30 returned zero composite indexes, versus
  the six declared in `firestore.indexes.json`. Deploy after reviewing any
  existing indexes, then wait for them to become READY. Single-field queries may
   work before that; combined search, status and genre queries may fail.

## Development seed inventory

`scripts/seed-products.mjs` is a Node/Admin SDK tool and is never bundled into
the web app. It creates exactly 60 sample products: 20 series with three
volumes each, 40 active well-stocked products, 10 active low-stock products,
5 active out-of-stock products, 3 drafts and 2 archived products. Prices are
integer PHP centavos from ₱350 to ₱1,200. It reuses the existing MangaDex
query, metadata and cover URL helpers, caches each series, and spaces API
requests to respect rate limits.

Prerequisites are `FIREBASE_PROJECT_ID`, Google Application Default Credentials,
and installed dependencies. Review the project ID carefully. The tool blocks
duplicate seeds using `seedManifests/benko-development-seed-v1`; this marker is
separate so product documents remain compatible with existing rules.

After explicitly confirming that sample records should be inserted:

```powershell
$env:FIREBASE_PROJECT_ID = "YOUR_PROJECT_ID"
gcloud auth application-default login
npm run seed:products
```

After explicitly confirming cleanup, archive only the manifest's seeded
products. Product documents and SKU reservations are never deleted:

```powershell
npm run cleanup:seeded-products
```

Both commands require their explicit `--confirm` package-script flag and refuse
to run without the project ID, ADC, or expected manifest state. No seed or
cleanup command was executed during development.

To replace generic descriptions on the existing seeded products with cached
MangaDex synopses, run:

```powershell
npm run refresh:seed-descriptions
```

This updates only manifest-listed seeded descriptions and `updatedAt`; titles,
prices, stock, status, covers and SKU reservations are unchanged.
