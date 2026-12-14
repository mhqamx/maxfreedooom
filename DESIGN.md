---
name: "云轩小站 — Cloud Quarry"
description: "Architectural cumulus-stone portfolio system carved open to deep sky voids and illuminated 3D product dioramas."
world: "dream-surreal-impossible-worlds-cloud-quarry"
colors:
  depth-cobalt: "#0d2e5e"
  sky-cut: "#185e9c"
  sky-abyss: "#0b244a"
  cerulean-beam: "#4da7e6"
  void-chamber: "#0c274f"
  void-chamber-surface: "#123363"
  void-ink: "#f4f7fb"
  void-muted: "#bdd2eb"
  void-line: "rgba(164, 206, 245, 0.28)"
  sodium-amber: "#f0b354"
  cumulus-stone: "#f3f6f9"
  quarry-white: "#ffffff"
  cumulus-mist: "#e8eef4"
  slate-body: "#233854"
  slate-muted: "#506680"
  saw-silver: "#c4d1df"
  thunder-slate: "#89a2be"
  header-veil: "rgba(243, 246, 249, 0.94)"
  thunder-ground: "#081221"
  thunder-surface: "#0e1c31"
  thunder-mist: "#12233c"
  thunder-ink: "#eef4fb"
  thunder-body: "#c5d5e8"
  thunder-muted: "#8aa3bf"
  thunder-sky: "#60b6f5"
  thunder-sky-bright: "#7bc7ff"
  thunder-line: "#233b5c"
  thunder-line-strong: "#4e7fb5"
  thunder-void-bg: "#050e1c"
  thunder-void-surface: "#0c1d36"
typography:
  display:
    fontFamily: '"Oswald", "QuarryCJK", "PingFang SC", "Noto Sans SC", sans-serif'
    fontSize: "clamp(40px, 4.2vw, 60px)"
    fontWeight: 900
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  headline:
    fontFamily: '"Oswald", "QuarryCJK", "PingFang SC", "Noto Sans SC", sans-serif'
    fontSize: "clamp(30px, 3.3vw, 44px)"
    fontWeight: 900
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: '"Oswald", "QuarryCJK", "PingFang SC", "Noto Sans SC", sans-serif'
    fontSize: "clamp(25px, 2.3vw, 33px)"
    fontWeight: 900
    lineHeight: 1.2
    letterSpacing: "0em"
  body:
    fontFamily: '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, sans-serif'
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace'
    fontSize: "12.5px"
    fontWeight: 600
    lineHeight: 1.3
    fontFeature: '"tnum" 1'
rounded:
  none: "0px"
  device-sm: "6px"
  device-md: "10px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "clamp(68px, 7.8vw, 108px)"
  container: "1360px"
components:
  button-primary:
    backgroundColor: "{colors.depth-cobalt}"
    textColor: "{colors.quarry-white}"
    rounded: "{rounded.none}"
    padding: "0 22px"
    height: "46px"
  button-primary-hover:
    backgroundColor: "{colors.sky-abyss}"
    textColor: "{colors.quarry-white}"
  button-secondary:
    backgroundColor: "{colors.quarry-white}"
    textColor: "{colors.depth-cobalt}"
    rounded: "{rounded.none}"
    padding: "0 22px"
    height: "46px"
  button-secondary-hover:
    backgroundColor: "{colors.cumulus-mist}"
    textColor: "{colors.depth-cobalt}"
  button-sm:
    backgroundColor: "{colors.quarry-white}"
    textColor: "{colors.depth-cobalt}"
    rounded: "{rounded.none}"
    padding: "0 14px"
    height: "36px"
  button-void:
    backgroundColor: "{colors.void-chamber-surface}"
    textColor: "{colors.void-ink}"
    rounded: "{rounded.none}"
    padding: "0 14px"
    height: "36px"
  button-void-hover:
    backgroundColor: "#1a457e"
    textColor: "{colors.quarry-white}"
  weather-toggle:
    backgroundColor: "{colors.cumulus-mist}"
    textColor: "{colors.depth-cobalt}"
    rounded: "{rounded.pill}"
    padding: "3px 6px"
    width: "62px"
    height: "32px"
  calibration-header:
    backgroundColor: "{colors.header-veil}"
    textColor: "{colors.depth-cobalt}"
    height: "64px"
  specimen-tag:
    backgroundColor: "{colors.quarry-white}"
    textColor: "{colors.depth-cobalt}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "7px 14px"
  specimen-slab:
    backgroundColor: "{colors.quarry-white}"
    textColor: "{colors.depth-cobalt}"
    rounded: "{rounded.none}"
    padding: "12px 12px 13px"
  work-plate:
    backgroundColor: "{colors.quarry-white}"
    textColor: "{colors.slate-body}"
    rounded: "{rounded.none}"
    padding: "clamp(20px, 2.5vw, 32px)"
  tool-chip:
    backgroundColor: "#133668"
    textColor: "{colors.void-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "6px 13px"
  optical-comparator:
    backgroundColor: "{colors.void-chamber-surface}"
    textColor: "{colors.void-muted}"
    rounded: "{rounded.none}"
    padding: "14px"
