# Benko architecture and application-flow audit

## Phase 3 implementation and verification addendum — 2026-12-30

**This section reflects the current `0ffe81d` implementation and local verification.**
The original audit below is a historical snapshot at `89bf38e`: its demo-auth,
missing-CRUD, route, folder and readiness claims are **not current**. Keep it as
the pre-Firebase baseline, not as a description of today's admin architecture.

### Current boundaries and data flow

- `src/features/auth/firebase.js` initializes Firebase Auth; `AuthContext.jsx`
  follows token changes and reads the `admin: true` custom claim. Every other
  account has the customer role. `AdminRoute.jsx` is a UX guard, not a write
  authorization boundary. `firestore.rules` is the write/read authority.
- `src/App.jsx` lazy-loads `/admin`, `/admin/products`,
  `/admin/products/new`, `/admin/products/:id` and
  `/admin/products/:id/edit`. `AdminLayout.jsx` and the overview placeholder
  remain separate from the storefront. Phase 5 statistics are not populated.
- `src/features/products/services/productService.js` reads products via
  `getDoc`, bounded list queries, count aggregation and document cursors;
  creates products with independent Firestore auto IDs and atomic SKU
  reservations in `productSkus`; updates validated fields; and archives by
  status instead of deleting. `productValidation.js` normalizes title/genres,
  checks physical edition fields, parses PHP pesos to integer centavos, and
  generates random SKUs. `createdAt`/`updatedAt` use server timestamps.
- `src/features/admin/hooks/useAdminProducts.js` caches visited 10-item
  cursor pages for the current search/filter key and invalidates after
  archiving. The product editor provides manual create/edit and external HTTPS
  image preview; the table supports view/edit/archive with confirmation and
  errors. Search is a title prefix, or SKU prefix beginning `BK-`; genre is an
  exact normalized match. Six composite indexes are declared in
  `firestore.indexes.json`, and `firebase.json` points to both indexes and rules.
- `src/features/auth/devAdminBypass.js` allows **UI access only** when
  `import.meta.env.DEV`, `VITE_DEV_ADMIN_BYPASS=true`, and the browser hostname
  is localhost/127.0.0.1/IPv6 loopback. It neither supplies an ID token nor
  changes Firestore rules. `.env.local` is ignored by Git. The storefront still
  reads its existing MangaDex/demo inventory; Firestore products do not feed
  customer listings, carts or checkout yet. The Explore Manga scroll fix is
  present in `HomePage.jsx`.

### Verification record

| Area | Status | Evidence / limitation |
| --- | --- | --- |
| Unit validation and SKU format | **Pass** | `node --test tests/productValidation.test.mjs`: 4 passed. |
| Rules: public vs hidden reads; admin create/edit/archive; validation; atomic SKU reservation; duplicate/concurrent SKU; guest/customer mutation denial; immutable SKU/deletion denial | **Pass in emulator** | `npm run test:rules`: 6 tests passed using temporary Java 21, Firebase Firestore emulator and simulated admin/customer/guest tokens. No production data changed. |
| Title/SKU prefix, status/genre filters, count and 10-product cursor paging | **Pass in emulator** | The emulator test executes equivalent Firestore query shapes over 12 seeded products. It does **not** invoke the browser service/UI or enforce production composite-index readiness. |
| Local bypass and production exclusion | **Pass for prior browser smoke tests; source reviewed** | Before this verification, unauthenticated local-bypass write returned `permission-denied`; a production preview with the flag set redirected a guest to sign-in. The source and production build were checked again. |
| Lint and production build | **Pass** | `npm run lint` and `npm run build` pass; Vite reports a bundle-size warning. |
| Remote composite indexes | **Not ready** | Read-only `firebase firestore:indexes --project benko-4e0f0` returned **zero** composite indexes on 2026-12-30. The six declared indexes were not deployed during verification. Combined filters may fail until deployed and READY. |
| Live admin end-to-end CRUD and deployed rule parity | **Unverified here** | User previously reported that CRUD worked; this session has no authenticated admin credentials and did not compare deployed rules or run browser CRUD against production. |
| Firebase web/Auth configuration | **Partially verified** | Required `.env.local` variable names are present and ignored; hosting values, enabled auth providers, authorized domains and deployed rules were not independently inspected. See `FIREBASE_SETUP.md`. |

### Phase 4 cover image integration

The admin editor now includes `CoverFinderDialog.jsx`: a shadcn-style accessible
native dialog with debounced MangaDex title search (10 results), volume-cover
selection, loading/empty/error states, and broken-image fallbacks. It uses the
existing MangaDex cache/search service and cover proxy for display, while saving
the validated persistent MangaDex HTTPS cover URL—not metadata—to
`products.imageUrl`. Manual HTTPS URLs remain supported, and admins can replace
or remove the selected cover before saving. The customer storefront and CRUD
authorization are unchanged. MangaDex cover metadata is fetched through the
read-only `/api/mangadex/covers` proxy; no Storage or paid service is used.

**Phase 4 checks:** lint and production build pass. UI cover search/selection
was source-checked but live cover selection and Firestore persistence after a
refresh remain unverified here because no authenticated admin session was
available. The existing Phase 3 verification status above remains unchanged.

### Phase 5 dashboard statistics

`useInventoryStats` loads four Firestore count aggregations rather than
downloading products: total non-archived, stock `> 5`, stock `1–5`, and stock
`== 0`. Archived products are excluded by the shared `draft`/`active` status
constraint. The dashboard shows skeletons while loading, em dashes until a
successful result, an error with retry, and an empty message only after a
successful zero-count response. Product mutations dispatch a local
`benko:products-changed` event so an already-mounted dashboard refreshes after
create, update, or archive; returning to the dashboard also performs one load.
The status/stock composite index is declared in `firestore.indexes.json`.

