# Benko storefront

Benko sells physical manga volumes. The brand is bold, minimalist, modern, and
editorial, with the tagline "YOUR NEXT CHAPTER." The visual wordmark is `BENKO.`
in uppercase using the condensed display font: off-white for the wordmark and
brand red for the period, with the period attached directly to the name.

## Design system

| Role | Decision |
| --- | --- |
| Display | Barlow Condensed 700–800 for the wordmark, campaign headlines, and shelf headings |
| Body | Barlow 400–700 for navigation, search, product details, and prices |
| Ink / panel | `#100e0e` / `#191515` |
| Paper / muted | `#fff7f5` / `#beb1af` |
| Brand red / action red | `#ff4935` for emphasis / `#cc2619` for filled controls |
| Wordmark | `BENKO.` uppercase, off-white text, red period, no icon or decoration |
| Layout | Store header and search → featured promotion → genre filters and MangaDex catalog → local new arrivals → store footer |
| Surfaces | Solid fills, thin rules, small corner radii, and portrait artwork with a consistent aspect ratio |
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