---

# Design System: 云轩小站 — Cloud Quarry

## Overview

**Creative North Star: "The Architectural Cloud Quarry"**

Cloud Quarry (`dream-surreal-impossible-worlds-cloud-quarry`, `seed:085bd049b4eeed2f`) replaces the generic dark-mode developer template and sterile resume sheet with a carved sunlit architectural environment. Luminous daylight cumulus-stone slabs (`#f3f6f9`) are saw-cut open to expose deep sapphire sky cavities (`#0c274f` / `#0b244a`) holding miniature illuminated 3D product dioramas. Surface chrome recedes into quiet drafting precision—hairline saw borders, 45° chamfered perimeters, `+` registration ticks, and 45° elbow callouts—so tangible shipped works and interactive craft command attention within three seconds.

The system balances two physical registers synced across the site via `localStorage` key `yoru-store-theme`. By default it opens in sunlit daylight Cumulus Stone textured with fine mineral grain (`stone-grain.png`), anchored by deep cobalt ink and cerulean sky cuts. Toggling the weather switch smoothly interpolates both DOM tokens and the live WebGL2 shader stage into a nocturnal Thunder-Quarry register (`#081221` storm slate, `#12233c` thunder mist, `#60b6f5` luminous sky cut, mineral grain disabled), preserving visual continuity with sub-routes such as `/street/`, `/studio/`, and `/noise/`.

All production runtime assets—including subsetted display fonts (`Noto Sans SC` 900, `Oswald`, `JetBrains Mono`) and Three.js r180—are strictly self-hosted with zero external CDN dependencies so mainland desktop and WeChat mobile browsers paint reliably. Interactive depth is governed by architectural restraint: flat DOM plates with zero decorative drop shadows, crisp `cubic-bezier(0.22, 1, 0.36, 1)` motion cuts, orthographic 3D projection that prevents viewport squash, immediate full-opacity scroll sections, and clean static/reduced-motion fallbacks.

**Key Characteristics:**
- Sunlit mineral cumulus-stone ground (`#f3f6f9`) carved open to recessed sapphire sky-void chambers (`#0c274f`), with full Thunder-Quarry dark-mode parity (`#081221`) via `yoru-store-theme`.
- Continuous full-perimeter 45° chamfers rendered via dual-layer `clip-path` polygons alongside mitered corner bevels, `+` registration ticks, and 45° elbow callout leaders.
- Flat-by-default DOM surfaces using tonal stepping and 1px saw-line borders instead of decorative card drop shadows, paired with real physical depth inside an orthographic WebGL2 3D excavation stage.
- Zero-CDN self-hosted typography pairing condensed architectural `Oswald` (Latin/numerals) with Black-weight `QuarryCJK` (`Noto Sans SC` 900 subset) and tabular `JetBrains Mono` strictly for measurements and indices.
- Warm sodium-amber (`#f0b354`) strictly withheld from outer stone chrome and concentrated inside illuminated 3D product dioramas.
- Immediate scroll visibility (no opacity-hiding scroll reveals), offscreen/hidden GPU pause, and full `prefers-reduced-motion` and `<noscript>` degradation.

## Colors

The palette is built around sunlit mineral cumulus stone and deep architectural cobalt, punctured by recessed sapphire sky chambers and a single nocturnal amber light reserved strictly for 3D dioramas.

### Primary
- **Depth Cobalt** (`depth-cobalt`, `--cq-ink`): Primary architectural ink for display headlines, solid primary CTA fills, brand mark, hovered borders, and drafting-board corner notches on daylight stone.
- **Sky Cut** (`sky-cut`, `--cq-sky`): Interactive structural accent for the 3px active navigation bar, 2px `:focus-visible` outlines, 45° callout leader lines, specimen index numerals, and inline links. (Note: the build stepped light-mode UI interactive sky ink from `#4da7e6` to `#185e9c` to guarantee crisp contrast against light cumulus stone, reserving `#4da7e6` for luminous highlights and the 3D sky cavity.)
- **Sky Abyss** (`sky-abyss`, `--cq-sky-deep`): Deepest cobalt-sapphire backing for primary button hover fills, media frame wells, and the comparator diamond knob border.

