---
name: "云轩小站 — Nightlamp Corner Diorama"
description: "Rain-soaked Wuhan architectural miniature portfolio system uniting dark slate nightlamp surfaces, warm tungsten window glows, and post-rain daylight paper."
colors:
  night-slate: "#0b131d"
  stage-slate: "#121d2a"
  card-slate: "#131e2a"
  raised-slate: "#192737"
  inset-slate: "#0e1722"
  mac-window: "#101923"
  mac-titlebar: "#172331"
  scrollbar-slate: "#2b3e52"
  parchment-ink: "#f4ead8"
  mist-body: "#d0dce6"
  slate-muted: "#97aec0"
  tungsten-amber: "#ebc481"
  tungsten-bright: "#f3d297"
  espresso-ink: "#19130a"
  rain-celadon: "#9cd9ce"
  parchment-line: "rgba(214, 198, 172, 0.16)"
  amber-line: "rgba(235, 196, 129, 0.44)"
  daylight-mist: "#e9eff2"
  daylight-stage: "#dfe8ec"
  daylight-paper: "#f6f9fa"
  daylight-white: "#ffffff"
  daylight-ink: "#172a36"
  daylight-body: "#2b4251"
  daylight-muted: "#4b6575"
  pine-teal: "#1e5650"
  pine-deep: "#174540"
  wood-bronze: "#8c6229"
typography:
  display:
    fontFamily: '"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", Georgia, serif'
    fontSize: "clamp(2.4rem, 4.6vw, 3.9rem)"
    fontWeight: 700
    lineHeight: 1.14
    letterSpacing: "-0.02em"
  headline:
    fontFamily: '"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", Georgia, serif'
    fontSize: "clamp(1.65rem, 2.5vw, 2.15rem)"
    fontWeight: 700
    lineHeight: 1.22
    letterSpacing: "-0.02em"
  title:
    fontFamily: '"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", Georgia, serif'
    fontSize: "1.28rem"
    fontWeight: 700
    lineHeight: 1.28
    letterSpacing: "-0.01em"
  body:
    fontFamily: '"PingFang SC", "Hiragino Sans GB", -apple-system, BlinkMacSystemFont, "Microsoft YaHei", sans-serif'
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.62
  label:
    fontFamily: '"JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, monospace'
    fontSize: "0.78rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "0.03em"
    fontFeature: '"tnum" 1'
rounded:
  xs: "5px"
  sm: "8px"
  md: "10px"
  plaque: "12px"
  card: "14px"
  stage: "16px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "22px"
  xl: "32px"
  section: "clamp(40px, 4.8vw, 60px)"
  container: "1200px"
components:
  button-primary:
    backgroundColor: "{colors.tungsten-amber}"
    textColor: "{colors.espresso-ink}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.tungsten-bright}"
    textColor: "{colors.espresso-ink}"
  button-secondary:
    backgroundColor: "{colors.card-slate}"
    textColor: "{colors.parchment-ink}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.raised-slate}"
    textColor: "{colors.parchment-ink}"
  theme-switch:
    backgroundColor: "{colors.card-slate}"
    textColor: "{colors.parchment-ink}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "44px"
  floor-plaque:
    backgroundColor: "{colors.card-slate}"
    textColor: "{colors.parchment-ink}"
    rounded: "12px"
    padding: "10px 12px"
    height: "58px"
  work-card:
    backgroundColor: "{colors.card-slate}"
    textColor: "{colors.mist-body}"
    rounded: "{rounded.card}"
    padding: "20px 22px"
---

# Design System: 云轩小站 — Nightlamp Corner Diorama

## Overview

**Creative North Star: "The Nightlamp Corner Diorama (雨夜微缩街角)"**

云轩小站 treats the entire portfolio as one handcrafted three-story red-brick miniature corner building standing on rain-slicked Wuhan pavement. Visitors arrive at a calm, instant-loading cover stage (`/`), step into the interactive 3D rainy street (`/street/`), or push straight through a glowing window plaque into a floor (`1F` videoPick `/site/`, `2F` Workbench & AI Engineering Archive `/studio/` & `/ai/`, `3F` Noise Paradise `/noise/`).

