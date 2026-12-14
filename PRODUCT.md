# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** Interviewers, hiring managers, and potential collaborators (including non-technical decision-makers) opening the link from a resume, portfolio share, or WeChat on mobile or desktop.
  - **Situation:** Often have 30 seconds to 3 minutes to form an impression, frequently opening the URL inside WeChat's in-app browser on a phone or on a laptop before/during an interview.
  - **Job:** Quickly understand who 云轩 is, evaluate aesthetic taste, product thinking, and real shipped output, and remember 1–2 standout works (with an optional deeper path for technical interviewers who want to inspect engineering rigor and AI workflow evidence).
- **Secondary users:** Technical peers and engineering interviewers who click through to live products, source repositories, or optional deep-dive AI engineering pages.

## Product Purpose

云轩小站 (`maxfreedooom.cn`) is the personal portfolio and product showcase of 云轩, an iOS/macOS developer who partners with AI to design, build, verify, and ship complete products independently.

- **Success criteria:**
  - Within **3 seconds**: unmistakable craft and taste — leaves a memorable impression rather than looking like a generic developer template or dense devops dashboard.
  - Within **30 seconds**: any visitor (technical or non-technical) understands who 云轩 is and what he builds.
  - Within **3 minutes**: remembers 1–2 concrete shipped works and can launch or inspect them directly (including live on a phone during an interview).
  - Opens fast on mobile and WeChat in-app browsers without blank screens or WebGL stalls.

## Positioning

Unlike conventional developer portfolios that list skill bars or AI portfolios that lecture about agent pipelines and jargon, 云轩小站 leads with **tangible shipped craft and taste** — real multi-platform tools, interactive 3D/generative experiences, and physical-feeling product polish — positioning AI collaboration as quiet leverage ("one person shipping with the output and polish of a small studio") backed by optional verifiable proof for technical interviewers.

## Operating Context

- **Primary viewing contexts:** Mobile WeChat in-app browser (`390px` / `320px` viewports), desktop browsers (`1280px`–`1440px+`), and live phone demos during interviews.
- **Deployment environment:** Static files served by Nginx on an existing mainland China ECS host (`maxfreedooom.cn` and `www.maxfreedooom.cn`, HTTPS, ICP filing `辽ICP备2026025697号-1`). Local preview served via `python3 rainy-store/preview.py` at `http://127.0.0.1:18761/`.
- **Offline / zero-CDN discipline:** Production runtime assets (including local Three.js r180 in `rainy-store/vendor/three/`) are self-hosted without fragile external CDN dependencies so mainland visitors load reliably.

## Capabilities and Constraints

- **Scope of redesign:** Redesign the flagship homepage (`/`, located at `rainy-store/index.html` and supporting files) to lead the entire personal site narrative, while keeping existing public URLs intact and working:
  - `/site/` — videoPick product page (Android APK + QR + iOS Safari lite entry)
  - `/studio/` — 2F interactive workbench, engineering notes, and skill branches
  - `/noise/` — 3F Noise Paradise interactive generative particle piece (3 modes, breath/chaos, sound, PNG export)
- **Existing local routes:** Recent routes (`/street/`, `/ai/`, `/ask/`, `/cases/`, `/stack/`, `/lab/`, `/status/`, `/notes/`) exist locally in `rainy-store/`; deep technical AI workflow content must stay subordinate/optional rather than dominating the main homepage.
- **Technical architecture:** Pure static web architecture (HTML / ES modules / CSS / optional lightweight WebGL2 & GLSL shaders with graceful degradation and fast mobile load) directly deployable to a static Nginx web root (`rainy-store/`).
- **Cross-page state preservation:** Preserve `localStorage` key `yoru-store-theme` (`dark` / `light`) and `theme.js` compatibility if day/night switching is exposed, plus existing deep-link anchors and ICP filing footer (`辽ICP备2026025697号-1`).
- **Privacy & disclosure boundary:**
  - Public author identity: **云轩** (nickname only; no real name).
  - Must NOT disclose employer names, enterprise/client projects, server IPs, instance IDs, secrets, or personal device specs.
  - Reserve clearly marked placeholder slots in the footer/contact area for email and WeChat QR so 云轩 can drop in real details before publishing; **do NOT include resume download links, resume sections, or resume buttons** (explicitly excluded by 云轩). Never fabricate real contact addresses or unverified metrics.