Phase 5 checks: lint and production build pass. Aggregation behavior and
refresh after authenticated live mutations remain unverified without a live
admin session; the existing emulator rule/query tests remain passing.
**No storefront migration, Storage, sales, revenue, customer or order metrics
are included.**

### Phase 6 customer storefront integration

The storefront catalog now reads only `products` documents with
`status == 'active'` through `useStoreCatalog` and the product service. Search,
normalized genre filtering, created-at sorting, 10-item pages, New Arrivals,
featured slides, product detail routes, prices, stock and saved cover URLs all
use Firestore product IDs and fields. MangaDex catalog/detail hooks are no
longer used by customer pages.

Cart entries now use Firestore product IDs and hydrate through
`getActiveProductById`; stale, archived, draft, missing, or out-of-stock demo
entries are discarded or quantity-clamped. Prices and stock are therefore
re-read from Firestore when the cart hydrates, while the cart remains browser
local and checkout remains a preview. Authentication intent replay also
rehydrates the active Firestore product before adding.

Phase 6 checks: lint and production build pass. Live admin-to-storefront
verification, production query indexes, cart hydration against changed stock,
and authenticated purchase flows remain unverified in this session.

Audit date: 2026-12-30. Scope: tracked application source, configuration, and project documentation at commit `89bf38e`.

This is a source-based audit, not a deployed-browser or API penetration test. No application code was changed. Dependencies, build outputs, generated files, and development-skill datasets were excluded from inspection. Small read-only Node assertions verified product fallback, page limits, and image-size normalization. Deployment behavior described below is based on configuration, not a live deployment test.

## 1. Executive assessment

Benko is a React storefront **preview**, not a transactional shop. Its feature-first organization is useful, but boundaries are incomplete: authentication owns cart operations, the manga feature includes nearly all commerce concerns, and backend proxy code imports frontend service modules.

The highest-priority work before real product CRUD is establishing authoritative store product identities/data and trusted server authentication/authorization. Do not connect an admin editor to the existing demo authentication or treat MangaDex listings as inventory.

### Capability status

| Capability | Status | Actual behavior |
| --- | --- | --- |
| Public catalog and details | Implemented preview | Reads MangaDex, not a store product database. |
| Login/session | Implemented demo only | One hardcoded credential pair; localStorage session, no server validation. |
| Registration | Placeholder | Same demo credential check as login; creates no account. |
| Google login | Placeholder | Displays an unavailable message. |
| Remember me | Placeholder | Checkbox is ignored; successful sessions always persist locally. |
| Cart | Implemented demo only | Browser state/storage, stock clamping, subtotal, add/remove/update. |
| Buy now | Misleading partial implementation | Calls the same add-to-cart callback; does not navigate to checkout. |
| Wishlist | Placeholder | Disabled heart button; no state, storage, route, or API. |
| Checkout | Placeholder | Protected informational page; no payments or order creation. |
| Order history | Placeholder | Static empty message; no order query. |
| Product CRUD, admin, roles, database, uploads | Not implemented | Proposed future work only. |

## 2. Current folder structure

Application-relevant tree; `.git` internals and generated/dependency directories omitted. `.opencode/` and `skill.md` are development guidance, not runtime modules.

```text
benko-v1/
├── api/mangadex/[...path].js
├── design-system/benko/MASTER.md
├── public/{favicon.svg,icons.svg,not-found.png}
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── assets/{hero.png,react.svg,vite.svg}
│   ├── components/ui/
│   │   ├── Avatar.jsx
│   │   ├── Carousel.jsx
│   │   ├── InputGroup.jsx
│   │   ├── Pagination.jsx
│   │   ├── Skeleton.jsx
│   │   └── Sonner.jsx
│   ├── layouts/AuthLayout.jsx
│   ├── features/auth/
│   │   ├── components/{AuthForm.jsx,ProtectedRoute.jsx}
│   │   ├── context/{AuthContext.jsx,authContext.js,useAuth.js}
│   │   ├── pages/AccountPage.jsx
│   │   └── demoCredentials.js
│   ├── features/manga/
│   │   ├── components/
│   │   │   ├── CatalogCard.jsx
│   │   │   ├── CatalogCardSkeleton.jsx
│   │   │   ├── FeaturedCarousel.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── GenreFilter.jsx
│   │   │   ├── ProductCover.jsx
│   │   │   ├── ShoppingCart.jsx
│   │   │   ├── StoreHeader.jsx
│   │   │   └── StoreIcon.jsx
│   │   ├── hooks/{useCart.js,useMangaCatalog.js}
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── ProductDetailsPage.jsx
│   │   │   ├── CheckoutPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── services/{mangaDex.js,mangaMetadata.js}
│   │   ├── products.js
│   │   └── formatPrice.js
│   └── styles/global.css
├── index.html
├── package.json / package-lock.json
├── vite.config.js
├── vercel.json
├── eslint.config.js
├── README.md / AGENTS.md / skill.md
└── .opencode/skills/  (development tooling; not runtime)
```

## 3. Responsibilities and dependencies

All paths in the following module tables are relative to `src/`, unless stated otherwise.

