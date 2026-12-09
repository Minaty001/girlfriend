# Page Override — Main Chat Interface (`index.html`)

Overrides generic messenger-blue defaults in `MASTER.md` for Xiao Wei's intimate mobile-first chat UI:

- **Light Palette (Soft Rose Velvet)**: Canvas `#FDF8F9`, Elevated Card `#FFFFFF`, Accent `#E11D48`, Ink Primary `#24111B`, Ink Secondary `#593E4D`, Ink Muted `#694D5D`.
- **Dark Palette (Midnight Plum)**: Canvas `#090512`, Surface Panel `rgba(19, 10, 34, 0.92)`, Elevated Card `#1A0E2E`, Accent `#A855F7`, Gradient `#7C3AED -> #C026D3`, Ink Primary `#F5EFFA`, Ink Muted `#B8A7CE`.
- **Architecture**: Modular React 18 components (`ui/constants.jsx`, `ui/girlfriendClient.jsx`, `ui/components.jsx`, `ui/modals.jsx`, `script.jsx`) compiled by `scripts/build_ui.js` into offline `script.js`.
- **Accessibility & Mobile Ergonomics**:
  - `ModalDialog` wrapper (`role="dialog"`, `aria-modal="true"`, `Tab` trap, `Escape` close, focus restoration).
  - Outline SVG vector icon system across all buttons/tabs (`>= 44×44px` touch targets, `touch-action: manipulation`).
  - `16px` mobile inputs to avoid Android WebView / iOS auto-zoom, `100dvh` + `env(safe-area-inset-*)`, `prefers-reduced-motion: reduce`.
