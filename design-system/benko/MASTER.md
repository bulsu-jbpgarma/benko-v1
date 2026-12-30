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
| Layout | Store header and search → featured promotion → genre filters and MangaDex catalog → local new arrivals → store footer |
| Surfaces | Solid fills, thin rules, small corner radii, and portrait artwork with a consistent aspect ratio |
| Genre filters | Pill-shaped (`rounded-full`); active filters use action red with off-white text, inactive filters use neutral field surfaces and muted text |
| Pagination | Circular 44px-minimum page buttons and pill-shaped previous/next controls; active page uses brand red with ink text for contrast; preserve centered positioning |
| Product cards | Use `#1A1A1A` surfaces, `#303030` borders, large uncropped covers, `#D84040` prices, off-white medium-weight titles, muted title-case genre labels, and deep-red Buy now actions. Keep the borderless cart control and top-right heart control with 44px minimum hit areas |
| Authentication | Use a full-height 60/40 split-screen: cinematic black branding panel on the left and a centered, borderless shadcn-style form on the right. Show BENKO. once on desktop and once above the form on mobile. Keep compact labels, rounded-lg fields/buttons, deep-red primary actions, outline Google action, muted descriptions, and visible accent focus/error states. |
| Interaction | Featured carousel rotates every six seconds, pauses on hover or keyboard focus, and respects reduced motion. Use visible keyboard focus, labeled controls, search results feedback, and a native modal cart. |

Derived from the local UI/UX Pro Max `ui-reasoning.csv` E-commerce showcase
pattern, `typography.csv` pairing 49, and `ux-guidelines.csv` entries on
contrast, keyboard focus, feedback, and empty states. The reference's brand
palette and the storefront brief take precedence over generic palette and
motion suggestions. No gradients or translucent surfaces on the storefront.

Catalog cards reserve a 2:3 cover area through loading and missing-image
states. MangaDex artwork represents the series; an edition-specific product
cover needs separate verification. Entries without a local SKU use a sample
price in the demo cart.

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

Search modals and cart drawers should enter and exit with opacity plus a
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
fields, dialogs, drawers, pill genre filters, circular pagination, and folded
red price ribbon. Manga covers remain prominent and use `object-contain`.

## Admin workspace

The admin uses a compact shadcn-style dashboard shell: a collapsible
approximately 240px sidebar, solid dark surfaces, subtle borders, and
responsive 12-column content panels. Use Barlow Condensed for dashboard
headings and Barlow for labels and controls. Inventory numbers stay neutral
off-white; green, amber, and red are reserved for meaningful stock chart
segments and status indicators. Do not invent sales, revenue, customer, order,
or trend metrics when Firestore does not provide them. Unimplemented sidebar
modules remain visibly unavailable rather than appearing interactive.
Statistics use consistent neutral off-white numbers and charcoal cards; status
colors appear only in charts and meaningful inventory indicators. Use deep red
for active navigation and primary actions, with no decorative card icons.

## Accessibility and consistency

Maintain visible keyboard focus, readable contrast, labeled controls, and
44px-minimum interactive targets. Never hardcode a replacement neutral in a
component when a semantic token exists. Avoid excessive red surfaces,
gradients, glassmorphism, and decorative shadows. This document is the single
source of truth for future UI work.