| Module | Responsibility / dependencies |
| --- | --- |
| `main.jsx` | Mounts `App` and imports global styles. No StrictMode wrapper. |
| `App.jsx` | BrowserRouter, AuthProvider, global toast host, route inventory, legacy hash redirects, and route scroll effects. |
| `features/auth/demoCredentials.js` | Publicly bundled demo credential constants; not secret configuration. |
| `features/auth/context/authContext.js` | Defines context separately for reuse/Fast Refresh compatibility. |
| `features/auth/context/useAuth.js` | Context consumer with missing-provider guard. |
| `features/auth/context/AuthContext.jsx` | Session persistence, demo sign-in/out, cart ownership, add-to-cart intent replay, stock limits and toasts. Imports manga cart hook and product resolver. |
| `features/auth/components/ProtectedRoute.jsx` | Client-only truthy-user guard; stores requested path in router state. No role or session-validity checks. |
| `features/auth/components/AuthForm.jsx` | Login/signup UI, native required-field validation, demo password comparison, password visibility and post-login navigation. Uses AuthLayout. |
| `features/auth/pages/AccountPage.jsx` | Session email, logout and optional static order-history panel. Uses AuthLayout; does not edit profile data. |
| `layouts/AuthLayout.jsx` | Full-height two-column brand/form layout, also reused for account and checkout. Not a store-wide layout. |
| `features/manga/pages/HomePage.jsx` | Catalog/query/genre/page state, three catalog hook instances, featured/new-arrival selection, auth intent construction, card composition, cart modal ownership, header/footer. Defines shelf/pagination/new-arrival subcomponents locally. |
| `features/manga/pages/ProductDetailsPage.jsx` | Cache-first metadata lookup, loading/error/retry/not-found UI, local product join, quantity controls, cart/auth flow and breadcrumb state. Contains its own separate header. |
| `features/manga/pages/CheckoutPage.jsx` | Checkout-unavailable notice and link back to cart. |
| `features/manga/pages/NotFoundPage.jsx` | SPA fallback illustration and Home link; no server HTTP status handling. |
| `features/manga/hooks/useMangaCatalog.js` | Effect-based request lifecycle with 500ms debounce for nonempty titles, stale-result suppression and retry counter. |
| `features/manga/hooks/useCart.js` | Global browser cart storage, load-time validation, quantity clamping and derived item count. Product objects are resolved from product IDs. |
| `features/manga/products.js` | Two explicit hardcoded SKU records plus automatic sample products for any valid MangaDex UUID; cart-ID resolution. |
| `features/manga/services/mangaDex.js` | Catalog/detail URL construction, fetch/error handling, three-page cap, normalized request keys, in-memory cache and request deduplication. |
| `features/manga/services/mangaMetadata.js` | Defensive MangaDex response normalization, localized strings, ID/file validation, external/proxied image URLs. No store product persistence. |
| `features/manga/formatPrice.js` | PHP formatting of integer centavos using Intl. |
| `features/manga/components/StoreHeader.jsx` | Sticky navigation, profile menu, mobile menu, local search modal and cart trigger. Reads auth context; receives current known metadata and cart callback. |
| `features/manga/components/Footer.jsx` | Brand, section links, account/cart links, MangaDex attribution and reduced-motion-aware back-to-top. Mounted only on HomePage. |
| `features/manga/components/CatalogCard.jsx` | Metadata + product presentation, detail links, disabled wishlist, identical Buy now/cart callbacks. Does not own cart state. |
| `features/manga/components/CatalogCardSkeleton.jsx` | Loading-card placeholder. |
| `features/manga/components/FeaturedCarousel.jsx` | First-five metadata promotion, four-second rotation, reduced-motion/focus handling, title-search CTA. Not the shared Embla carousel. |
| `features/manga/components/GenreFilter.jsx` | Hardcoded genre buttons; delegates selected value and changes to HomePage. |
| `features/manga/components/ProductCover.jsx` | Cover loading/error fallback and blurred backdrop; requires MangaDex metadata rather than arbitrary uploaded images. |
| `features/manga/components/ShoppingCart.jsx` | Native dialog, subtotal, quantity/remove controls, cart toast host and checkout-preview link. Receives enriched items and mutation callbacks. |
| `features/manga/components/StoreIcon.jsx` | Inline SVG path registry; no installed Lucide package. |

### Shared UI and configuration

| Module | Responsibility |
| --- | --- |
| `components/ui/Avatar.jsx` | Decorative avatar/fallback wrappers; avatar itself is aria-hidden. |
| `components/ui/Carousel.jsx` | Embla context, viewport/slides, keyboard movement and previous/next controls; used by New Arrivals. |
| `components/ui/InputGroup.jsx` | Input container/control primitives; no current consumer in application source. |
| `components/ui/Pagination.jsx` | Presentation-only pagination primitives; counts/query semantics belong to HomePage. |
| `components/ui/Skeleton.jsx` | Decorative reduced-motion-aware loading placeholder. |
| `components/ui/Sonner.jsx` | Theme-configured Sonner toast wrapper. |
| `styles/global.css` | Tailwind entry, brand tokens, Google fonts, global focus and overflow rules. |
| `design-system/benko/MASTER.md` | Brand/surface/interaction specification; not executable enforcement. |
| `vite.config.js` | React/Tailwind plugins plus development/preview MangaDex API/image proxies; strips sensitive forwarded headers. |
| `api/mangadex/[...path].js` | Production read-only MangaDex proxy using allowlisted upstreams, validated URLs, timeout, cache headers and 429 forwarding. No commerce endpoints. |
| `vercel.json` | SPA fallback excluding `/api/`; direct client routes resolve to index.html. |
| `package.json` | Dev/build/lint/preview scripts; no application test script or backend/database dependencies. |
| `eslint.config.js` | JS/JSX, React Hooks/Fast Refresh rules, browser globals and Node globals for API code. |
| `index.html` | Root mount element, viewport, default metadata and favicon. |
| `README.md` | Demo setup and MangaDex/cover-use limitations; search description is now incomplete. |

### Current module relationship diagram