### Secondary
- **Cerulean Beam** (`cerulean-beam`, `--cq-sky-bright`): High-luminance sky highlight used for list headings on deep sky-void backgrounds, favicon facet fill, and the WebGL2 sky-pit uplight (`0x4da7e6`).
- **Void Chamber** (`void-chamber`, `--cq-void-bg`): Recessed deep sapphire chamber background (`#0c274f`) used for proof-driven dark bands such as the "Me & AI" optical comparator section.
- **Void Chamber Surface** (`void-chamber-surface`, `--cq-void-surface`): Stepped slate-sapphire surface inside recessed sky chambers for the comparator shell and void action buttons.
- **Void Ink** (`void-ink`, `--cq-void-ink`): High-contrast cool white typography and quote ink inside recessed sky-void chambers.
- **Void Muted** (`void-muted`, `--cq-void-muted`): Secondary descriptions, telemetry bars, and captions inside recessed sky-void chambers.
- **Void Line** (`void-line`, `--cq-void-line`): Translucent ice-blue hairline rule (`rgba(164, 206, 245, 0.28)`) separating chamber bands, spec rows, and optional archive doors.

### Tertiary
- **Sodium Amber** (`sodium-amber`, `--cq-amber`): Warm nocturnal light (`#f0b354`, rendered in WebGL2 as `0xf4b852` / `0xf0b254` / `0xf4ae44` / `0xffbe5c`) strictly reserved inside the illuminated 3D rainy-store diorama, its plinth rim accent, and the backup SSD indicator LED. Intentionally unused on outer DOM stone surfaces.

### Neutral
- **Cumulus Stone** (`cumulus-stone`, `--cq-ground`): Primary daylight canvas paired with subtle repeating mineral-stone grain (`stone-grain.png`), WebGL2 `dayBg`, and `<meta name="theme-color">`.
- **Quarry White** (`quarry-white`, `--cq-surface`): Clean top-planed slab and card face for specimen shelf blocks, asymmetric monograph plates, contact colophon, and secondary button interiors.
- **Cumulus Mist** (`cumulus-mist`, `--cq-mist`): Recessed cool stone band used for the About/Contact section ground, secondary button hover fills, weather switch track, dual-image specimen mats, and scrollbar tracks.
- **Slate Body** (`slate-body`, `--cq-ink-body`): Primary reading ink for positioning copy, project explanations, captions, and biography text.
- **Slate Muted** (`slate-muted`, `--cq-ink-muted`): Quiet supporting ink for inactive navigation, section lead descriptions, outcome notes, contact labels, and footer colophon.
- **Saw Silver** (`saw-silver`, `--cq-line`): Default 1px architectural perimeter stroke on slabs, monograph plates, specimen frames, section header rules, and header/footer hairlines.
- **Thunder Slate** (`thunder-slate`, `--cq-line-strong`): High-definition structural rule for the hero saw-line divider, corner bevel edges, `+` registration ticks, weather switch borders, contact plate framing, and scrollbar thumbs.
- **Header Veil** (`header-veil`, `--cq-header-bg`): Frosted translucent cumulus backing (`rgba(243, 246, 249, 0.94)`) for the sticky calibration header.

### Thunder-Quarry Nocturnal Register
When `html[data-theme="dark"]` is active (persisted under `yoru-store-theme`), semantic custom properties pivot cleanly to storm-slate tones while preserving luminance contrast:
- **Canvas & Surfaces:** `thunder-ground` (`#081221`, WebGL2 `nightBg`, header veil `rgba(8, 18, 33, 0.92)`), `thunder-surface` (`#0e1c31`), `thunder-mist` (`#12233c`), `thunder-void-bg` (`#050e1c`), `thunder-void-surface` (`#0c1d36`). Mineral grain (`--cq-grain`) switches to `none`.
- **Ink & Structural Lines:** `thunder-ink` (`#eef4fb`), `thunder-body` (`#c5d5e8`), `thunder-muted` (`#8aa3bf`), `thunder-line` (`#233b5c`), `thunder-line-strong` (`#4e7fb5`), and void line `rgba(114, 178, 235, 0.24)`.
- **Active Accents:** `thunder-sky` (`#60b6f5`) becomes both the active sky cut and solid primary CTA / active slab-action fill (paired with deep navy text `#071426` / `#061426`), shifting to `thunder-sky-bright` (`#7bc7ff`) on hover.

### Named Rules
**The Diorama-Only Warmth Rule.** Warm sodium-amber (`#f0b354`) belongs exclusively inside illuminated 3D product dioramas and plinth accents; never apply amber fills, borders, or badges to outer cumulus-stone DOM chrome.

**The Sky-Cut Contrast Rule.** Use `sky-cut` (`#185e9c`) for interactive accents, focus rings, leader lines, and active bars on light stone surfaces; reserve `cerulean-beam` (`#4da7e6`) and `thunder-sky` (`#60b6f5`) for dark sky-void chambers, WebGL2 lighting, and dark-mode controls.

**The Mineral Daylight Default Rule.** Default first-visit rendering to sunlit Cumulus Stone (`data-theme="light"`) unless `yoru-store-theme` explicitly restores `"dark"`, and disable repeating stone grain (`--cq-grain: none`) in the nocturnal Thunder-Quarry register.

## Typography