The visual grammar rejects both generic dark-mode SaaS bento templates and cold industrial wireframe shells. Every surface draws its warmth from physical architectural model-making: deep rain-night slate grounds, warm tungsten lamp light spilling through dark window mullions, subtle card-board hairlines, and Songti serif headlines paired with crisp native UI prose. Flipping the shared `yoru-store-theme` switch shifts the entire building into a clear post-rain daylight palette without losing spatial continuity.

**Key Characteristics:**
- **Nocturnal-first spatial continuity:** Default `dark` mode anchors every route in wet night-slate and warm tungsten amber, synchronizing seamlessly across `/`, `/street/`, `/site/`, `/studio/`, `/noise/`, and `/ai/`.
- **Two-screen editorial restraint:** The homepage completes its entire narrative inside ~2 desktop viewports (`~2010px` at `1440×900`), showing each of the four shipped works once at high visual fidelity.
- **Zero-WebGL instant cover with quiet warmup:** First paint requires zero WebGL or heavy font downloads; minified self-hosted Three.js (`720 KB`) warms up only during idle time or pointer intent on non-metered networks.

## Colors

The palette balances cool rain-soaked slate surfaces against warm tungsten window light and misty celadon technical accents, with an explicit post-rain daylight counterpart.

### Primary
- **Tungsten Amber** (`#ebc481`, hover `#f3d297`, paired with **Espresso Ink** `#19130a`): Primary calls to action (`走进 3D 街区`, product launch buttons), active floor window beacons, brand eaves mark, and keyboard focus rings in dark mode.
- **Pine Teal** (`#1e5650`, hover `#174540`): Daylight primary action fill, maintaining authoritative contrast on light post-rain paper surfaces.

### Secondary
- **Rain Celadon** (`#9cd9ce`): Technical platform tags (`Three.js r180`, `WebGL · Audio`, `Android · iOS`, `macOS · Swift 6`), `3F` Noise Paradise floor badge, and `ImageCaptureCore` protocol callouts.

### Tertiary
- **Wood Bronze** (`#8c6229`): Daylight warm frame accent and active border highlight echoing miniature basswood model trim.

### Neutral
- **Night Slate** (`#0b131d`) & **Stage Slate** (`#121d2a`): Primary nocturnal page ground and recessed diorama/footer stage bands.
- **Card Slate** (`#131e2a`), **Raised Slate** (`#192737`), & **Inset Slate** (`#0e1722`): Single-border card surfaces, hover states, and recessed media wells.
- **Parchment Ink** (`#f4ead8`), **Mist Body** (`#d0dce6`), & **Slate Muted** (`#97aec0`): Three-step nocturnal text hierarchy tinted from warm ivory and slate-blue — never pure `#ffffff` or neutral `#808080` gray.
- **Daylight Mist** (`#e9eff2`), **Daylight Paper** (`#f6f9fa`), & **Daylight Ink** (`#172a36`): Post-rain daylight surfaces and primary reading ink.

### Named Rules
**The Window-Lamp Rarity Rule.** Solid Tungsten Amber (`#ebc481`) fills only primary launch buttons and active progress indicators; structural cards and navigation bars remain deep slate so amber reads like light spilling from an interior window.

**The Tinted-Slate Neutral Rule.** Every muted label, border, and secondary paragraph carries either warm parchment (`rgba(214, 198, 172, 0.16)`) or slate-blue (`#97aec0` / `#4b6575`) undertone; untinted neutral grays are forbidden.

## Typography

**Display & Narrative Font:** `"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", Georgia, serif`
**Body & Interface Font:** `"PingFang SC", "Hiragino Sans GB", -apple-system, BlinkMacSystemFont, "Microsoft YaHei", sans-serif`
**Measurement & Code Font:** `"JetBrains Mono"` (self-hosted WOFF2 subset with `font-display: swap` and tabular numerals)