```mermaid
flowchart TD
  Entry[main.jsx] --> App[App.jsx: router and providers]
  App --> Auth[AuthProvider]
  App --> Pages[Home / Details / Account / Auth / Checkout]
  Pages --> Auth
  Auth --> Cart[useCart]
  Auth --> Products[products.js]
  Cart --> Products
  Auth --> Storage[localStorage]
  Cart --> Storage
  Pages --> UI[Shared UI and feature components]
  Pages --> Catalog[useMangaCatalog / detail lookup]
  Catalog --> Service[mangaDex.js]
  Service --> Metadata[mangaMetadata.js]
  UI --> Metadata
  Service --> Proxy[Vite proxy or Vercel function]
  Proxy --> External[MangaDex API / cover uploads]
  Proxy -. imports query helpers .-> Service
```

**Feature-first evaluation:** partially successful. Auth and manga folders have recognizable entry points, hooks, services, and presentation components; shared UI is appropriately generic. However, `manga` conflates metadata, products, cart, checkout, and storefront shell. Auth and commerce depend on each other at the feature level. HomePage owns too much orchestration, and API/config code imports frontend fetch-service files. No repository abstraction exists for CRUD. Ordinary card callbacks are appropriate component composition, not inherently harmful prop drilling; cart ownership in AuthProvider and route-history manipulation are more significant coupling problems.

## 4. Route inventory and navigation

| Route | Component | Access | Notes |
| --- | --- | --- | --- |
| `/` | HomePage | Public | Catalog, navbar, footer; cart button requires login. |
| `/products/:id` | ProductDetailsPage | Public | ID is MangaDex UUID, not store SKU/product ID. Invalid/missing ID shows in-page not-found state. |
| `/sign-in` | AuthForm, signingUp=false | Public | Demo login; already-authenticated users are not redirected away. |
| `/sign-up` | AuthForm, signingUp=true | Public | Registration presentation only; same demo login logic. |
| `/account` | ProtectedRoute → AccountPage | Demo user required | Email and navigation; no server profile. |
| `/account/orders` | ProtectedRoute → AccountPage, orders=true | Demo user required | Static order-history placeholder. |
| `/cart` | ProtectedRoute → HomePage, openCart=true | Demo user required | Full storefront plus automatically opened native cart dialog. Closing replaces route with `/` and browsing state. |
| `/checkout` | ProtectedRoute → CheckoutPage | Demo user required | Informational checkout preview. |
| `*` | NotFoundPage | Public | No separate admin, wishlist, privacy, terms or support routes. |

### Redirects and observed source-level inconsistencies

- Guard redirects to `/sign-in` with `replace` and `state.from = pathname + search + hash`. It does not preserve arbitrary incoming router state, such as browsing state.
- AuthForm preserves intent/from/browsing when switching between login and signup. Success replaces login with `from || '/'` and passes browsing state.
- At `/`, legacy `#home`, `#sign-in`, `#sign-up` map to `/`, `/sign-in`, `/sign-up`. Other paths do not receive this mapping.
- ScrollToTop scrolls to top without a hash or schedules a hash-target scroll after 120ms. It does not wait for asynchronously rendered targets.
- Header manually calls `history.pushState` for section links instead of using router navigation. This does not emit `hashchange`; header state is manually updated, but router location and other components can lag behind.
- Header `About Us` points to `#about`; no current element has that ID. `navigateSection` prevents default and then returns when the target is missing: the link does nothing.
- Header/section links can remain on `/cart#catalog`, because cart is also a storefront page. Footer Home uses relative `#home`; on `/cart`, this does not navigate to `/`.
- Footer home-page hash navigation can invoke the legacy redirect on `/`, unlike the header's manual pushState path.
- Card detail links preserve browsing via link state and also edit React Router's internal `history.state.usr` on the source entry. Modal search navigates to details without this preservation.
- Header/footer do not exist on details/account/checkout/not-found pages; details has a separate minimal header. Global search shortcut therefore only exists where StoreHeader is mounted.
- No automatic redirect loop is evident in the normal route definitions. A return target is taken from router state without an allowlist; validate it before using real authentication. Authenticated users can still visit the login/signup pages.

## 5. Actual application flows

### Guest browsing and catalog navigation

```mermaid
flowchart TD
  Guest[Guest opens /] --> Initial[Fetch first MangaDex page: 10 titles]
  Initial --> Shelves[First five featured / first-page arrivals / catalog]
  Shelves --> Page[Select unfiltered page 1 to 3]
  Page --> Fetch[Fetch selected API page]
  Shelves --> Genre[Select genre: resets page to 1]
  Genre --> Filter[Filter only current API page locally]
  Filter --> Hidden[Filtered page count at most 1: controls hidden]
  Shelves --> Modal[Search icon or Ctrl/Cmd K]
  Modal --> Local[Filter first-page plus current catalog metadata: max 8 results]
  Local --> Details[Select result: /products/MangaDex-ID]
  Shelves --> Hero[Find this series CTA]
  Hero --> Remote[Set separate HomePage title query]
  Remote --> Debounce[500ms delay then MangaDex title request]
  Debounce --> Result[Show remote search page 1; genres disabled and pagination invisible]
  Shelves --> Details
```

The modal matches title, authors and genres, despite its input label mentioning titles. It searches only `knownManga`, a newly constructed union of `initial.items` and the active `catalog.items`, not every cached/previously visited page. Blank input shows the first eight known titles. Selecting a result uses a route navigation without browsing state.

Remote title search remains reachable through the featured CTA and restored browsing state, not the navbar modal. It uses page 1 only. Genre filters do not combine with remote title search. New Arrivals sorts only first-page metadata, prioritizes the local `newArrival` flag, then MangaDex `createdAt`, and takes six; it is not a complete inventory arrival query.

### Authentication, persistence and post-login actions