**Display Font:** `"Oswald"` (600–700, Latin/Latin-Ext) paired with `"QuarryCJK"` (self-hosted `Noto Sans SC` 900 headings subset), falling back to `"PingFang SC"`, `"Noto Sans SC"`, `sans-serif`.
**Body Font:** `"PingFang SC"`, `"Hiragino Sans GB"`, `"Noto Sans SC"`, `"Microsoft YaHei"`, `-apple-system`, `BlinkMacSystemFont`, `sans-serif`.
**Label/Mono Font:** `"JetBrains Mono"` (400–600, self-hosted Latin/Latin-Ext), falling back to `ui-monospace`, `SFMono-Regular`, `Menlo`, `monospace`.

**Character:** Monumental architectural carving meets technical calibration. Tight, Black-weight CJK headings stand like dressed stone blocks beside condensed uppercase Latin/numerals in `Oswald`, while crisp system CJK body text keeps mainland load instantaneous and tabular `JetBrains Mono` pins specimen numbers and measurements cleanly to the drafting grid.

### Hierarchy
- **Display** (`900`, `clamp(40px, 4.2vw, 60px)` desktop / `clamp(32px, 8.8vw, 42px)` mobile, `line-height: 1.15`, `letter-spacing: -0.02em`, `text-wrap: balance`): Hero opening headline (`h1`) anchored left of the 3D Cloud Quarry cavity.
- **Headline** (`900`, `clamp(30px, 3.3vw, 44px)`, `line-height: 1.15`, `letter-spacing: -0.02em`): Major section titles (`h2`) paired with a right-aligned lead sentence across a 1px divider.
- **Title** (`900`, `clamp(25px, 2.3vw, 33px)`, `line-height: 1.2`): Featured work monograph titles (`h3`). Secondary structural titles use the same display stack at `23px` (contact colophon), `clamp(20px, 1.9vw, 25px)` (pull quote, `line-height: 1.5`), `19px` desktop / `16px` mobile (`letter-spacing: 0.04em`, brand wordmark), `17px` (timeline titles), and `16px` (specimen shelf names and timeline marks).
- **Body** (`400`, `16px`, `line-height: 1.65` root / `1.72` work narrative): Core prose and explanations. Hero positioning lead scales fluidly (`clamp(16px, 1.25vw, 18px)`, `14.5px` mobile), biography sits at `17px` (`line-height: 1.8`, `max-width: 56ch`), section summaries stay capped at `max-width: 42ch` (`15px`), and secondary metadata/captions run `13px`–`14.5px`.
- **Label** (`600` or `400`, `12px`–`12.5px`, `font-variant-numeric: tabular-nums`): `JetBrains Mono` exclusively for the 3D elbow callout tag (`12.5px`), specimen shelf indices (`01`–`04`, `12px`), monograph spec footers (`12px`), comparator telemetry bar & live `CUT XX%` readout (`12px`), void tool chips (`12.5px`), gallery links (`12px`), and honest placeholder values (`12.5px`).

### Named Rules
**The Unicode-Range Pairing Rule.** Load self-hosted `Oswald` ahead of self-hosted `QuarryCJK` in `--font-display` using Latin `unicode-range` descriptors so Latin glyphs and numerals render condensed while CJK headings fall through cleanly to Black-weight `900` with zero external font CDNs.

**The Tabular Measurement Rule.** Reserve `JetBrains Mono` with `font-variant-numeric: tabular-nums` exclusively for specimen indices, coordinates, comparator percentages, and compact technical tags—never for narrative paragraphs or section prose.

## Layout

Cloud Quarry organizes the viewport around a full-bleed architectural drafting canvas centered inside `--wrap: min(1360px, calc(100% - 64px))` (`min(100% - 40px, 1080px)` at `<=1120px`; `calc(100% - 28px)` at `<=780px`), with `scroll-padding-top: 84px` clearing the sticky `64px` header.

- **First Viewport Composition (`100svh - 64px`):** Flex column split into two tightly coupled bands separated by a 1px calibrated saw-line divider (`.cq-saw-divider` with tick marks at `25%` and `50%`). Above the divider sits the full-bleed 3D WebGL2 excavation stage (`min-height: clamp(430px, 55svh, 550px)`) overlaid with a two-column hero grid (`minmax(0, 600px) 1fr`, `28px` gap) and a left-side cumulus ground veil (`0%`–`35%` solid, tapering to transparent by `56%`) that guarantees headline legibility without boxing the copy. Below the divider sits the 4-column above-the-fold specimen shelf (`repeat(4, minmax(0, 1fr))`, `16px` gap).
- **Asymmetric Monograph & Chamber Cadence:** Below the fold, sections breathe at `clamp(68px, 7.8vw, 108px)` vertical rhythm (`52px` on mobile) and deliberately break grid repetition across bands:
  - *Works Monograph:* Vertical stack (`28px` gap) alternating a lead centerpiece (`1.32fr / 0.88fr`), an asymmetric editorial pair (`1.08fr / 0.92fr`), and an inverted horizontal craft strip (`0.92fr / 1.08fr`).
  - *Recessed Sky-Void Chamber:* Two-column proof layout (`1.22fr / 0.78fr`, `clamp(28px, 3.6vw, 52px)` gap) pairing the interactive `16 / 10.6` Optical Saw Comparator left with quote, hairline-divided spec rows (`108px 1fr`), and chamfered tool chips right, followed by a full-width optional technical archive door (`margin-top: 40px`).
  - *Specimen Wall:* 12-column asymmetric gallery (`20px` gap) spanning `7 + 5` on row one and `6 + 6` on row two (`16 / 10` media frames).
  - *About & Contact:* Two-column colophon (`1.15fr / 0.85fr`, `clamp(28px, 4vw, 56px)` gap) pairing biography (`56ch`) and a `104px 1fr` hairline timeline against a notched contact plate.
