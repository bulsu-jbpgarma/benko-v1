# UI/UX Pro Max — Benko design guide

Based on NextLevelBuilder's [UI/UX Pro Max skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) ([full skill instructions](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md), MIT). This is a project reference.

## Benko visual language

Benko is a dark, editorial physical-manga storefront. It should feel bold and
collectible rather than like a generic SaaS dashboard.

### Fonts

- **Body and UI:** `Barlow`, weights 400, 600, and 700.
- **Display and wordmark:** `Barlow Condensed`, weights 700 and 800.
- Use display type for `BENKO.`, hero headlines, section headings, and prices.
  Use Barlow for navigation, labels, descriptions, and form controls.

### Color tokens

| Token | Hex | Use |
| --- | --- | --- |
| Background | `#100e0e` | Main page and hero base |
| Surface | `#191515` | Cards, headers, and panels |
| Field | `#222020` | Inputs and image frames |
| Border | `#413636` | Rules and card boundaries |
| Field border | `#726565` | Form and control boundaries |
| Foreground | `#fff7f5` | Primary text and wordmark |
| Muted | `#beb1af` | Supporting text |
| Accent | `#ff4935` | Headings and active indicators |
| Link | `#ff796a` | Links |
| Action | `#cc2619` | Primary actions |
| Action hover | `#ab1e14` | Action hover state |

Prefer semantic CSS variables over new hardcoded colors. Avoid gradients,
translucent glass surfaces, neon effects, and excessive glow.

### Layout and components

- Use a centered `max-w-7xl` frame with `px-4` and `sm:px-8` gutters.
- Use clear editorial sections, thin rules, and consistent spacing.
- Product cards use a consistent portrait `2:3` cover area, equal-height
  content, reserved title space, and bottom-aligned actions.
- Product details use a responsive two-column layout that stacks on mobile.
- Keep long text readable with `max-w-prose` or approximately 65–75 characters
  per line.
- Keep interactive targets at least 44px where practical.
- Use small radii, solid surfaces, thin borders, and strong type hierarchy.
- Covers are lazy-loaded and use restrained cover-derived backdrops where
  already present. Do not crop the primary cover artwork.
- Use existing SVG/icon components; never use emoji as UI icons.

### Interaction and accessibility

- Keep focus indicators visible and give icon-only controls accessible names.
- Respect `prefers-reduced-motion` and preserve predictable browser back
  behavior.
- Use skeletons for reserved image/content space and explicit empty/error
  states.
- Use inline form errors and toast feedback for completed actions such as cart
  changes or authentication.
- Target at least 4.5:1 contrast for normal text.

## When to use it

Use the skill to plan new pages, choose visual styles, improve interactions, or review accessibility and responsive behavior. Benko uses React, Vite, and plain CSS; use React guidance and reuse the existing CSS conventions.

## Workflow

1. Identify what the reader is trying to do and where they’ll do it: for example, browse a catalog on a phone or read a chapter on a desktop.
2. For a new page or a redesign, use `--design-system` to get a layout pattern, palette, typography, and interaction guidance. For an isolated issue, use a focused `--domain` query instead, followed by `--stack react` if you need implementation guidance.
3. Review the recommendations against the actual page. If a search is empty or off-topic, retry once with narrower terms or an explicit domain. Keep existing design decisions unless there’s a reason to change them.
4. If you save a design system, keep shared decisions in `design-system/benko/MASTER.md` and record only page-specific differences in `design-system/benko/pages/`.

Once the skill is installed, run these examples from its directory with Python 3:

```powershell
python scripts/search.py "manga catalog reader" --design-system -p "Benko"
python scripts/search.py "keyboard focus not obscured" --domain ux
python scripts/search.py "image list rendering" --stack react
```

## Review checklist

- **Accessibility:** Aim for at least 4.5:1 contrast for normal text. Keep keyboard focus visible, give icon-only controls accessible names, and provide meaningful alt text when an image communicates information.
- **Touch and layout:** Aim for 44 × 44 px touch targets with room between controls. Check narrow screens, zoom, and long manga titles for clipping or unintended horizontal scrolling. Keep actions usable without hover.
- **Images and performance:** Reserve space for covers and chapter images before they load. Lazy-load offscreen images while prioritizing the content readers see first.
- **Visual consistency:** Use semantic CSS variables for recurring colors, type, and spacing. Use a consistent SVG icon set.
- **Interaction:** Make loading, empty, and error states clear. Keep keyboard navigation and back behavior predictable, and respect `prefers-reduced-motion`.