```mermaid
flowchart TD
  Start[App starts] --> Saved{Stored demo email accepted?}
  Saved -->|Yes| Session[Restore local user object]
  Saved -->|No| Guest[Guest state]
  Guest --> Protected[Open protected route]
  Protected --> Login[Sign in with return path]
  Guest --> Action[Guest cart or Buy now action]
  Action --> Intent[Sign in with add-to-cart intent and browsing state]
  Login --> Submit[AuthForm validates hardcoded email and password]
  Intent --> Submit
  Signup[Signup form: same handler] --> Submit
  Submit -->|Mismatch| Error[Inline error message]
  Submit -->|Match| SignIn[AuthProvider accepts demo email]
  SignIn --> Replay[Replay optional add-to-cart intent using product ID]
  Replay --> Persist[Persist demo user to localStorage]
  Persist --> Return[Replace route with state.from or /]
  Session --> Logout[Sign out]
  Return --> Logout
  Logout --> Clear[Clear cart and user; remove stored session/cart]
  Clear --> Guard{Currently on protected route?}
  Guard -->|Yes| Login
  Guard -->|No| Guest
```

- No user is registered, no password is sent to a backend, and no token/cookie/session expiry exists.
- AuthProvider's `signIn` checks only email. Password comparison exists only in AuthForm. `loadUser` accepts a locally stored object with the demo email; it preserves optional username/displayName but no UI sets those fields.
- The username shown in the navbar normally falls back to the email local-part. It is hidden below the `sm` breakpoint; no mobile equivalent is provided beside the icon.
- Login and cart persistence use independent keys: `benko-session` and `benko-cart`. Cart is not keyed by user. Guest views hide saved cart contents; logout explicitly clears the cart.
- Remember me is not read, and there is no storage-event subscription for cross-tab logout synchronization.
- Invalid or stock-exhausted post-login add intents do not fail login; the user receives the normal sign-in toast instead of an explicit add failure.

### Product details, cart, Buy now and wishlist

```mermaid
flowchart TD
  Link[Card or search result] --> Details[Public product details route]
  Details --> Cache{Metadata available in fresh cache?}
  Cache -->|Yes| Join[Join metadata to getProduct]
  Cache -->|No| API[Fetch detail through proxy]
  API --> Join
  Join --> Quantity[Select quantity bounded by stock minus cart]
  Quantity --> Add[Add to cart]
  Card[Card cart icon] --> Add
  Buy[Card Buy now] --> Add
  Add --> Auth{Signed in?}
  Auth -->|No| Login[Redirect to login with add intent]
  Auth -->|Yes| Clamp[Clamp quantity against local stock]
  Login --> Replay[Login then replay add intent]
  Replay --> Clamp
  Clamp --> Cart[Update browser cart and success toast]
  Cart --> Open[Header cart button or /cart route]
  Open --> Dialog[Native dialog: edit quantity / remove / subtotal]
  Dialog --> Checkout[Checkout preview link]
  Checkout --> Notice[Unavailable notice only: no order/payment]
  Heart[Disabled wishlist heart] --> Nothing[No handler or wishlist state]
```

Cart additions do not reserve or reduce inventory. Quantity controls account for the current browser cart only. Prices and stock are reconstructed from `products.js` when cart items are read. Reloaded items can lack metadata in HomePage's limited `knownManga` map; title fallback is stored, and ProductCover gracefully renders “Cover unavailable” for missing metadata.

Buy now never opens checkout or automatically opens the cart. Both card actions call `onAdd(product, manga.title)`; this is not a purchase implementation. The wishlist heart is intentionally disabled, with no active state.

## 6. Data flow and state management

### Source of truth and transport

```mermaid
flowchart LR
  MD[MangaDex series metadata] --> Proxy[Allowlisted API proxy]
  Proxy --> Client[Fetch / normalization / 5-minute memory cache]
  Client --> Hook[Catalog hook or details state]
  Hook --> Join[UI composition]
  Inventory[products.js: two SKUs plus synthetic fallback] --> Join
  Join --> Cards[Cards and details]
  Covers[MangaDex cover uploads] --> ImageProxy[Cover proxy and browser/CDN cache]
  ImageProxy --> Cards
  Cards --> Auth[AuthProvider addToCart]
  Auth --> Cart[useCart: product ID / quantity / title]
  Cart <--> Local[localStorage benko-cart]
  Inventory --> Cart
  Cart --> Dialog[ShoppingCart subtotal]
```

**External metadata:** MangaDex UUID, localized series title/description, authors, genre tags, series creation date, cover filename/volume/locale. Its record is a series, not a store edition or physical stock unit. Cover metadata does not verify ISBN, publisher, language, physical condition or commercial image rights.

**Store information:** two hardcoded records (`one-piece-1`, `frieren-1`) with mangaId, SKU, centavo price, stock, volume, edition, and optional newArrival. Other valid UUIDs generate a sample `demo-UUID` product at 59,900 centavos with stock 10 and volume 1. A metadata fetch is therefore enough to make an unknown valid series look purchasable in this demo.

`getProduct(mangaId)` supports one resolved edition per series; there is no way to list multiple editions/volumes for the same series or to retrieve a store product independently of MangaDex availability. An invalid manga ID returns no product. `getCartProduct` maps the synthetic ID back to `getProduct`, or finds a hardcoded product ID.

### State ownership