**Character:** Literary Songti serif titles connect the cover page directly to the rainy street signage and third-floor poetry, while native system sans-serif keeps product explanations effortless to scan on WeChat mobile and desktop alike.

### Hierarchy
- **Display** (`700`, `clamp(2.4rem, 4.6vw, 3.9rem)`, line-height `1.14`, tracking `-0.02em`): Hero building title (`街角的三层小楼`).
- **Headline** (`700`, `clamp(1.65rem, 2.5vw, 2.15rem)`, line-height `1.22`, tracking `-0.02em`): Major section headings (`四件已上线作品`, `关于云轩`).
- **Title** (`700`, `1.28rem`, line-height `1.28`, tracking `-0.01em`): Individual shipped work titles (`夜灯街区`, `噪音乐园`, `videoPick`, `LocalPhotoBackup`).
- **Body** (`400`, `16px` / `0.93rem–1.1rem`, line-height `1.6–1.74`, max-width `62ch–64ch`): Product narratives and developer bio.
- **Label** (`600`, `0.76rem–0.8rem`, line-height `1.35`, tracking `0.03em`, `tabular-nums`): Floor indices (`1F`/`2F`/`3F`), version numbers (`v1.1.1`), and real file-tree paths (`pic/2026-06-02/IMG_0001.HEIC`).

### Named Rules
**The Bare-Headline Rule.** Section and hero headings speak directly without eyebrow kickers or small uppercase labels stacked above them.

**The Honest-Monospace Rule.** `JetBrains Mono` is reserved strictly for floor codes, software versions, hashes, percentages, and filesystem paths — never as decorative English marketing copy.

## Layout

The homepage uses a centered `1200px` content container with `20px` desktop horizontal padding (`14px` below `720px`) and an intentionally compact two-screen vertical budget (`~2010px` total height at `1440×900`):

1. **Sticky Top Header (`min-height: 64px`):** Miniature eaves brand mark left; `作品`, `关于`, day/night theme switch, and `GitHub` right. Every interactive target maintains `min-height: 44px`.
2. **First Viewport Diorama Stage:** Two-column grid (`1.04fr : 0.96fr`) pairing the headline and primary CTAs on the left with the `street-model.webp` miniature corner building and 3-floor window directory (`268px : 1fr`) on the right. Stacks cleanly into a single column at `<= 1040px` and `<= 720px`.
3. **Asymmetric Two-Row Works Monograph (`#works`):** Refuses a 4-equal-card grid by pairing a horizontal lead card (`1.24fr : 0.76fr` for `夜灯街区` + `噪音乐园`) over a counter-balanced second row (`0.86fr : 1.14fr` for `videoPick` UI close-up + `LocalPhotoBackup` macOS SwiftUI window schematic).
4. **Compact About & Archive Colophon (`#about`):** `1.22fr : 0.98fr` split pairing a single bio paragraph on the left with an optional technical-interviewer card (`二楼 AI 工程档案`, `5 个实战案例`, `GitHub`) on the right.

Across sub-pages, wayfinding follows a strict two-tier spatial contract: **回到街区** (`../street/`) returns to the 3D corner exterior, while **云轩首页** (`../`) returns to the cover overview.

## Elevation & Depth

Surfaces declare elevation once — **either** a `1px` warm hairline border (`1px solid rgba(214, 198, 172, 0.16)`) **or** an offset ambient shadow, never both on the same card.

### Shadow Vocabulary
- **Diorama Plinth Shadow** (`box-shadow: 0 22px 48px rgba(4, 10, 18, 0.54)` dark / `0 18px 40px rgba(19, 39, 53, 0.17)` light): Applied exclusively to the borderless physical miniature photograph `.diorama-frame` to lift the architectural model off the stage mat.

### Named Rules
**The Single-Source Elevation Rule.** Bordered cards (`.work-card`, `.floor-plaque`, `.archive-card`, `.ai-card`) carry `box-shadow: none` and rely on tonal surface steps (`#0b131d` → `#131e2a` → `#192737`) plus warm border shifts on hover.

## Shapes