- **Responsive Breakpoints:**
  - `<=1120px`: Hero copy column narrows to `500px`, specimen shelf shifts to `2×2`, monograph/AI/about grids collapse to single-column (`ratio-tall` converts from `350px` fixed height to `16 / 10`), and specimen wall spans normalize to `6 + 6`.
  - `<=780px`: Sticky header reflows into a two-row bar (brand + tools row 1, full-width 3-link nav row 2 above a hairline border). Hero switches to vertical flex: headline and CTAs render first (`order: 1`), the 3D WebGL2 canvas detaches into a dedicated centered `16 / 10.6` chamfered frame below (`order: 2`, `14px` outer / `13px` inner clip-path, desktop void HUD hidden), specimen shelf tightens (`10px` gap, stacked card footers), and gallery/spec/timeline rows collapse to single-column.
  - `<=380px`: Buttons scale down (`42px` height, `15px` inline padding; small header button `10px` padding, `12px` text) and `.cq-brand-en` hides so the mobile top bar never overflows horizontally.
- **Immediate Visibility Invariant:** Every section and plate renders at `opacity: 1` immediately upon paint; no scroll-triggered reveal fades hide content or cause layout shift.

## Elevation & Depth

DOM surfaces in Cloud Quarry are **flat by default (`box-shadow: none`)**. Depth is articulated through four disciplined mechanisms rather than blurred card drop shadows:

1. **Tonal Surface Stepping:** Stepped mineral values separate hierarchy cleanly (`cumulus-stone` `#f3f6f9` → `cumulus-mist` `#e8eef4` → `quarry-white` `#ffffff`), contrasted against recessed sapphire sky-void chambers (`#0c274f` → `#123363`).
2. **Hairline Saw Borders & Hover Lift:** Plates declare containment once with a `1px` `saw-silver` (`#c4d1df`) border. Interactive states escalate border contrast to `depth-cobalt` (`#0d2e5e`) and apply a crisp vertical lift (`-1px` on buttons, `-2px` on specimen slabs and callout tags) using `--ease-cut: cubic-bezier(0.22, 1, 0.36, 1)`.
3. **Mineral Grain & Frosted Header Plane:** Daylight surfaces carry a subtle repeating texture (`stone-grain.png`, removed in dark mode), while the sticky `64px` calibration header separates scrolling content with `backdrop-filter: blur(12px)` over `header-veil`.
4. **True 3D Physical Elevation (WebGL2 Stage):** Real cast shadows and vertical relief live exclusively inside the real-time Three.js r180 Cloud Quarry excavation—lit by a directional sun (`2.35` day → `0.95` night) with `PCFSoftShadowMap` (`1024×1024`), hemisphere sky bounce (`1.25` → `0.65`), and a cerulean cavity uplight (`0x4da7e6`) illuminating orthogonal stone benches, 118 sculpted cumulus puffs, and the floating wet-basalt diorama plinth.

### Shadow Vocabulary
- **Optical Saw-Line Contrast Shadow** (`box-shadow: 0 2px 8px rgba(0, 0, 0, 0.48)`): The sole CSS `box-shadow` in the system, applied strictly to the `2px` white comparator saw-line (`.cq-saw-line`) so it remains legible over both dark nocturnal captures and bright daylight highlights.
- **3D Directional Quarry Shadow** (`THREE.PCFSoftShadowMap`, `1024×1024`, `bias: -0.0004`, `normalBias: 0.03`): Cast by stepped architectural quarry benches, volumetric cumulus clusters, and 3D miniature diorama geometry inside the WebGL2 stage.

### Named Rules
**The Flat-Stone Elevation Rule.** Declare DOM surface elevation once through border contrast and tonal stepping; never stack `box-shadow` and `border` on plates, slabs, or buttons.

**The Orthographic Depth Rule.** Render real-time 3D architectural excavations with an isometric `OrthographicCamera`, `ACESFilmicToneMapping` (`1.05` exposure), `SRGBColorSpace` output, and `#include <tonemapping_fragment>` / `#include <colorspace_fragment>` in every custom GLSL fragment shader, pausing GPU loops offscreen and degrading cleanly under `prefers-reduced-motion` or missing WebGL2.

