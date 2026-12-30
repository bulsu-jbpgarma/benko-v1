# Firebase and Vercel setup

Use existing Firebase project **`benko-4e0f0`**. Dashboard changes, deployments and live database writes require the project owner's approval. The repository does not contain server credentials or a Vercel project link.

**Final deployment check:** The updated Firestore rules compiled and were
released to `benko-4e0f0` with `firebase deploy --only firestore:rules`. The
remote composite-index definitions matched all 16 checked-in definitions;
index READY state was not confirmed. No Firestore records or indexes were
modified. Emulator-based rules tests were intentionally skipped (no Java
installation). A read-only production `/api/orders` request returned
`available: true` and `shippingFee: 0`, but authenticated workflows and the
authenticated order workflows remain unverified. GitHub reports Vercel
deployment success for commit `607802b`, linked to project `benko-v2`; the
live storefront and public routes loaded. Vercel dashboard access requires
sign-in; local project-link metadata and a Vercel token are absent.

## Browser app

Copy `.env.example` to ignored `.env.local` and fill in the `VITE_FIREBASE_*` web configuration from Firebase Console → Project settings → Your apps. These are public identifiers, not Admin SDK secrets. Set the same values in the linked Vercel project's build environment. In Firebase Authentication → Sign-in method enable Email/Password and Google; in Settings → Authorized domains add the actual preview/production hostnames. A local-only `VITE_DEV_ADMIN_BYPASS` flag is for viewing admin UI in Vite development, not for granting Firestore access; never use it in production.

## Database and admin

Firestore rules are in `firestore.rules`; composite indexes in `firestore.indexes.json`. Compare the deployed configuration before changing it. For future approved changes, deploy only the relevant targets:

```powershell
npx.cmd firebase-tools deploy --only firestore:rules,firestore:indexes --project benko-4e0f0
```

Check Firebase Console → Firestore Database → Indexes until composite indexes are READY. Index deployment can remove remote indexes missing from the checked-in manifest. Test rules locally with `npm.cmd run test:rules` (requires Java and Firebase Emulator; this targets `demo-benko-rules`, not live data).

Admin rights require the **Firebase Auth `admin: true` custom claim**. After an owner approves the account, run `scripts/grant-admin.mjs` on an authorized workstation with Google Application Default Credentials and `FIREBASE_PROJECT_ID=benko-4e0f0`; review the script and its `--confirm` requirement first. Then sign out and back in to refresh the ID token. No profile field or route guard grants admin privileges.

The product seed/cleanup/description scripts target explicit project IDs and can modify live inventory. Do not execute them without approval. MangaDex cover lookup is optional metadata, not inventory authority.

## Trusted order functions

In the **existing** Vercel project → Settings → Environment Variables, configure for the approved deployment environment:

| Name | Value / source |
| --- | --- |
| `FIREBASE_PROJECT_ID` | `benko-4e0f0` |
| `FIREBASE_CLIENT_EMAIL` | Firebase service-account client email |
| `FIREBASE_PRIVATE_KEY` | Firebase service-account private key (encrypted server variable, escaped newlines supported) |
| `ORDER_SHIPPING_FEE_CENTAVOS` | `0` |

Obtain a service account only via Firebase Console → Project settings → Service accounts, with appropriately restricted dashboard access. **Never** use a `VITE_` prefix for server keys, commit the JSON file, paste the key into source/chat, or store it in GitHub. Rotate/revoke any exposed key in Google Cloud/Firebase and update Vercel. Missing server settings return checkout unavailable; no client-authored order write fallback exists. No shipping or payment API is used.

Verify the connected Git repository, project name, branch, root directory and production domain in the Vercel dashboard; local `.vercel` metadata is absent. Redeploy **only after approval** and check the deployed `/api/orders` response (`available: true`, `shippingFee: 0`). With designated isolated fictional accounts/products, verify registration, cart, checkout, order detail, admin fulfillment/cancellation and stock changes before claiming production verification. Do not modify real customer data or inventory for tests.