- **Open / undecided product facts (to be filled by 云轩 before public deploy):**
  - Final real email address and WeChat QR image.
  - Exact creation durations or external user counts for each project (do not invent numbers).

## Brand Commitments

- **Author name:** 云轩 (with existing site heritage 「云轩小站 / 夜灯商店」 and public GitHub `https://github.com/mhqamx`).
- **Voice:** Restrained, human, clear, and results-first — ordinary non-technical readers should immediately grasp every work's "why" and "what" without technical jargon like SHA-256, Playwright, or agent routing on the main narrative.
- **Featured works to showcase:**
  1. **夜灯街区 / 云轩小站** — Interactive 3D rainy-night convenience store whose floors house live products and art.
  2. **videoPick** — Paste a share link to preview and save video/media across Android APK and iOS web lite (`/site/`, `github.com/mhqamx/videoPick`).
  3. **噪音乐园 (Noise Paradise)** — Interactive breathing 0/1 digital sculpture with sound and wallpaper PNG export (`/noise/`).
  4. **LocalPhotoBackup** — Local-only macOS photo/video archive tool from iPhone/iPad to personal drives without cloud upload (`github.com/mhqamx/LocalPhotoBackup`).
  - Secondary learning works (**iOS 学习实验室**, **Combine 图书馆**) stay subordinate (under About / Studio) rather than competing for primary showcase slots.

## Evidence on Hand

- **Live sub-pages & interactive works:**
  - `rainy-store/site/index.html` (videoPick v1.1.1 Android APK + iOS Safari lite `/app/`)
  - `rainy-store/studio/index.html` (2F interactive workbench, skills, engineering notes)
  - `rainy-store/noise/index.html` (3F WebGL 8,400-particle Noise Paradise)
  - `rainy-store/scene.js` (original 3D rainy-night street) & `rainy-store/street/index.html`
  - `rainy-store/cases/index.html`, `rainy-store/ai/index.html`, `rainy-store/stack/index.html` (optional deep-dive AI engineering archive)
- **Verified real visual assets in repository:**
  - `rainy-store/studio/media/night-street.mp4` (looping 3D rainy street capture)
  - `rainy-store/studio/media/rain-workbench.webp`, `videopick.webp`, `ios-lab.webp`, `combine-books.webp`
  - `rainy-store/assets/evidence/home-dark.jpg`, `home-light.jpg`, `workbench-desktop.jpg`, `noise-dark.jpg`, `noise-light.jpg`, `noise-mobile-390.jpg`
  - `rainy-store/assets/street-model.webp`
  - `.local/video-analysis/frame-03.jpg`, `frame-15.jpg` (reference video frames used for 3D scene comparison; note `.local/` is outside public deploy whitelist, so any published comparison image must be copied into `rainy-store/assets/`)
- **Verified public repositories:** `https://github.com/mhqamx`, `https://github.com/mhqamx/videoPick`, `https://github.com/mhqamx/LocalPhotoBackup`.
- **Absences (do not fabricate):** Real email address, WeChat QR graphic, resume PDF, external user/download counts, and unverified project day counts.

## Product Principles

1. **Outcomes over process:** Show finished products, live interactions, and visual craft first; keep engineering methodology and AI orchestration behind an optional door for curious technical interviewers.
2. **Quiet AI confidence:** Frame AI collaboration through tangible proof (one-person multi-platform output, visual before/after craft, honest tool stack) rather than buzzwords or control-room theatrics.
3. **Mobile and WeChat immediacy:** Every first-viewport visual or WebGL/shader layer must paint rapidly, remain legible at `320px`–`390px`, and degrade cleanly without stalling in mobile in-app browsers.
4. **URL permanence and honesty:** Keep `/site/`, `/studio/`, `/noise/` and existing GitHub/ICP anchors working; never invent metrics, testimonials, or personal claims.

## Accessibility & Inclusion

- Support `prefers-reduced-motion` (disable continuous motion/shader turbulence or fall back to calm static states), full keyboard navigation and focus visibility, semantic landmarks, and readable contrast across all themes and viewports (`320px`, `390px`, `1280px`, `1440px+`).
- Provide `<noscript>` and WebGL-fallback presentation so visitors without WebGL2 still get full access to works and navigation.