- **Cards & Panels:** `14px`–`16px` rounded corners (`border-radius: 14px` on work cards and archive panels; `16px` on the outer diorama stage), echoing trimmed basswood model bases.
- **Buttons & Floor Plaques:** `10px`–`12px` tactile corners (`10px` on action buttons, `12px` on floor plaques).
- **Switches & Status Pills:** `999px` full pill radius reserved strictly for compact controls (`.theme-switch`, `.ai-nav` capsule links, `.schematic-badge`).
- **Iconography:** Authored inline SVG stroke symbols (`18px`, `stroke-width: 1.75`, rounded caps and joins) in place of raw Unicode arrows or emoji.

## Components

### Buttons (`.nd-btn`)
- **Shape:** `10px` radius, `min-height: 44px`, `0 18px` horizontal padding (`0 14px` for `.nd-btn-sm`).
- **Primary (`.nd-btn-primary`):** Solid Tungsten Amber (`#ebc481`) with `#19130a` ink (`#1e5650` Pine Teal with `#f7faf9` ink in daylight).
- **Secondary:** `#131e2a` card fill with `1px solid rgba(214, 198, 172, 0.16)` border, shifting to `#192737` and `rgba(235, 196, 129, 0.44)` on hover; `2px solid var(--amber)` focus ring at `3px` offset.

### Floor Directory Plaques & Window Beacons (`.floor-plaque` + `.window-beacon`)
- **Structure:** Three stacked plaques (`3F 噪音乐园`, `2F 云轩工作室`, `1F videoPick`) beside the miniature corner building photograph.
- **Signature Interaction:** Hovering or Tab-focusing a plaque sets `data-active-floor="1|2|3"` on `.diorama-stage`, scaling and illuminating the corresponding radial window beacon positioned over the physical building's 3F, 2F, or 1F window (`cubic-bezier(0.16, 1, 0.3, 1)`, disabled under `prefers-reduced-motion: reduce`).

### Work Cards (`.work-card`)
- **Corner Style:** `14px` radius, `1px solid var(--border-subtle)`, zero drop shadow.
- **Media Wells:** Recessed `#0e1722` wells holding lazy-loaded day and night street views (`.street-preview`, panoramic at 1040px and below), dual-crop mobile UI close-ups (`.videopick-stage`), or exact geometric macOS SwiftUI window schematics (`.macos-schematic`) labeled `macOS 界面示意`.

### 2F AI Archive Navigation (`.ai-nav` + `.ai-subnav`)
- **Primary Bar (`.ai-nav`):** Distilled to exactly 4 top-level destinations (`档案总览`, `实战案例`, `问答与实验`, `← 回到街区`), all `min-height: 44px`.
- **Secondary Switcher (`.ai-subnav`):** Automatically mounted at the top of `<main>` across the 5 deep-dive lab/methodology routes (`/ask/`, `/lab/`, `/stack/`, `/status/`, `/notes/`) so every sub-page stays one click away without overloading the global header.

## Do's and Don'ts

### Do:
- **Do** initialize `yoru-store-theme` synchronously in `<head>` with `'dark'` as the first-visit default while honoring existing `'light'` or `'dark'` user selections without flash.
- **Do** guard all background Three.js and route prefetching behind `!navigator.connection?.saveData` and exclude `slow-2g` / `2g` connections.
- **Do** distinguish `← 回到街区` (`/street/`) from `云轩首页` (`/`) in sub-page headers and footers, keeping all interactive controls `>= 44px` tall on mobile.
- **Do** label illustrative or schematic product frames honestly (such as `macOS 界面示意` on `LocalPhotoBackup`).

### Don't:
- **Don't** place `position: fixed` return pills over reading columns on `/site/` or leave bare text floating without a frosted backdrop over `/noise/` particle rings.
- **Don't** add eyebrow/kicker labels above headings, combine `1px` borders with wide soft drop shadows, set negative tracking tighter than `-0.04em`, or use raw Unicode glyphs in place of SVG icons.
- **Don't** render unfilled contact placeholders (`待填入...`), resume download buttons, or unverified metrics anywhere in public DOM or metadata.