| State | Owner / persistence | Observations |
| --- | --- | --- |
| User | AuthProvider / localStorage | Demo object only; no loading/expiry/verification state. |
| Cart lines | useCart inside AuthProvider / localStorage | One browser-wide cart; no account association or server reconciliation. |
| Products | Module-level array/fallback | Immutable application code, not stateful CRUD data. |
| Catalog response | Three useMangaCatalog instances in HomePage | Separate initial/browse/title request state; underlying service deduplicates identical network requests. |
| Details response | ProductDetailsPage state plus service cache | Cache-first; page request identity/attempt guards stale UI updates. |
| Query/genre/page | HomePage state initialized from route state | Not encoded in URL; refresh/share cannot reliably reconstruct browsing. Initialization does not resynchronize all later location-state changes. |
| Modal query/index | StoreHeader/SearchModal | Separate local-search semantics from HomePage query. |
| Quantity | ProductDetails local state | Clamped against currently resolved product and cart. |
| Section/menu/search-open | StoreHeader | Navigation state partly duplicated with browser hash. |
| Image loaded/error | ProductCover/CoverBackdrop | Per rendered image; metadata is shared, rendering state is not. |

### Caching, requests and redundancy

- Service cache: module-level Map, five-minute TTL, up to 30 entries; pending Map shares concurrent same-key requests. Not persisted across full reloads and not proactively refreshed at expiry.
- Catalog key: normalized title + page. Details checks all fresh cached catalog/detail records before requesting its own `detail:ID` key.
- API metadata fetches have ten-second timeout. Hook cleanup suppresses stale state writes but does not cancel already-started requests; rapidly changing queries can still consume upstream quota.
- A 429 sets one client-wide `retryAt`, with forwarded retry headers when available. No automatic retry loop; user retries after waiting.
- Vercel success responses advertise metadata browser cache of 300 seconds and shared cache of 3,600 seconds. Covers advertise one-day browser/seven-day shared cache with stale-while-revalidate. These are configured policies, not measured CDN behavior.
- Vite development/preview uses a separate proxy implementation rather than the production function. A plain static file host cannot supply these API routes.
- Initial metadata powers featured, arrivals and catalog: those sections do not each fetch their own list. Unfiltered page 1 plus an enabled browse hook can share requests when query inputs overlap; deduplication prevents assuming every hook equals another network call.
- Cover and backdrop often use the same 256px URL, allowing browser reuse, but they are separate image elements and larger featured/detail views use distinct 512px URLs. Search requests size 80, which the URL helper normalizes to 256px; no 80px upstream thumbnail exists in this implementation.
- No mutation/invalidation protocol exists, which is acceptable for read-only metadata but insufficient for store CRUD.
- Hardcoded values include credentials, products, synthetic stock/price, genre list, three-page limit, carousel timings, and first-page featured/arrival selection. README still describes remote title search generally, without distinguishing the newer local modal.

## 7. Prioritized findings and recommendations

“Critical” denotes a blocker to deploying real CRUD/commerce, not proof that the explicitly labeled demo is intended to be secure.

### Critical — must address before CRUD

| ID | Affected files/module | Current behavior and problem | Recommended solution |
| --- | --- | --- | --- |
| C1 | `features/auth/context/AuthContext.jsx`, `components/AuthForm.jsx`, `components/ProtectedRoute.jsx`, `demoCredentials.js` | Public demo credentials, email-only provider sign-in, editable localStorage identity and truthy-user guard. No server authorization or roles. Anyone controlling their browser can satisfy the UI gate; an admin mutation API cannot trust it. | Establish real server-verified identity/session and explicit roles/permissions. Authorize every write endpoint server-side; keep route guards as UX only. Isolate/remove demo auth from production paths. |
| C2 | `features/manga/products.js`, `CatalogCard.jsx`, `ProductDetailsPage.jsx`, `useCart.js` | Any valid series UUID becomes synthetic sellable stock; routes identify series rather than physical products, with only one product resolved per series. CRUD cannot reliably create multiple volumes/editions or distinguish real inventory. | Define authoritative Product/Edition/SKU IDs and records independently of optional MangaDex metadata. Stop generating purchasable fallback products outside preview. Route store details by product ID and model multiple products per series. |
| C3 | `products.js`, `AuthContext.jsx`, `useCart.js`, no product backend | Price/stock validation is entirely browser-side and data is bundled. There is no durable product repository, mutation validation or inventory authority. | Define database schema and server CRUD contracts, field validation, SKU uniqueness, nonnegative integer stock/centavo rules, product status and authorization. Validate product availability/prices on server; plan transactional stock updates for later checkout. |

### High — should address before backend integration

| ID | Affected files/module | Current behavior and problem | Recommended solution |
| --- | --- | --- | --- |
| H1 | `features/manga/pages/HomePage.jsx`, `GenreFilter.jsx`, `services/mangaDex.js` | Genre filters run after fetching a ten-item page. Reset to page 1 and `ceil(matching.length / 10)` hide pagination even when later API pages contain matches. Existing fix hides controls but does not implement complete filtered pagination. | Have the authoritative product query apply filters before pagination and return filtered total/page count. For a deliberately small local dataset, first collect that complete dataset, filter, then paginate it; do not infer total from the current page. |
| H2 | `HomePage.jsx`, `StoreHeader.jsx`, `FeaturedCarousel.jsx` | Two separate search systems: modal searches only first/current page; hero performs remote title search with hidden pagination. Results depend on navigation history and may omit known cached titles. | Specify local preview scope visibly now; for backend use one documented query model and paginated product search. Share filter/search URL state and normalized query keys. |
| H3 | `AuthContext.jsx`, `useCart.js` | Cart ownership is coupled to authentication, storage is not user-scoped, logout deletes cart, and no server reconciliation exists. Transition to multiple users risks incorrect ownership or lost data. | Separate cart provider/service from auth; define guest/auth cart policy, account scoping, login merge, logout policy and stale/deleted-product reconciliation. |
| H4 | `StoreHeader.jsx`, `Footer.jsx` | `#about` no longer exists, so About Us is a dead control. Manual pushState bypasses router updates; relative hashes behave differently on `/cart`. | Restore an actual About target or remove the link. Use router-aware absolute storefront links and one section-navigation/focus utility. |
| H5 | `CatalogCard.jsx`, `CheckoutPage.jsx` | Buy now is exactly Add to cart while implying a different purchase action. Checkout is only a notice. | Rename the action or explicitly label preview behavior until an intentional, tested Buy now/cart-to-checkout flow exists. Do not silently claim purchase functionality. |
| H6 | `ProductCover.jsx`, `products.js`, `README.md`, MangaDex services | Physical products depend on external series covers/metadata with no upload/storage model, edition verification or confirmed commercial permissions. | Store approved product images and edition facts under store ownership, retain optional metadata attribution, and verify provider/image-use rights before commercial operation. |
| H7 | `package.json`, application source | No application test runner/scripts or route/cart/auth integration tests. Lint/build alone cannot catch filter completeness, intent replay, deleted products or permissions. | Add tests for product queries, server authorization/validation, route return flow, cart stock/deletion reconciliation and CRUD cache invalidation as integration is implemented. |

