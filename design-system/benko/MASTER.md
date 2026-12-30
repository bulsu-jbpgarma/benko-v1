# Benko visual identity

Benko sells physical manga volumes. The brand is bold, minimalist, modern, and
editorial, with the tagline "YOUR NEXT CHAPTER." The visual wordmark is `BENKO.`
in uppercase using the condensed display font: off-white for the wordmark and
brand red for the period, with the period attached directly to the name.

## Official design system

| Role | Decision |
| --- | --- |
| Display | Barlow Condensed 700–800 only for the wordmark, YOUR NEXT CHAPTER., and major promotional headlines |
| Body | Barlow 400–700 for navigation, search, product details, and prices |
| Main background | `#101010` |
| Navbar / sidebar | `#151515` |
| Card surface | `#1A1A1A` |
| Input / hover surface | `#242424` |
| Borders / separators | `#303030` |
| Primary button | `#8E1616` |
| Brand accent | `#D84040` |
| Primary text | `#EEEEEE` |
| Secondary text | `#A3A3A3` |
| Wordmark | `BENKO.` uppercase, off-white text, red period, no icon or decoration |
| Layout | Store header and search → featured promotion → Firestore product catalog and new arrivals → store footer |
| Surfaces | Solid fills, thin rules, small corner radii, and portrait artwork with a consistent aspect ratio |
| Genre filters | Pill-shaped (`rounded-full`); active filters use action red with off-white text, inactive filters use neutral field surfaces and muted text |
| Pagination | Circular 44px-minimum page buttons and pill-shaped previous/next controls; active page uses brand red with ink text for contrast; preserve centered positioning |
| Product cards | Use `#1A1A1A` surfaces, `#303030` borders, large uncropped covers, `#D84040` prices, off-white medium-weight titles, muted title-case genre labels, and deep-red Buy now actions. Keep the borderless cart control and top-right heart control with 44px minimum hit areas |
| Authentication | Use a full-height 60/40 split-screen: cinematic black branding panel on the left and a centered, borderless shadcn-style form on the right. Show BENKO. once on desktop and once above the form on mobile. Keep compact labels, rounded-lg fields/buttons, deep-red primary actions, outline Google action, muted descriptions, and visible accent focus/error states. |
| Interaction | Featured carousel rotates automatically, pauses on hover or keyboard focus, and respects reduced motion. Use visible keyboard focus, labeled controls, search results feedback, and a dedicated cart page linked from the navbar. |

Derived from the local UI/UX Pro Max `ui-reasoning.csv` E-commerce showcase
pattern, `typography.csv` pairing 49, and `ux-guidelines.csv` entries on
contrast, keyboard focus, feedback, and empty states. The reference's brand
palette and the storefront brief take precedence over generic palette and
motion suggestions. No gradients or translucent surfaces on the storefront.

Catalog cards reserve a 2:3 cover area through loading and missing-image
states. MangaDex artwork represents the series; an edition-specific product
cover needs separate verification.

The storefront uses the shared `.store-container` for the navbar, catalog
content, and footer: `max-width: 80rem`, centered with `1rem` horizontal
padding by default and `2rem` from the `sm` breakpoint upward. The navbar
background remains full-width, while its inner content uses this container so
the BENKO. wordmark and shopping controls align with the product grid. Do not
add component-specific margins or alternate container widths.

Authentication branding keeps the logo, YOUR NEXT CHAPTER., and subtitle
stationary while artwork backgrounds crossfade behind them every 5–7 seconds.
Use 20–30px blur, a neutral black readability overlay, no visible blur edges,
and a black fallback when artwork is unavailable. Respect reduced motion and
never add a request solely for the auth background. Hide the branding panel on
mobile and keep the form accessible at all widths.

## Motion design

Motion is CSS-first and purposeful: it communicates feedback, spatial
continuity, or a state change. Use `--ease-out` for entrances and press
feedback, `--ease-in-out` for on-screen movement, and `--ease-drawer` for
drawers. Keep button press feedback at 160ms with a subtle `scale(.97)`;
hover transitions should name only transform, opacity, color, or borders.
Hero artwork crossfades on opacity over 700ms while content stays stationary.
Product cards use a restrained transform hover and no glow or bounce.

Search modals and any future cart drawers should enter and exit with opacity plus a
compositor-friendly transform, staying below 500ms. Wishlist and add-to-cart
actions use short press feedback rather than repeated entrance animations.
Every motion must include a reduced-motion variant that removes positional
movement while retaining useful color or opacity feedback. Never use
`transition: all`, animate layout properties, add particles, or introduce
motion that competes with manga artwork.

