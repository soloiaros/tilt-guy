# Archie’s links & little things

A quiet, tactile personal links page with a mischievous typographic easter egg.

## Direction

The user’s revised direction is clean Apple-inspired UI with subtle modern skeuomorphism. The name sits at the top and fills its allocated width. Four minimized social boxes sit under it in a 2×2 grid, with the existing portrait below. On desktop the name occupies one line, on mobile two.

Preserve Inter 800, ink #111111, background #f5f5f5, and the original palette. Social buttons use near-white highlights, soft shadows, and 18px corners. Expanded content uses Inter 500 with darker secondary text. No heavy black outlines, solid offset shadows, extra badges, or extra sections.

## Interactions

- A social box springs into the entire header area; other header content dims and the portrait stays visible. The opened card is a profile: a colored icon tile, handle, counts, loose topic chips, and a wide neumorphic Follow control beside a circular close button. The tile tilts on hover, chips spring in askew, and the controls press inward.
- Close via the circular close button, Escape, or clicking outside. Focus moves into the panel, is contained, and returns to the selected box. Background controls become inert while open.
- Hover an individual letter on a desktop, or tap it on a touchscreen, to reveal a random colorful typographic variation. The letter’s original width stays reserved. The outgoing glyph lifts, blurs, and scales away while the new one springs in from above or below and settles with a small tilt. Hover trails restore after 800ms; tapped variations restore after 3.5 seconds. Keyboard activation remixes a random letter.
- Automatic remixes wait an irregular gap, usually a few seconds and sometimes longer, then change one letter or occasionally two that are not neighbors. Lifetimes vary. They pause while the tab is hidden, while a panel is open, after recent interaction, and when reduced motion is requested. Hovered letters are never overwritten.
- Six styles: script, doodled outline, italic serif, dimensional lettering, outlined sticker, and striped candy. Colors and rotation vary. Alternate fonts preload; native Inter treatments cover interaction before they are ready.
- Reduced-motion preferences remove travel and scale transitions and pause the Rive portrait.
- Existing pointer/device-tilt control stays. The iOS permission control only occupies its visible bounds, leaving social links usable.

## Content and assets

All four destinations are the user-supplied profiles. `src/socials.ts` contains URLs, public counts, and topic tags. Instagram shows a published reel play count. GitHub, X, and LinkedIn show profile totals. Edit those figures in that file when they change.

The portrait remains `public/tilting_guy.riv`. The flower interaction was removed at the user’s request. The tiny flower favicon echoes the flower already in the portrait.

Inter, Pacifico, Rubik Doodle Shadow, DM Serif Display, and Bungee Shade are served through Google Fonts. Social icons use Font Awesome brands through React Icons (Font Awesome icons: CC BY 4.0, https://fontawesome.com/license/free; React Icons: MIT). Layout and glyph motion use Motion (MIT, https://motion.dev).

## Acceptance

Check 390 × 844, 320px, desktop, short screens, keyboard focus, Escape, backdrop dismissal, correct URLs, and rapid open/close. Ensure no horizontal overflow, clipped panel copy, or name reflow on remix.

Evidence: `/Users/yaroslavsolovev/.codex/visualizations/2026/10/14/01a13975-2565-75b0-adf0-9839f3b28ae1/bio-links/revised/`. Earlier evidence describes the superseded direction. Final checks and review are appended below.

## Review and verification

One independent review of the revised soft-surface direction scored 8/10. The suggestion to dim the drawing was not applied because the user explicitly scoped dimming to content above the drawing. The later enlarged name and automatic remixes were checked directly in the browser. The “Check out my stuff.” line is gone. Opened cards use the profile layout: icon tile, handle, counts, tags, and a neumorphic Follow button.