### Medium — address during development

| ID | Affected files/module | Current behavior and problem | Recommended solution |
| --- | --- | --- | --- |
| M1 | `App.jsx`, `HomePage.jsx`, `ProductDetailsPage.jsx` | Browsing state is not URL-backed; cards mutate internal `history.state.usr`, modal navigation omits browsing, and guard redirects discard incoming state. Back/refresh/share produce inconsistent restoration. | Encode query/genre/page in URL search params, validate return paths and pass only minimal typed intent data through supported router APIs. |
| M2 | `StoreHeader.jsx` SearchModal | Global Enter handler selects the active result even when close/result button is focused; can override intended activation. Input has no active-descendant association, index can outlive result changes, arrows do not scroll options into view, and background is not inert/scroll-locked. | Use a coherent accessible dialog + listbox/combobox pattern, scope key handling by focused control, clamp/reset index, expose active option, scroll it into view, and isolate background interaction. Consider native dialog as already used for cart. |
| M3 | `StoreHeader.jsx` | Modal is rendered inside a backdrop-filtered sticky header, which can establish a containing block/stacking context for fixed descendants. Full-viewport overlay behavior is therefore fragile. Mobile nav has no Escape/outside-dismiss logic or active indication; profile username is hidden on mobile. | Portal the modal outside filtered ancestors or use top-layer dialog; test viewport coverage/focus. Add consistent disclosure dismissal/current-link semantics and mobile account naming. |
| M4 | `HomePage.jsx`, `ShoppingCart.jsx` | Cart route renders the full catalog to host a dialog; item images only use current known metadata. Reloading a cart can show missing images while unrelated catalog requests run. | Provide a cart feature/page with line-item snapshots or dedicated product hydration, and share its rendering with an optional modal. |
| M5 | `AuthForm.jsx`, `AuthContext.jsx`, `AccountPage.jsx` | Signup, Google, remember-me and order history are presented without real services. Saved session has no expiry or cross-tab synchronization; post-login failed cart intents are not explained. | Make demo/placeholder boundaries explicit; implement actual auth lifecycle, logout/session-expiry handling and action-specific failures alongside backend integration. |
| M6 | `useMangaCatalog.js`, `services/mangaDex.js`, `ProductDetailsPage.jsx` | Ignored stale responses still finish requests; no mutation invalidation, proactive refresh or cached-error policy. Successful list cache can bypass details refresh. | Introduce clear repository/query lifecycle and invalidation after product mutations; define freshness and cancellation/ref-counting policies without breaking shared pending requests. |
| M7 | `api/mangadex/[...path].js`, `vite.config.js`, services | Production proxy and local proxy duplicate routing logic and import helpers from a frontend fetch/cache service. Only MangaDex GETs exist, without commerce validation/error conventions. | Extract environment-neutral metadata query helpers; keep server authorization/database services separate. Define typed/validated API errors, timeouts, logging and abuse/rate limits for new backend endpoints. Verify dev/prod parity. |
| M8 | `HomePage.jsx`, `AuthContext.jsx`, `layouts/AuthLayout.jsx`, page headers | Large page orchestration, auth-to-cart dependency and inconsistent shell/footer placement make new admin/product routes harder to integrate. | Incrementally introduce StoreLayout/AdminLayout and separate auth/products/cart modules through explicit service contracts; preserve presentational components rather than rewriting the application. |
| M9 | `FeaturedCarousel.jsx` | Active index is not clamped when products shrink; code accesses `product.title` when slideCount > 1. Future mutations/refetch could leave the index out of range and crash rendering. | Reset/clamp selection when collection identity/length changes and safely handle empty or changed collections. |
| M10 | `HomePage.jsx` CatalogShelf | Grid reserves full-page height even for sparse filtered results; measurement effect depends only on a boolean, so replacing a full page with another can skip observing the new grid. | Reserve loading height separately from settled content and tie measurements to the actual rendered list identity when needed. |

### Low — optional polish and consistency

| ID | Affected files/module | Current behavior and problem | Recommended solution |
| --- | --- | --- | --- |
| L1 | `MASTER.md`, `FeaturedCarousel.jsx`, `StoreHeader.jsx`, `AuthLayout.jsx` | Document says six-second carousel/hover pause and no translucent storefront surfaces/gradients. Actual carousel uses four seconds, no hover pause, gradient backdrop; header is translucent. Later UI requirements and specification are out of sync. | Record intentional design overrides and reconcile MASTER.md with approved behavior; add hover pause if it remains required. |
| L2 | `README.md`, `components/ui/InputGroup.jsx`, `StoreIcon.jsx` | README omits dual search semantics; unused input primitives remain; icons are a custom registry rather than an installed Lucide integration. | Update setup/feature documentation, remove unused code only in a deliberate cleanup, and document existing icon strategy rather than assuming a dependency exists. |
| L3 | `Footer.jsx` | “Customer support” consists of account/cart/MangaDex attribution, not a support channel; privacy/terms are absent intentionally. | Keep real links only; separate source attribution and add support/legal destinations only when implemented. |