## Color and surface rules

Use the CSS variables in `src/styles/global.css` as the only source for static
UI colors. The visual balance is approximately 70% black backgrounds, 20%
charcoal surfaces, and 10% red accents. All neutral surfaces must use equal
RGB values; do not introduce brown, warm-gray, or reddish-black neutrals.
Artwork may provide additional color, especially in the cinematic hero.

Primary actions use `--color-action`, hover uses `--color-action-hover`, focus
uses the accent/link token, disabled controls reduce opacity without changing
their semantic color, and text must use foreground or muted tokens. Prices use
the brand accent. Green, amber, and red are reserved for meaningful inventory
status indicators and chart segments.

## Storefront, authentication, and cart

The navbar, homepage foundation, footer, auth screens, account pages, and cart
use the same black/red tokens and solid charcoal surfaces. Preserve the
cinematic hero artwork and blend its lower edge into the neutral background.
Keep the split authentication composition, rotating artwork, compact shadcn
fields, dialogs, the cart page, pill genre filters, circular pagination, and folded
red price ribbon. Manga covers remain prominent and use `object-contain`.

## Cart, checkout, and order receipt

Benko is a personal e-commerce side project for learning and demonstration
only, not an actual commercial store. Displayed products are not available
for purchase. A dismissible announcement banner appears above the storefront
navbar on a new browser session, uses sessionStorage to avoid repeating during
that session, auto-dismisses after five seconds, and respects reduced motion.
Checkout, confirmation, and the footer repeat concise demonstration-only
disclaimers; these notices do not alter order logic.

`/cart` is a public shopping cart page (checkout requires sign-in); `/checkout`
and `/orders/:orderId/confirmation` require Firebase authentication. The
shared Cart → Checkout → Confirmation progress indicator is informational,
not a shortcut to an unplaced order. Cart items are compact horizontal rows
with 2:3 cover thumbnails, quantities, unit prices and subtotals. The
65/35 desktop layout stacks on mobile; the summary is sticky on desktop.
Use rounded-xl charcoal Cards, rounded-md inputs and actions, regular Barlow
sentence-case headings, subtle separators and visible field-level errors.
Keep the navbar/footer and storefront container consistent across steps.

Checkout collects email, phone, first/last name, province, city, barangay,
street, four-digit Philippine postal code, and simulated Cash on Delivery.
No actual payment is processed; Stripe, PayPal, GCash, Maya and other payment
APIs are explicitly excluded. There is no external address data provider,
discount system or alternate payment gateway.
Shipping must be configured as the integer-centavo server environment variable
`ORDER_SHIPPING_FEE_CENTAVOS` (zero is accepted only when explicitly configured);
the checkout endpoint reports unavailable and blocks Place Order otherwise.
No guessed fee or client-authored order writes are allowed.

The trusted Vercel `/api/orders` endpoint requires server-only
`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` plus
the shipping fee. Never expose service-account keys through `VITE_` variables.
It verifies the Firebase ID token, validates contact/address and cart quantities,
reads current product status/stock/price, and writes stock decrements and an
order in one Admin SDK Firestore transaction. Monetary fields are integer PHP
centavos. If the quoted cart price differs from the current product price,
checkout rejects the order instead of silently charging a different amount.
Order documents in `orders/{orderId}` contain customerId, contact,
shippingAddress (immutable recipient/address snapshot), customerNameNormalized,
immutable item snapshots (productId, SKU, title, author, volume, edition,
imageUrl, quantity, unitPrice, lineTotal), subtotal, shippingFee, discount
(currently zero), total, currency, paymentMethod (`cod`), paymentStatus
(`unpaid`), `simulated: true`, fulfillment `status` (`pending`), and server
createdAt/updatedAt. Preexisting `placed` orders are treated as legacy pending.
The order ID derives from customer UID and a persisted random submission key;
transaction retries and repeat requests return the same order without a second
stock decrement. New orders bind the submission key to the request fingerprint,
so a changed cart or address cannot silently reuse a previous order. Cart data
clears only after success and survives failures.