## Shapes

The Cloud Quarry form language is cut stone and drafting plate: sharp `0px` structural corners shaved at crisp 45° angles, accompanied by technical registration marks and square-cap architectural iconography.

- **Dual-Layer Continuous Chamfers:** Interactive chamfered elements avoid broken borders on diagonal edges by pairing an outer stroke-colored `clip-path: polygon(...)` container with a `::before` pseudo-element inset by `1px`–`1.5px` carrying an identically chamfered inner polygon:
  - *Diagonal Two-Corner Chamfers (top-right + bottom-left):* Standard buttons (`9px` cut, `1.5px` stroke), small buttons (`7px` cut), and the 3D callout specimen tag (`8px` cut, `1.25px` stroke).
  - *Single Top-Right Chamfers:* Specimen slab launch buttons (`6px` cut, `1px` stroke) and void chamber tool chips (`6px` cut, `1px` stroke).
  - *Viewport Cutouts (top-left + bottom-right):* Mobile 3D quarry stage (`14px` outer / `13px` inner, `1.5px` frame) and desktop static fallback void (`28px` cut).
- **Mitered Plate Corner Bevels & Drafting Notches:** Rectangular 1px bordered plates echo the quarry cut with diagonal `linear-gradient` corner notches matched to the surrounding ground: `14px` top-right bevel on specimen slabs, `20px` bottom-right bevel on work plates, `16px` top-right bevel on the contact plate, and `14px`/`16px` triangular cobalt/ground notches anchoring the hero bottom and void-chamber top edges.
- **Technical Annotations:** `10px` and `14px` `+` SVG registration ticks (`1.25px` stroke), the `58×44` 45° elbow callout leader (`polyline 4,40 34,10 58,10` + `2.6px` anchor dot), and a `40×40px` square comparator handle rotated `45deg` into a diamond with a counter-rotated drag glyph.
- **Architectural SVG Icon System:** All UI icons come from an inline `<svg><defs><symbol>` sprite sheet (`16×16px`, `1.75px` stroke, `stroke-linecap: square`, `stroke-linejoin: miter`, `fill: none`) plus the `28×28px` isometric quarry-cube brand mark.
- **Deliberate Non-Zero Radius Exceptions:** Only two elements carry rounded corners: the tactile pill weather switch (`border-radius: 999px` track, `50%` circular thumb) and embedded phone screenshots (`6px` in shelf slabs, `10px` in monograph frames) reflecting physical mobile hardware bezels.

### Named Rules
**The Continuous Perimeter Chamfer Rule.** Whenever a bordered control or chip receives a 45° `clip-path` chamfer, construct it with a dual-layer outer stroke polygon and inset `::before` fill polygon so the diagonal bevel stays sealed rather than clipped open.

## Components

Every component is crisp, saw-cut, and physically grounded—never inflated with glass gradients or ambient glow.

### Buttons
Tactile, architectural chamfered triggers with decisive `0.2s` `--ease-cut` response.
- **Shape:** Sharp `0px` base with dual-layer 45° diagonal chamfers (top-right and bottom-left): `9px` cut on default (`46px` min-height, `0 22px` padding, `15px` SemiBold), `7px` cut on compact (`36px` min-height, `0 14px` padding, `13px` SemiBold). Below `380px`, default buttons compress to `42px` height and `0 15px` padding.
- **Primary:** Solid `depth-cobalt` (`#0d2e5e`) fill and stroke with `quarry-white` (`#ffffff`) text; in dark Thunder-Quarry mode, inverts to `thunder-sky` (`#60b6f5`) fill with deep navy `#071426` ink.
- **Secondary (Default):** `quarry-white` interior framed by a continuous `1.5px` `depth-cobalt` stroke and cobalt ink.
- **Void Variant:** Compact `7px` chamfer for recessed dark sky chambers (`void-chamber-surface` fill, `#3468a6` stroke, `void-ink` text; shifts to `#1a457e` fill and `#4d88cf` stroke on hover).
- **Slab Launch Trigger:** Micro `6px` single top-right chamfer (`4px 11px` padding, `12px` SemiBold, `1px` `thunder-slate` stroke), filling solid `depth-cobalt` (or `thunder-sky` in dark mode) when its parent specimen slab is hovered or active.
- **Hover / Focus:** Translates `translateY(-1px)`; primary shifts to `sky-abyss` (`#0b244a`), secondary fills with `cumulus-mist` (`#e8eef4`). Keyboard `:focus-visible` shows a `2px solid var(--cq-sky)` outline offset `3px`.