## 8. CRUD readiness assessment

| Area | Readiness | Reuse | Required work |
| --- | --- | --- | --- |
| Admin product management | Not ready | UI primitives, tokens, basic forms/layout patterns | Admin routes/layout, roles, server authorization, list/editor/detail workflows, errors and audit logging. |
| Add/edit/delete products | Not ready | Product presentation, price formatting | Database-backed repository, validation, stable IDs, SKU/edition modeling, mutation API, optimistic/concurrent update policy, deletion/archive rules and cache invalidation. |
| Images | Not ready | Aspect ratio, loading/failure UI | General image model and renderer, approved storage, upload validation/access controls, ordering/primary image and cleanup lifecycle. Current renderer only builds MangaDex cover URLs. |
| Database | Not ready | Metadata normalization as an import adapter | Schema, migrations, indexes, transactions, server-only credentials, product/query contracts and persistence implementation. |
| Inventory | Demo only | Integer quantities, centavo prices and UI bounds | Server validation, authoritative stock, concurrent update semantics, adjustment/audit records; later reservations and order transactions. |
| RBAC | Absent | Client guard can be extended for UX | Real users/roles plus endpoint authorization. Demo email containing “admin” is not a role. |
| Checkout/orders | Placeholder only | Cart UI/subtotal and account page shell | Order/line snapshots, pricing/shipping/tax rules, addresses, lifecycle, stock transaction, payment integration and verified/idempotent payment handling. |
| External metadata | Useful adapter | `toMangaMetadata`, URL/ID validation, read-only proxy/cache | Keep optional and separate from store inventory; imports must not overwrite approved edition facts. |

### Proposed direction — not current implementation

```text
src/
  app/                 router and provider composition
  layouts/             StoreLayout, AuthLayout, AdminLayout
  components/ui/       generic existing primitives
  features/
    auth/              identity/session, client access UX
    products/          product queries, details, domain adapters
    cart/              cart lifecycle and presentation
    admin/products/    authorized editor/list workflows
    orders/            future order/checkout UI
    manga/             optional external metadata adapter
  services/            shared transport and error contracts
server or api/
  auth/                trusted session/role checks
  products/            authorized CRUD, validation, inventory services
  media/               approved image upload/storage lifecycle
  integrations/        MangaDex adapter/proxy
database/              schema, migrations and seed data
```

The structure is a recommendation, not a requirement to create empty folders or install a state library. Maintain thin UI-to-service boundaries first; use existing React mechanisms where sufficient.

```mermaid
flowchart TD
  Admin[Admin product UI] --> API[Store product API]
  Store[Public product UI] --> Read[Store product read API]
  API --> Gate[Server session and role authorization]
  Gate --> Validation[Validate product and mutation]
  Validation --> Repo[Product and inventory services]
  Read --> Repo
  Repo --> DB[(Store database)]
  Repo --> Media[Approved product image storage]
  Import[Optional metadata import] --> Manga[MangaDex integration]
  Manga --> Mapping[Review and map metadata to store product]
  Mapping --> Repo
```

### Suggested core contracts

- Product: store ID, unique SKU, optional external series ID, title, authors/genres or associations, volume, language/edition/publisher/ISBN where applicable, price in centavos, currency, status, stock, approved images, timestamps/version.
- List query: query, genre, page/pageSize, stable sort; response includes items, filtered total and pagination metadata from the same predicate.
- Cart line: store product ID and quantity; display snapshots are non-authoritative. Missing/deleted/out-of-stock products must produce explicit recoverable states.
- User/session: trusted server identity with role/permission claims verified by server, not editable localStorage objects.
- Future order: immutable purchased product/price snapshots and order status; inventory/payment changes handled transactionally/idempotently as appropriate.
- Product deletion: explicitly choose archive vs hard delete and foreign-key/cart/order behavior before exposing Delete.

## 9. Prioritized pre-CRUD checklist

1. **P0 — Define authoritative product identity and schema:** separate series metadata from real SKUs/editions, eliminate synthetic sellable products in production, define images/status/deletion policy.
2. **P0 — Establish trusted authentication and RBAC:** real sessions, admin permissions and server-side authorization for every mutation; isolate demo credentials/storage.
3. **P0 — Define persistence and CRUD validation:** database/migrations, product API/repository contracts, SKU uniqueness, centavo/stock validation and conflict/error behavior.
4. **P1 — Correct product query semantics:** filtering/search before pagination, filtered totals, stable sort and URL-backed browsing state.
5. **P1 — Separate cart ownership and reconciliation:** account/guest policy, deleted-product handling and server-authoritative price/availability boundaries.
6. **P1 — Define approved image lifecycle and metadata import policy:** permissions, edition accuracy, uploads/storage and cleanup.
7. **P1 — Add regression coverage:** auth/authorization, product CRUD/query totals, cart constraints, login intents, deletion and cache invalidation.
8. **P2 — Repair navigation and action contracts:** About target, router-aware section links, honest Buy now behavior and reliable return navigation.
9. **P2 — Harden UI integration points:** accessible search modal, collection-change-safe carousel, shared layout and coherent loading/error states.
10. **P2 — Integrate admin UI incrementally:** reuse current components, add mutation feedback/invalidation, then plan checkout/orders separately. Do not treat checkout or wishlist as implemented dependencies of CRUD.