Firestore rules permit order reads by owner or admin and deny all browser
writes. Earlier rules and indexes were reported deployed to `benko-4e0f0`;
verify actual production parity and index readiness before relying on filtered
order queries. The wishlist rule changes were released to `benko-4e0f0` by
Firebase CLI in the final deployment phase; emulator-based rule tests were
skipped by request (no Java installation). The remote index definitions were
reviewed against `firestore.indexes.json`; index build status was not confirmed.
Confirmation reads the committed
order by ID, survives refresh, and shows loading, denied, and missing states
without faking payment or fulfillment. Checkout form, Place Order and
confirmation are intentionally mostly
static; quantity/action press feedback uses short reduced-motion-safe CSS.
Unavailable cart entries remain visible for removal. A hosted Vercel backend,
configured fee and deployed rules are required before live placement can work;
local Vite preview alone does not host `/api/orders`.

### Search modal

The storefront search remains a magnifying-glass navbar trigger and uses a
compact Command Dialog pattern: a centered charcoal panel capped at 40rem,
fixed input, compact product rows, internally scrolling results, and a subtle
dark scrollbar. It preserves keyboard search, arrow navigation, Enter,
Escape, outside-click dismissal, focus restoration, and background scroll
locking. The occasional modal uses a 220ms ease-out opacity/transform
transition (fade, 0.97 → 1 scale, and -12px → 0 vertical translation), with
the exit completing before unmount and reduced-motion support. No shortcut
badge or decorative footer is shown.

### Minor Change Policy

For minor UI and styling changes:
- Implement only the requested changes.
- Do not run full test suites, lint checks, or production builds unless explicitly requested.
- Do not create new test files.
- Do not perform unrelated audits or refactoring.
- Do not introduce unnecessary dependencies.
- Update only relevant sections of MASTER.md.
- Keep implementation reports short and concise.

This policy applies to colors, typography, spacing, alignment, banners, notices,
labels, button styling, simple animations, and small layout adjustments.
Perform only lightweight checks of affected code. Reserve comprehensive testing
for major features, authentication, database operations, security, order
processing, inventory management, and production deployment.

## Customer account and addresses

`/account` redirects to protected `/account/profile`; `/account/addresses`,
`/account/orders`, and `/account/orders/:orderId` also require authentication.
The settings shell uses a compact navigation sidebar and responsive content
column. Profile fields live in the existing `profiles/{uid}` document:
`displayName`, `firstName`, `lastName`, `phone`, optional `defaultAddressId`,
and server timestamps. Email stays read-only because Firebase Auth email
changes need separate verification; the avatar uses the existing Auth photo or
initials. Saving a name also updates the Auth displayName/navbar. Wishlist is
implemented; production persistence is not yet verified. Security settings
are outside this project's scope.

Addresses live in `profiles/{uid}/addresses/{addressId}` and include a label,
recipient names/phone, province, city, barangay, street, postalCode and server
timestamps. The single `profiles/{uid}.defaultAddressId` pointer is the sole
source of truth for default status: no duplicate booleans across address docs.
The first address becomes default; deleting a default clears the pointer.
Checkout preloads profile details and the default saved address, allows
selecting another or entering a new one, and optionally saves a new address.
The order's shippingAddress snapshot never changes when a saved address is
edited or deleted. No address-provider API is required. Owner-scoped Firestore
rules restrict profile and address reads/writes and disallow privilege fields.

Wishlist entries live at `profiles/{uid}/wishlist/{productId}`. Only the owner
can read, add or remove entries; additions require an active product. The
account page shows currently active saved products. Archived items may remain
saved but cannot be purchased. Changes to `firestore.rules` require an approved
deployment before the live wishlist can work. The updated rules have since
been deployed; authenticated wishlist verification remains pending.

## Order operations and history

`/admin/orders` and `/admin/orders/:orderId` are protected by the existing
admin claim. Four cards use Firestore aggregate counts (total, pending,
processing, completed). The 10-row order table queries a page at a time;
status filters, date ordering, and full-ID/customer-prefix search require the
composite indexes in `firestore.indexes.json`. Customer `/account/orders`
queries only owned orders (10 per page); the details route reuses the receipt
layout and immutable address/product snapshots. Order reads remain owner/admin
only. Neither browser role may write order records.

The trusted `/api/orders/:orderId/status` endpoint verifies the admin ID token
and enforces pending → processing → shipped → delivered → completed, with
pending or processing → cancelled. Identical repeated requests are idempotent.
Cancellation keeps the order, records `cancelledAt`, and restores inventory
exactly once in the same transaction as the status update. `paymentStatus`
stays separate; no refund or payment API exists. Status colors appear only
as meaningful badges, not decorative statistic numbers. Keep actions modest,
accessible, and reduced-motion friendly.
Admin status changes require the server credentials, but not a configured
shipping fee; the fee gates only creation of new orders.