### Chips & Callout Tags
Precision technical tags in tabular `JetBrains Mono`.
- **Elbow Callout Specimen Tag:** `8px` dual-layer diagonal chamfer (`7px 14px` padding, `12.5px` SemiBold mono, `1.25px` `thunder-slate` stroke over `quarry-white`), tethered via a `58×44` 45° elbow leader SVG to the active 3D diorama. Updates live text and `href` on slab hover/focus; lifts `-2px` and darkens stroke to `depth-cobalt` on hover.
- **Void Chamber Tool Chip:** `6px` single top-right dual-layer chamfer (`6px 13px` padding, `12.5px` mono, `#133668` interior framed by `1px` `#3468a6` perimeter, `void-ink` text) used in wrapping strips (`8px` gap) to list daily tools without decorative icons.

### Cards / Containers
Flat, grain-textured architectural plates separated by 1px saw borders and corner bevels.
- **Specimen Shelf Slab (Above the Fold):** `12px 12px 13px` padding (`8px 8px 10px` mobile), `quarry-white` surface with daylight mineral grain, `1px solid` `saw-silver`, `14px` top-right corner bevel, and `10px` `+` tick. Houses a `16 / 9.2` media well (zooming `scale(1.03)` over `0.45s` on hover; `.is-contain` uses a `155deg` cobalt gradient mat for vertical phone screens), mono index `01`–`04`, display title (`16px`), and launch trigger. Hover or `.is-active` shifts border to `depth-cobalt`, tints the `+` tick `sky-cut`, lifts `-2px`, and swaps the live 3D quarry diorama.
- **Asymmetric Work Monograph Plate:** `clamp(20px, 2.5vw, 32px)` padding, `quarry-white` + grain, `1px solid` `saw-silver`, and a `20px` bottom-right corner bevel. Pairs a `1px`-framed media well (`16 / 10` wide or `350px` tall; `.is-phone-stage` radial cobalt backdrop for vertical phone UI) with Title (`h3`), narrative, hairline-divided outcome note, mono spec footer, and bottom-pinned CTA row.
- **Curated Specimen Figure:** Clean `1px` bordered figure (`quarry-white`) holding a `16 / 10` cover photograph (or `1fr 1fr` dual-screenshot mat on `cumulus-mist` with `16px` padding) above a hairline-divided `14px 18px` caption bar with right-aligned mono route link.
- **Contact Colophon Plate & Technical Archive Door:** Contact plate uses `thunder-slate` (`1px`) border with a `16px` top-right notch over `cumulus-mist`, hairline key/value rows (`14px 0`), mono placeholder slots, and compact site route links. Inside the sky-void chamber, the optional technical archive door sits in a `20px 24px` container (`rgba(6, 18, 38, 0.45)`, `1px` `void-line`).

### Controls & Inputs
Minimal, accessible physical controls without redundant form chrome.
- **Day / Night Weather Switch:** `62×32px` `role="switch"` pill (`999px` radius, `3px 6px` padding, `1px` `thunder-slate` border, `cumulus-mist` track) with a `24×24px` circular sliding thumb (`0.28s` `--ease-cut`, translates `30px` in dark mode and turns `thunder-sky`) framing `14px` sun and moon SVG glyphs. Persists `yoru-store-theme`, updates `<meta name="theme-color">`, syncs cross-tab `storage` events, and dispatches `yoru:themechange`.
- **Comparator Range Input:** Full-bleed invisible `<input type="range" min="8" max="92" value="48">` (`z-index: 5`, `opacity: 0`, `cursor: ew-resize`) layered over the Optical Saw Comparator so keyboard users and screen readers operate the exact same cut position as pointer drag.

### Navigation
Sticky calibration instrument bar spanning full viewport width.
- **Structure:** `64px` sticky header (`z-index: 40`, `header-veil` + `blur(12px)`, `1px` bottom border) using a `1fr auto 1fr` grid: left isometric cube mark (`28×28px`) + bilingual wordmark (`云轩 · YUNXUAN`), center 3-link nav (`32px` gap, `15px` Medium), right weather switch + compact `GitHub ↗` chamfered button (`14px` gap).
- **States:** Active link turns `depth-cobalt` SemiBold and displays a flush `3px` `sky-cut` bottom bar updated automatically via `IntersectionObserver` (`rootMargin: '-28% 0px -56% 0px'`).
- **Accessibility & Mobile:** Includes a top-left `.skip-link` (`translateY(-160%)` → `0` on focus). At `<=780px`, header wraps cleanly into two rows with a hairline rule above the left-aligned navigation links (`24px` gap).

