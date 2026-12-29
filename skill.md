# UI/UX Pro Max — Mangaquilla design guide

Based on NextLevelBuilder’s [UI/UX Pro Max skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) ([full skill instructions](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/main/.claude/skills/ui-ux-pro-max/SKILL.md), MIT). This is a project reference.

## When to use it

Use the skill to plan new pages, choose visual styles, improve interactions, or review accessibility and responsive behavior. Mangaquilla uses React, Vite, and plain CSS; use React guidance and reuse the existing CSS conventions.

## Workflow

1. Identify what the reader is trying to do and where they’ll do it: for example, browse a catalog on a phone or read a chapter on a desktop.
2. For a new page or a redesign, use `--design-system` to get a layout pattern, palette, typography, and interaction guidance. For an isolated issue, use a focused `--domain` query instead, followed by `--stack react` if you need implementation guidance.
3. Review the recommendations against the actual page. If a search is empty or off-topic, retry once with narrower terms or an explicit domain. Keep existing design decisions unless there’s a reason to change them.
4. If you save a design system, keep shared decisions in `design-system/mangaquilla/MASTER.md` and record only page-specific differences in `design-system/mangaquilla/pages/`.

Once the skill is installed, run these examples from its directory with Python 3:

```powershell
python scripts/search.py "manga catalog reader" --design-system -p "Mangaquilla"
python scripts/search.py "keyboard focus not obscured" --domain ux
python scripts/search.py "image list rendering" --stack react
```

## Review checklist

- **Accessibility:** Aim for at least 4.5:1 contrast for normal text. Keep keyboard focus visible, give icon-only controls accessible names, and provide meaningful alt text when an image communicates information.
- **Touch and layout:** Aim for 44 × 44 px touch targets with room between controls. Check narrow screens, zoom, and long manga titles for clipping or unintended horizontal scrolling. Keep actions usable without hover.
- **Images and performance:** Reserve space for covers and chapter images before they load. Lazy-load offscreen images while prioritizing the content readers see first.
- **Visual consistency:** Use semantic CSS variables for recurring colors, type, and spacing. Use a consistent SVG icon set.
- **Interaction:** Make loading, empty, and error states clear. Keep keyboard navigation and back behavior predictable, and respect `prefers-reduced-motion`.