**Deployment status:** Updated Firestore rules (including wishlist ownership)
were compiled and released to `benko-4e0f0` in this phase. Read-only
`firebase firestore:indexes` showed all 16 declared index definitions; their
READY state was not independently confirmed. A read-only
request to `https://benko-v2.vercel.app/api/orders` returned
`{"available":true,"shippingFee":0}` during this phase. This verifies the
existing deployed configuration response, **not** the new source, authenticated
order placement, permissions, or account workflows. Commit `607802b` was
pushed to `main`; GitHub reported a successful Vercel deployment for that
commit in the existing `benko-v2` project. The live storefront, public cart,
signup page and product details loaded, and guest access to protected routes
redirected to sign-in. Public genre filtering, cursor page 2 and title-prefix
search returned results without observed browser console errors. The Vercel
dashboard still requires sign-in, so secret variable values and Firebase Auth
provider/domain settings were not inspected. Lint/build and ten Node tests
passed in the
implementation phase; Firestore emulator tests were skipped by request. No
customer/admin end-to-end run was performed without designated test accounts
and products. Unauthenticated order creation returned HTTP 401 and
unauthenticated admin status change returned HTTP 403. Legacy `placed`
orders can be managed but lack new
shippingAddress/name-search fields; use their original contact snapshot.

## Deployment configuration

The current implementation uses Firebase Auth (email/password and Google),
Firestore physical products, owner-only profiles/addresses/wishlists, a
browser-local cart and trusted Vercel order functions. `src/App.jsx` is the
route inventory; `ARCHITECTURE.md` documents responsibilities and security
boundaries, `FIREBASE_SETUP.md` gives dashboard steps, and `.env.example`
lists variable names without secrets. Public catalog pages fetch ten documents
at a time with Firestore cursors and cache visited pages per search/genre;
count aggregation supplies pagination totals. Distant page jumps fetch
intervening bounded pages rather than requesting an entire collection.
Search remains a title prefix. This is a demonstration, never real commerce.

The existing Vercel project serves `https://benko-v2.vercel.app`. Its GitHub
deployment status links commit `607802b` to project `benko-v2`; local `.vercel`
project-link metadata is still absent. Confirm environment-variable presence
and Firebase Auth settings in the dashboard with an authorized account.

Configure these variables in the Vercel project dashboard under **Settings →
Environment Variables**, for the **Production** environment (and Preview if
preview order testing is explicitly desired):

- `FIREBASE_PROJECT_ID`: `benko-4e0f0`
- `FIREBASE_CLIENT_EMAIL`: the Firebase service-account client email
- `FIREBASE_PRIVATE_KEY`: the Firebase service-account private key, stored only
  as a Vercel encrypted server variable; preserve newline escapes as required
  by the deployment input
- `ORDER_SHIPPING_FEE_CENTAVOS`: `0`

Use Firebase Console → **Project settings → Service accounts → Firebase
Admin SDK** to create or select a service account key, then copy only its
client email and private key into Vercel. Do not commit the JSON key, paste
credentials into source files or chat, expose them through `VITE_` variables,
or add them to GitHub or this document. Rotate and revoke any key that is
accidentally exposed.

After any approved configuration change, redeploy so the Node.js functions
receive it, and recheck `/api/orders` for `available: true` and `shippingFee: 0`.
This remains simulated COD only: no payment or shipping APIs are
used, no money is collected, and no physical products are delivered.

## Admin workspace

The admin uses a compact shadcn-style dashboard shell: a collapsible
approximately 240px sidebar, solid dark surfaces, subtle borders, and
responsive 12-column content panels. Use Barlow Condensed for dashboard
headings and Barlow for labels and controls. Inventory numbers stay neutral
off-white; green, amber, and red are reserved for meaningful stock chart
segments and status indicators. Do not invent sales, revenue, customer, order,
or trend metrics when Firestore does not provide them. Remove sidebar modules
that are outside scope instead of showing unavailable navigation.
Statistics use consistent neutral off-white numbers and charcoal cards; status
colors appear only in charts and meaningful inventory indicators. Use deep red
for active navigation and primary actions, with no decorative card icons.

## Accessibility and consistency

Maintain visible keyboard focus, readable contrast, labeled controls, and
44px-minimum interactive targets. Never hardcode a replacement neutral in a
component when a semantic token exists. Avoid excessive red surfaces,
gradients, glassmorphism, and decorative shadows. This document is the single
source of truth for future UI work.