### Signature Component: WebGL2 Cloud Quarry Stage
Real-time self-hosted Three.js r180 excavation powering the hero right field (desktop) and chamfered `16 / 10.6` viewport (mobile `<=780px`).
- **Camera & Framing:** Isometric `OrthographicCamera` at `(14.5, 13.8, 14.5)` looking at `(0, 0.25, 0)` with responsive frustum height (`8.4` desktop, `7.4` mobile) and capped DPR (`<=1.75` desktop, `<=1.5` mobile). Desktop shifts the quarry right along screen +X (`min(3.5, frustumW * 0.175)` mapped to `(+0.707, 0, -0.707)`); mobile centers it with zero horizontal distortion.
- **Scene & Shaders:** Combines stepped orthogonal cumulus-stone benches, a `BackSide` sky cavity driven by custom `SKY_PIT_VERT/FRAG` GLSL (vertical day/night depth gradient, directional wall shading, horizontal quarry strata, floor accent bounce, upper cut shimmer), 118 procedural sculpted icosahedron cumulus clouds in one `THREE.InstancedMesh`, 86 falling `THREE.LineSegments` rain streaks, and a floating wet-basalt plinth switching live among four 3D dioramas (`Night Store`, `videoPick` with custom `SCREEN_GLSL` phone UI, `Noise Paradise` with 840-particle additive `NOISE_PARTICLE` GLSL, and `LocalPhotoBackup` brushed SSD + dock).
- **Interaction & Lifecycle:** Specimen hover/focus switches dioramas with cubic ease-out plinth lift (`liftAnim`) and smooth `uAccent` / plinth-trim color interpolation; pointer movement applies damped inspection parallax (`dt * 4.2`). GPU rendering pauses automatically when scrolled out of view (`IntersectionObserver` threshold `0.02`) or when `document.hidden` is true, and degrades to `.cq-stage-fallback` when WebGL2 is unavailable, JS is disabled, or `prefers-reduced-motion: reduce` is enabled.

### Signature Component: Optical Saw-Line Comparator
Interactive proof instrument mounted inside the deep sky-void chamber (`#ai-craft`).
- **Anatomy:** `14px` padded `void-chamber-surface` shell bordered by `void-line`, topped by a `12px` tabular mono bar (`OPTICAL SAW COMPARATOR · 拖动切线对比` + live `CUT 48%` readout), housing a `16 / 10.6` stage (`#061327`) with upper-left/upper-right translucent dark tags (`rgba(7, 20, 42, 0.84)`).
- **Mechanics:** Clips the before-image layer via `clip-path: inset(0 calc(100% - var(--cut-pos, 50%)) 0 0)` synchronized to a `2px` `#ffffff` saw-line and `40×40px` 45° diamond handle (`2px` `sky-abyss` border), driven seamlessly by both pointer capture dragging (`touch-action: pan-y`) and keyboard range input (`8%`–`92%`).

## Do's and Don'ts

Concrete visual and rendering guardrails extracted from the shipped Cloud Quarry system.

### Do:
- **Do** construct every bordered chamfered control or chip using dual-layer `clip-path: polygon(...)` geometry (outer stroke layer + inset `::before` fill layer) so 45° bevels remain closed and crisp.
- **Do** express DOM surface hierarchy through flat tonal stepping (`#f3f6f9` → `#e8eef4` → `#ffffff` or `#0c274f` → `#123363`) and `1px` saw borders, escalating border contrast and `-1px`/`-2px` `--ease-cut` lift on hover.
- **Do** self-host all display/mono font subsets (`Oswald`, `QuarryCJK`, `JetBrains Mono`) and Three.js r180 locally with zero external CDN requests, keeping CJK body copy on the native system sans stack.
- **Do** keep `JetBrains Mono` (`tabular-nums`) strictly for specimen indices, coordinates, cut percentages, and technical micro-tags, and keep all icons on the unified `16×16px` `1.75px` square-cap mitered inline SVG sprite.
- **Do** end every custom Three.js GLSL fragment shader with `#include <tonemapping_fragment>` and `#include <colorspace_fragment>`, pause render loops when offscreen or tab-hidden, and provide a crisp static fallback for `prefers-reduced-motion` and non-WebGL2 environments.
- **Do** preserve `localStorage` key `yoru-store-theme` synchronization across both CSS custom properties (`data-theme="light" | "dark"`) and live 3D shader atmosphere uniforms (`uNight`, ground/cloud/bench colors, and light intensities).

### Don't:
- **Don't** apply warm sodium-amber (`#f0b354`) to outer cumulus-stone DOM chrome, buttons, or borders; keep warm lighting strictly inside illuminated 3D product dioramas.
- **Don't** add decorative `box-shadow` elevation to DOM plates, slabs, or buttons; limit CSS `box-shadow` strictly to high-contrast functional separation such as the optical comparator's 2px saw-line (`0 2px 8px rgba(0, 0, 0, 0.48)`).
- **Don't** round architectural plates, buttons, or chips; keep structural corners at `0px` with 45° chamfers, reserving `border-radius` strictly for the tactile pill weather switch (`999px`) and embedded phone UI screenshots (`6px`–`10px`).
- **Don't** add eyebrow or kicker labels above headings, glyph/emoji icons in place of the architectural SVG stroke sprite, or scroll-triggered opacity-hiding animations that delay section visibility.
- **Don't** leave repeating daylight mineral grain (`stone-grain.png`) enabled in the nocturnal Thunder-Quarry theme, or use perspective cameras that squash isometric architectural geometry across mobile viewports.
