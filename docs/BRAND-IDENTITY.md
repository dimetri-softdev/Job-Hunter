# JobHunter brand identity

Status: Implementation reference for the modernization branch

## Brand idea
JobHunter helps people move from uncertainty to a practical next career step. The brand should feel focused, capable, encouraging and trustworthy—not like a recruitment agency promising employment.

## Existing identity assets
- Primary wordmark: `/job-hunter-animal-logo-5-lynx.svg`
- Compact mark: `/job-hunter-lynx-mark.svg`
- Shared React component: `src/components/brand-logo.tsx`

Use the shared `BrandLogo` component instead of recreating logo markup or substituting emoji/text logos. Keep the full wordmark for wide headers and the compact lynx mark for narrow spaces.

## Visual system
- Core palette: deep ink surfaces, clean light surfaces, blue action/accent colour.
- Supporting accents: violet for guided learning, cyan for practical exercises, amber for caution, rose for destructive/error states, green for success.
- Use the shared CSS variables `--app-bg`, `--app-surface`, `--app-surface-raised`, `--app-border`, `--app-text` and `--app-muted` for structural surfaces and text.
- Keep semantic status colours semantic; do not replace warning, success or destructive states with the primary blue.
- Prefer clear hierarchy, restrained borders, readable body text and consistent rounded surfaces over decorative gradients.

## Voice
- Be practical, clear and respectful.
- Explain what a feature does and what the user still controls.
- Avoid guarantees about interviews, job offers, hiring outcomes or AI accuracy.
- Use South African spelling and currency conventions where relevant.

## Accessibility and responsive rules
- Maintain visible keyboard focus and accessible names for icon-only controls.
- Preserve sufficient contrast in both light and dark themes.
- Keep touch targets comfortably usable on mobile.
- Avoid relying on colour alone to communicate state.
- Respect reduced-motion preferences.

## Release checklist
- Verify both themes on public pages, authentication, dashboard, admin, assistant and interview practice.
- Check the primary and compact logo at desktop and mobile sizes.
- Confirm page titles, descriptions, Open Graph metadata and browser icons are consistent.
- Inspect forms, dialogs, tables, charts and navigation at narrow viewport widths.
