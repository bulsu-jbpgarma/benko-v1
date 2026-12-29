# React + Vite

## Benko catalog preview

Run `npm install` then `npm run dev`. The storefront requests up to ten
safe or suggestive titles per page from MangaDex and debounces title search by
500 ms. Discover manga has up to three pages, loaded only when selected.
The New Arrivals shelf reuses titles from the first page.
Vite proxies catalog requests and 256/512 px cover thumbnails for local
development and `npm run preview`; a static build alone does not provide those
proxy routes. On Vercel, `api/mangadex/[...path].js` provides the same proxy
with a MangaDex-compatible `User-Agent`, and `vercel.json` routes app URLs to
`index.html` for client-side navigation.

`src/features/manga/products.js` holds the local demo inventory. Prices are
stored in Philippine centavos. MangaDex titles without a matching local SKU
can be added to the demo cart at a sample price. The previous fictional demo products are no
longer in the catalog or cart; matching One Piece and Frieren demo cart IDs
are retained, subject to local stock.

This integration is for a non-transactional preview. Before deploying it as
a shop, confirm permission with MangaDex under its [API acceptable use
policy](https://api.mangadex.org/docs/) and [terms of service](https://mangadex.org/compliance/terms/),
and obtain the appropriate rights to display cover images commercially.
The API provides series art and cover locale/volume metadata, but that does
not verify a physical edition, publisher, or ISBN. Match each SKU to the
actual copy and approved artwork before using an image as its product cover.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
