# Lawrence Valdenebro: Cinematic Interactive Portfolio
## Stage 1: Research & Production Plan (for approval)

> Status: planning only. **No code has been written, and no media has been generated or downloaded.**
> Everything below comes from what I could see on your live site, your public resume PDF, the
> "Work Experience" Google Drive folder (thumbnails only, no full-res files opened), and your local machine.

---

## 0. What I inspected

| Source | What I found |
|---|---|
| Live site (`portfolio-lawrence-valdenebro.vercel.app`) | Inter font; dark navy + blue palette. Sections: About, Services, Experience, Work (16 samples + showreel), AI Job Bot, Skills, Lead Rush game, Contact. Assets: `/images/formal.webp` (900×900 portrait), `automation-flow.svg`, `funnel-viz.svg`, `/images/work/*.webp`, `/videos/showreel-v3.mp4` (+ AV1), 2 video thumbnails, resume PDF. Employers are anonymised ("US healthcare practice", "Remote staffing agency", "Retail brand"). |
| Resume PDF (2 pages) | Names employers: OnlineJobs.ph Clients, NYC Pain MD / Aesthetics21 LLC, Outsourced Doers, Jacinto & Lirio. Also lists clients Texas Physician Associate LLC and NexGen Innovations, plus *AI Video & Animation Producer (2026–present)*, *Freelance Graphic Designer (2021–present)* and a BS IT from the University of Batangas (2020–2024). |
| Google Drive: `Work Experience/` | 5 folders: **GoHighLevel** (18 screenshots), **Web Development and Digital Marketing** (8), **Meta Ads** (2), **Graphics Design** (~25 files + `Lead Magnets/`), **Video Editting** (7 MP4 + `NYC Pain MD/`). |
| Local machine | Node 24.20, npm 11.19, git 2.55, **FFmpeg 9.0.2 full build** (x264 + libwebp). ComfyUI is installed at `C:\Users\lawre\comfy\ComfyUI` but **was not running**. Core v0.45 (v0.49.3 is current). GPU: RX 9060 XT 16 GB; system RAM: 16 GB. |
| Installed ComfyUI models | **Wan2.2 I2V A14B High/Low-noise Q4_K_M GGUF** + lightx2v 4-step LoRAs, umt5-xxl fp8, wan_2.1_vae · **FLUX.2 Klein 4B / 9B (Q4 GGUF)** · Z-Image Turbo · Qwen-Image-Edit 2511 (+ Lightning 4-step LoRA) · SeedVR2 3B (video upscaler) · RealESRGAN x4 · frame-interpolation pack (RIFE/FILM). **No Wan 2.2 text-to-video model is installed**, so the pipeline has to be **image first**: keyframe → image-to-video. |

### Data conflicts you need to settle (I won't guess)
1. **Virtual Assistant, Outsourced Doers:** the brief says *Nov 2024*, but the resume and live site say *Sept 2024*.
2. **Jacinto & Lirio:** the brief says *Website Admin Intern*, but the resume and live site say *E-Commerce Intern* (Shopify listings, email, support).
3. **Naming clients:** your resume names them, but your live site hides them. Which should the new site do?

### Content-safety findings
- Several screenshots show **the client's own marketing numbers**: "95%", "$40K", "24/7" on the AI-receptionist page, "10,000+ patients" and "500+ / 98%" on the trade site. GHL workflow lists also show **enrollment and click stats**. The plan shows screenshots as visual evidence **but never puts any of these numbers into your copy**, and it crops or blurs the stats tables.
- Possible **PII** (e.g. the health-fair confirmation email with a name and phone number, and the workflow lists) gets cropped or blurred before anything is published.
- **Rights issues:** the celebrity clips (Van Der Beek, O'Hara), the anime clip (Lady Nagant) and the Nike/Adidas posters. The celebrity and anime edits are left out by default. The Nike/Adidas pieces are either left out or labelled "Personal concept, not affiliated".

---

## 1. Creative direction: "SIGNAL → SYSTEM"

**Idea:** every lead starts as a signal: a click, a call, a form. Your work turns signals into a system. So the site *is* a system: one thin **electric-blue signal line** is born in the hero's floor light and runs through every section. It becomes the rail, the graph edges, the process line and the timeline, and it ends at the contact threshold. The scroll is the trigger and each section is a step in the workflow. This gives every visual element a reason to exist and mirrors how a GHL workflow actually looks.

**Spatial arc (one continuous camera move):**
Atrium (hero) → Blueprint (intro) → dive into the Circuit (capabilities) → Gallery (work) → the Line (process) → out into the real City (experience) → Threshold (contact)

**Palette (60 / 30 / 10)**

| Token | Hex | Use |
|---|---|---|
| `--ink-0` | `#030509` | deep black, base |
| `--ink-1` | `#060B16` | midnight, section bgs |
| `--navy-2` | `#0A1428` | raised planes |
| `--navy-3` | `#0F1D38` | glass surfaces (with 1px `rgba(148,182,255,.12)` hairline) |
| `--electric` | `#2F6BFF` | signal line, focus, key accents (strokes, not big fills) |
| `--electric-hi` | `#5B8CFF` | hover / active |
| `--cyan` | `#7FE3F0` | ≤3% of pixels: node "arrival" pings only |
| `--text-hi` | `#EEF2F8` | headings and body |
| `--text-mid` | `#A7B1C2` | secondary text |
| `--text-lo` | `#7C879A` | metadata (≥4.5:1, checked in Stage 5) |

No gradients except light itself (bloom, vignette, the glass reflection sweep). No neon glows on text.

**Typography** (all open-source, self-hosted through `@fontsource`):
- **Display: Instrument Serif** (Regular + Italic). An elegant, cinematic serif at huge sizes. The italic is used sparingly for one emphasis word per headline.
- **Sans: Geist Variable**, weights 300 / 400 / 500 only. Nothing bold.
- **Mono: Geist Mono**, for "system" metadata: indices, dates, node labels, local time.

| Style | Font | Size (fluid) | LH / tracking |
|---|---|---|---|
| Display XXL (name) | Instrument Serif | `clamp(4rem, 12vw, 12.5rem)` | 0.9 / -0.02em |
| Display XL (section heads) | Instrument Serif | `clamp(2.75rem, 6.5vw, 7rem)` | 0.95 / -0.015em |
| Display L | Instrument Serif | `clamp(2.25rem, 4.5vw, 4.5rem)` | 1.0 |
| Heading | Geist 500 | `clamp(1.375rem, 2vw, 1.75rem)` | 1.2 |
| Body L / Body | Geist 300–400 | 1.125–1.25rem / 1rem | 1.6, max 62ch |
| Label | Geist Mono 400, uppercase | 0.75rem | 0.14em |

**Grid and spacing:** 12 columns, max width 1440, margins `clamp(20px, 5vw, 96px)`, 4/8pt scale. Mostly **asymmetric editorial** layouts. Cards appear only where content is a discrete object (projects), with 2px corner radius, never pill-cards.

**Texture:** a CSS film-grain overlay (an animated static PNG). It is **never baked into the video**, because grain wrecks compression. A soft vignette, and a light sweep on glass surfaces when hovered.

---

## 2. Storyboard

Pin lengths are for desktop. Tablet and mobile versions are described in §9.

### 01 · THE ATRIUM: cinematic introduction (`#top`, pinned 250vh)
**Video:** `hero.mp4`, a slow dolly through a colossal dark atrium of black-glass monoliths. A single blue light seam runs along a wet, reflective floor toward a distant vertical portal of light. Haze and particles. Scrubbed by scroll.

| Phase | Scroll | What happens |
|---|---|---|
| Load intro (time-based, 1.6s) | n/a | Black screen. A 1px blue hairline draws across the centre (`scaleX 0→1`) and then **splits open vertically**: `clip-path: inset(50% 0 50% 0) → inset(0)` reveals the poster/video. **LAWRENCE / VALDENEBRO** rises letter by letter through line masks (`yPercent 110→0`, stagger 0.035, `expo.out`). The title *Marketing Automation & Funnel Specialist* wipes in left to right behind a travelling hairline (clip-path). A mono line appears: `QUEZON, PH · LOCAL 21:04 GMT+8` (live clock, so overseas clients can see the time-zone overlap). |
| A | 0 → 0.30 | Video 0→30%. The name drifts up (`yPercent -18`), scales 1→0.92, and tracking tightens. Particle layer and type layer move at different speeds (layered parallax). The video scales 1.00→1.06 (a slow push). |
| B | 0.30 → 0.60 | The name exits through a top mask. The headline reveals **line by line**: "Building Digital Experiences." then "Automating *Growth.*" (italic). |
| C | 0.60 → 0.88 | The supporting paragraph reveals by line (stagger 0.08). **Explore My Work** and **Let's Connect** rise in. The camera nears the portal. |
| D | 0.88 → 1.0 | The portal **blooms**: a soft radial light, max opacity 0.6 and never a strobe. It fades to `--ink-1`. The floor seam is matched by an SVG line that carries on as **the signal line** into §02. |

Desktop extras: a mouse-parallax on the type layer (±8px, `gsap.quickTo`), and a 2D-canvas particle field (≤150 particles, DPR ≤1.5, paused off-screen).
The CTAs use `lenis.scrollTo('#work')` and `('#contact')`. The `h1` is your name; the headline is an `h2`.

### 02 · THE BLUEPRINT: introduction (`#about`, pinned 150vh)
**"More Than Marketing. / I Build the Systems Behind It."**
- **Split typography:** "More Than Marketing." sits huge, left-aligned. As you scroll, its **words slide apart** (`x ±`, by word) and open a vertical slot between them.
- In that slot, a **layered image stack** opens (a clip-path aperture that widens). It shows *your portrait* → *a real GHL workflow canvas* → *a real funnel page*, each wiping over the last: **the person → the system → the experience**.
- The second line enters from the right, offset by one grid column. The body copy reveals by line.
- The signal line draws down the left margin (DrawSVG).
- Draft copy (facts only): *"Most marketing breaks between the tools. I connect them: marketing automation, funnels, CRM infrastructure, AI-powered workflows and the websites in front of them, built in GoHighLevel, Replit and the platforms my clients already use, so every lead is captured, organized, followed up and booked."*
- A fact strip in mono: `GOHIGHLEVEL · REPLIT · CLOUDFLARE` / `QUEZON, PH · GMT+8` / `BS INFORMATION TECHNOLOGY`.

**Transition 02→03:** `automation.mp4` is scrubbed full-bleed (pinned 100vh). The camera descends into an endless dark-glass **circuit grid** while blue pulses race along the paths and **branch at junctions** (if/else). Its last frame becomes the §03 backdrop.

### 03 · THE CIRCUIT: what I build (`#capabilities`, pinned ~6 × 60vh)
The six capabilities are an **SVG system graph** shaped like a real workflow canvas (an orthogonal flow with branches), not a hexagon or a card grid. The traversal follows **a lead's journey**:
`Funnel Development (capture)` → `CRM & Lead Management (organize)` → `Marketing Automation (nurture)` → `AI & Intelligent Systems (qualify / converse)` → `Web Development (infrastructure)` → `Creative Production (the face)`

At each step:
- the edge to the next node **draws on** (DrawSVG);
- a **pulse dot travels** the path (MotionPath);
- the active node scales up and pings cyan, while the others dim to 30%;
- the right panel swaps with a masked title and lists the sub-items as mono "ports".

A gentle directional label snap is applied (short delay). It gets removed in Stage 5 if it feels like hijacking. Hovering a node lights only its connections.
Sub-items are exactly those in your brief. **Suggested additions from your resume** (you can veto): *A2P 10DLC registration* (Automation), *Meta & Microsoft Ads lead-gen setup* (Funnels), *Zapier & API integrations* (Automation), *Cloudflare / SiteGround* (Web).

**Transition 03→04:** the graph collapses into a single node, which expands as a `clip-path: circle()` into the first featured project's image: *the system produces the work*.

### 04 · THE GALLERY: selected work (`#work`)
Curated, not a dump of the folders: only the strongest pieces go on the site and **your Drive stays untouched**. Two parts:

**(a) Featured case studies.** Full-bleed, stacked like a deck: the next one slides over the previous, which scales to 0.92 and dims.
Each has: an index number, category, title, a one-paragraph fact-only explanation, "What I built" bullets, tools, real screenshots in a **layered composition** (main screen in a minimal browser frame plus 2–3 detail crops at three parallax depths), and a link if a live version exists.
Animation: an aperture reveal (`clip-path inset 30%→0`), image **scale 1.25→1 scrubbed**, title lines masked, detail crops at `yPercent -10 / -25 / -40`.

**Proposed shortlist (your "best of"; approve, swap or cut):**

| # | Project | Category | Real materials (Drive / live site) | Needs from you |
|---|---|---|---|---|
| F1 | **NYC Pain MD: patient-acquisition system** | GoHighLevel · Email/SMS · Print · Video | Site hero "Real Relief Beyond Surgery", lead-magnet pop-up, "A Better Path to Pain Relief" page, "Pioneering… Medicine" page, health-fair confirmation email, workflow canvases, EN/ES brochures and flyers, NYC Pain MD video edits | OK to name the client? Which pages did *you* build? Live URL? |
| F2 | **AI Receptionist offer + Interactive ROI Calculator** | GoHighLevel · Funnels | Offer page, 2 ROI-calculator variants, "Investment & Value" pricing page (also on the live site) | Client name or keep generic? Live demo link? |
| F3 | **International trade company website** | Web Development · DNS | 6 page screens (2 hero variants), Cloudflare domain setup | Platform (Replit?) · OK to name? · Live URL? |
| F4 | **Health & longevity telehealth funnel** | GoHighLevel · Funnels | "Optimize your health, performance & longevity" + "Your Edge. Your Health. Your Peak." pages, funnel-steps editor | Client and permission |
| F5 | **AI Job Bot** (personal project) | AI & Intelligent Systems | Existing description from your site; I'd build an animated diagram of *your own* system | Screenshots, if you have any |
| F6 | **Showreel** | Video / Motion | `showreel-v3.mp4` from your live site, as a click-to-play full-bleed moment | none |

**(b) Archive reel.** A **pinned horizontal scroll** on desktop, with category chapters and sticky labels: GoHighLevel · Web Development · Graphic Design · Video Editing · Digital Marketing.
Proposed picks: the GHL workflow canvases and funnel-steps editor; the SaaS pricing page; event creatives (Credit to Cash, Scale Her Summit, Property Challenge, Grants & AI); fish-finder ads; matcha/coffee carousel; Alpaka email; Neuro21 ebook; the live-site ad creatives and social posts; the 2D explainer, the STR talking-head ad, Serum, Hair Problems and Weight Loss edits; and a Meta Ads Manager setup (cropped).
Interactions: the inner image parallaxes (`containerAnimation`), a subtle velocity skew (clamped ±3°), and **GSAP Flip** from thumbnail → an accessible `<dialog>` lightbox (arrow keys, Esc, focus trap).

Hover (desktop): a 3D tilt of ±4° with the inner image counter-parallaxing, a border light that follows the cursor (CSS vars `--mx/--my`), and a contextual "View" label following the pointer (hidden on touch).

**Transition 04→05:** the horizontal track exits left and the signal line straightens into the §05 line.

### 05 · THE LINE: how I work (`#process`, pinned 400vh)
This deliberately does **not** reuse §03's node graph. One horizontal line **morphs its shape** (MorphSVG), and the shape *is* the step:
1. **Understand.** A noisy, irregular waveform: raw business, audience and goal signals.
2. **Architect.** The waveform resolves into a clean **dashed orthogonal blueprint path**: the funnel, CRM and journey map.
3. **Build.** Dashes become solid, and thin panels extrude from the path: connected systems.
4. **Optimize.** The path smooths into a clean rising curve. A pulse loops through it and one segment re-routes shorter (refinement). A return arc closes back to step 1: iteration.

On the left is a big Instrument Serif numeral **01→04** that rolls like an odometer. On the right, the step copy from your brief is revealed through masks.

**Transition 05→06:** `experience.mp4` (Pexels) is scrubbed. It pulls out from a dark glass facade to a **real city at blue hour**: the systems serve real businesses.

### 06 · THE RECORD: experience (`#experience`)
An editorial ledger in reverse-chronological order.
- **Sticky year column** on the left (`2025` rolls to `2024` as you pass entries). The signal line forms the rail and nodes light as each entry enters.
- Each entry has mono dates, the company, the title and 2–4 bullets taken **verbatim from your resume** (no new claims). Entries enter with `toggleActions` (not scrubbed) to keep reading calm. Hovering dims the other entries.
- Roles: OnlineJobs.ph Clients (Dec 2025–Present) · NYC Pain MD / Aesthetics21 LLC (Aug–Nov 2025) · Outsourced Doers (**date to confirm**) · Jacinto & Lirio (**title to confirm**).
- Optional "Ongoing practice" sub-track, if you approve: Freelance Graphic Designer (2021–present), AI Video & Animation Producer (2026–present). Also optional: Education.

**Transition 06→07:** the rail runs off the bottom of the page into the floor light seam of the closing video, mirroring the hero.

### 07 · THE THRESHOLD: final contact (`#contact`, pinned 200vh)
**Video:** `closing.mp4`, a slow forward move down a dark colonnade toward an open doorway of blue-white light. It echoes the hero, and it is scrubbed.
- **"Let's Build Something That Moves Business Forward."** reveals line by line. The word *Forward* keeps drifting a few px to the right with scroll (kinetic emphasis that matches the meaning).
- Supporting text, then the **Start a Conversation** button: magnetic on desktop, with a label roll and a light sweep. It opens `mailto:lawrencevaldenebro@gmail.com?subject=Project%20inquiry`.
- The email is shown as text with a **Copy** button (with an `aria-live` "Copied").
- **Footer curtain reveal:** `main` slides up to uncover a fixed footer with your name, title, nav, email, a local-time clock, © year and Back to top. Social links go in **only once you give me verified URLs**.

---

## 3. Technical architecture

- **Vite (current) + React 19 + TypeScript**, as a single page. No router, no UI kit, no CSS framework.
- **Runtime deps:** `react`, `react-dom`, `gsap` (core, ScrollTrigger, SplitText, DrawSVG, MorphSVG, MotionPath, Flip, CustomEase; all free since GSAP 3.13), `@gsap/react`, `lenis`, `@fontsource/instrument-serif`, `@fontsource-variable/geist`, `@fontsource-variable/geist-mono`. That's all.
- **Dev deps:** `typescript`, `@vitejs/plugin-react`, `sharp` (image pipeline script), `eslint`. FFmpeg is called from scripts.
- **CSS:** CSS Modules per component plus global `tokens.css`. Cascade layers (`reset, tokens, base, components, utilities`), `clamp()` fluid type, `svh/dvh`, container queries, and `text-wrap: balance/pretty`.
- **Motion core:**
  ```ts
  // lib/lenis.ts: desktop only, native scroll on touch and reduced-motion
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  ScrollTrigger.config({ ignoreMobileResize: true });   // no normalizeScroll (no hijacking)

  // every section: one gsap.matchMedia() with four contexts (auto-reverts on change)
  mm.add({ desktop: '(min-width:1024px) and (prefers-reduced-motion:no-preference)',
           tablet:  '(min-width:768px) and (max-width:1023px) and (prefers-reduced-motion:no-preference)',
           mobile:  '(max-width:767px) and (prefers-reduced-motion:no-preference)',
           reduce:  '(prefers-reduced-motion:reduce)' }, ctx => buildTimeline(ctx.conditions));
  ```
- **Eases** (CustomEase): `cine` = `0.7,0,0.2,1` for scene moves; `reveal` = `expo.out` (0.9–1.2s) for masks; `settle` = `power3.out`; hovers use `power2.out` at 0.35s. Scrubbed tweens use `ease:"none"` with `scrub: 0.6–1`.
- **Text:** SplitText with `mask: "lines"`, `autoSplit` and `aria: "auto"`, built after `document.fonts.ready`. `ScrollTrigger.refresh()` runs after fonts and images settle.
- **Device tier** (`useDeviceTier`): `high` / `mid` / `low` from viewport, `navigator.deviceMemory`, `hardwareConcurrency`, `connection.saveData/effectiveType` and reduced motion. `low` gets posters, no particles and no pins.
- **No Three.js in v1.** The generated videos already carry the 3D atmosphere; SVG plus CSS 3D gives the depth for about 0 KB instead of about 150 KB gz plus GPU cost on phones. It can be added in Stage 5 only if a scene clearly needs it.

### The `ScrubVideo` component (the core engineering piece)
```ts
type ScrubVideoProps = {
  sources: { high: string; mid?: string; mobileLoop?: string };  // chosen in JS by tier
  poster: string; posterMobile?: string;
  trigger: RefObject<HTMLElement>; start?: string; end?: string; pin?: boolean;
  range?: [number, number];            // part of the clip to map (0..1)
  fps: number;                         // for frame-accurate snapping
  driver?: 'self' | 'external';        // 'external': section master timeline calls setProgress()
  fallback?: 'poster' | { sequence: string; count: number };
  onState?: (s: 'idle'|'loading'|'ready'|'fallback') => void;
};
```
- **Lazy:** an IntersectionObserver (rootMargin 150%) starts loading. A `MediaManager` makes sure **only one scrub video holds a decoder**. Far-away videos get `removeAttribute('src'); load()`.
- **Fully buffered seeking:** clips are small (≤6 MB), so they are `fetch()`ed as a Blob into an object URL. No range-request stalls mid-scrub. If the fetch fails, it falls back to a direct `src`.
- **Init only after `loadedmetadata`** (duration known). Then the ScrollTrigger is created, or the external driver is attached.
- **Controlled seeking (RAF):**
  ```ts
  function tick() {
    raf = 0;
    shown += (target - shown) * 0.18;                   // smooths wheel steps
    if (Math.abs(target - shown) < halfFrame) shown = target;
    const t = (Math.round(shown * fps) + 0.5) / fps;    // land mid-frame
    if (!video.seeking && Math.abs(video.currentTime - t) >= halfFrame) video.currentTime = t;
    if (shown !== target || video.seeking) raf = requestAnimationFrame(tick); // idle when settled
  }
  video.addEventListener('seeked', kick);  // at most ONE seek in flight, so no queue flooding
  ```
  Reverse scrolling is the same path. The short GOP (below) keeps backward seeks cheap. Jumps over 2s (nav clicks) use `fastSeek` where supported, then refine.
- **Errors:** `error`, a fetch failure or an 8s timeout switches to the `fallback` state: a poster `<img>`, or the canvas FrameSequence if provided. **Text timelines never depend on the video**, so the section still works.
- **Cleanup:** kill the ScrollTrigger, cancel the RAF, remove listeners, revoke the object URL, release the decoder. RAF pauses on `visibilitychange`.
- **iOS:** `muted playsInline`; a one-time `play().then(pause)` unlock on first interaction for tablet-tier scrubbing.
- **Single source of truth:** in the hero, the master timeline tweens a proxy `{p:0→1}` alongside the text tweens, and its `onUpdate` calls `setProgress(p)`. Video and type can never drift apart.

---

## 4. Component structure

```
lawrence-portfolio/
├─ index.html · vite.config.ts · tsconfig.json · vercel.json
├─ scripts/
│  ├─ encode-video.mjs      FFmpeg presets: scrub-1080, scrub-720, loop-mobile, poster, placeholder
│  ├─ optimize-images.mjs   sharp → AVIF + WebP at 480/960/1600/2400w (+ blur/crop list for PII)
│  └─ check-assets.mjs      validates assets.json vs /public (exists, size budget, ffprobe duration/fps/codec)
├─ comfyui/  prompts.md · workflows/*.json (API-format, exported after your test runs)
├─ docs/     ASSET_MANIFEST.md (generated from src/content/assets.json) · PLAN.md
├─ public/
│  ├─ videos/   hero.mp4 hero-720.mp4 hero-mobile.mp4 automation.mp4 experience.mp4 closing.mp4 closing-mobile.mp4
│  ├─ posters/  hero.webp automation.webp experience.webp closing.webp (+ *-mobile.webp)
│  ├─ images/   profile/ projects/<slug>/ backgrounds/ icons/
│  ├─ sequences/ hero/ transitions/   (only used if video scrub fails QA on a browser)
│  └─ resume/Lawrence-Valdenebro-Resume.pdf · og/og.jpg
└─ src/
   ├─ main.tsx · App.tsx
   ├─ styles/     reset.css tokens.css typography.css globals.css
   ├─ lib/        gsap.ts (plugins, CustomEase, defaults) · lenis.ts · media.ts · tiers.ts
   ├─ providers/  MotionProvider.tsx (Lenis + matchMedia + tier + "pause motion" context)
   ├─ hooks/      useLenis useDeviceTier useReducedMotion useInView useLocalTime useMediaManager
   ├─ components/
   │  ├─ layout/  Nav · MobileMenu · SignalRail (progress + section jumps) · Footer · SkipLink · MotionToggle
   │  ├─ media/   ScrubVideo · LoopVideo · FrameSequence · ResponsiveImage · BrowserFrame
   │  ├─ type/    MaskedText (SplitText wrapper) · Odometer · KineticWord
   │  ├─ ui/      MagneticButton · CopyEmail · PortList · Lightbox (<dialog> + Flip)
   │  ├─ fx/      Particles (canvas 2D) · Grain · SignalLine (SVG thread)
   │  └─ Section  (semantic <section id aria-labelledby data-theme>)
   ├─ sections/   Hero/ Intro/ Capabilities/ Work/ Process/ Experience/ Contact/
   │              each: Component.tsx · component.timeline.ts (pure fn → timeline) · *.module.css
   └─ content/    site.ts capabilities.ts projects.ts experience.ts process.ts assets.json
```
All copy and facts live in typed `content/*.ts` files, and every project asset carries `source` and `rights` fields. Nothing invented hides in JSX. React never re-renders on scroll: all scroll work goes through refs and GSAP, and the clock updates once a minute.

---

## 5. Exact video and image assets

| File | Section | Source | Output | Duration / frames | Encode | Behaviour |
|---|---|---|---|---|---|---|
| `hero.mp4` | 01 | ComfyUI Wan 2.2 I2V, **2 first-last-frame segments** | 1920×1080 (SeedVR2 upscale) **or** 1280×720 if the upscale is too heavy | 2×81f @16fps → RIFE ×2 → **321f @32fps ≈ 10s** | H.264 High, scrub preset, ≤6 MB | scrubbed, pinned 250vh |
| `hero-720.mp4` | 01 tablet / mid tier | same master | 1280×720 | same | scrub preset, ≤3.5 MB | scrubbed |
| `hero-mobile.mp4` | 01 mobile | same render, 9:16 centre crop (or a native portrait render, optional) | 720×1280 | 6s loop | loop preset, ≤1.5 MB | autoplay muted loop |
| `automation.mp4` | 02→03 | ComfyUI Wan 2.2 I2V (1 segment) | 1920×1080 / 1280×720 | 161f @32fps ≈ 5s | scrub, ≤3 MB | scrubbed transition, 100vh |
| `experience.mp4` | 05→06 | **Pexels** (graded to palette) | 1920×1080 | 4–5s | scrub, ≤3.5 MB | scrubbed transition |
| `closing.mp4` | 07 | ComfyUI Wan 2.2 I2V FLF2V (1 segment) | 1920×1080 / 1280×720 | 161f @32fps ≈ 5s | scrub, ≤4 MB | scrubbed, pinned 200vh |
| `closing-mobile.mp4` | 07 mobile | crop | 720×1280 | 5s loop | loop, ≤1.2 MB | loop |
| `posters/*.webp` | all | first frame (hero = **LCP image**), mid frame for transitions | 1920w + 828w | n/a | WebP q78; ≤150 KB / ≤60 KB | preload hero with `fetchpriority=high` |
| `showreel-v3.mp4` | 04 F6 | your existing site | as-is | as-is | keep the H.264 + AV1 pair | click-to-play with controls |

**Encode presets (FFmpeg 9):**
```bash
# scrub (short GOP, no B-frames → cheap forward AND reverse seeks; no audio; fast-start)
ffmpeg -i master.mov -an -vf "hqdn3d=1.5:1.5:4:4,scale=1920:-2:flags=lanczos,format=yuv420p" \
  -c:v libx264 -profile:v high -level 4.1 -preset slow -crf 23 \
  -g 8 -keyint_min 8 -sc_threshold 0 -bf 0 -movflags +faststart -r 32 hero.mp4
# mobile loop
ffmpeg -i master.mov -an -t 6 -vf "crop=ih*9/16:ih,scale=720:1280:flags=lanczos,format=yuv420p" \
  -c:v libx264 -profile:v main -preset slow -crf 28 -g 64 -movflags +faststart hero-mobile.mp4
# poster
ffmpeg -ss 0 -i hero.mp4 -frames:v 1 -vf scale=1920:-2 -c:v libwebp -quality 78 posters/hero.webp
```
CRF gets tuned per clip to hit the budgets. In Stage 3 I measure seek latency and dropped frames for `-g 8` vs `-g 4` vs `-g 1` and keep the best size/smoothness trade-off.

**Placeholders (Stage 2):** I generate clearly labelled FFmpeg test videos: a dark navy gradient with burned-in `PLACEHOLDER · hero.mp4 · frame 0123`. The frame counter lets me **verify scrub accuracy and reverse scrolling** before any real footage exists. `check-assets.mjs` lists every placeholder still in the build.

**Images:** your portrait (`formal.webp`, or a higher-res original), the project screenshots from Drive (originals, cropped or blurred where needed), and the live-site work images. All go through `optimize-images.mjs`. I need originals; see open question 4.

---

## 6. ComfyUI generation plan (for you to run)

**Pipeline (fits your installed models):**
1. **Keyframes:** FLUX.2 Klein 9B (GGUF) at **1280×720**. 4–6 seeds each, pick the best. Z-Image Turbo is the fallback.
2. **Consistency:** Qwen-Image-Edit 2511 + Lightning 4-step turns keyframe K1 into K2 and K3 ("move camera closer…"). The architecture, materials and palette stay identical.
3. **Motion:** **Wan 2.2 I2V A14B** (High+Low Q4_K_M GGUF via ComfyUI-GGUF) through the **first–last-frame** node (`WanFirstLastFrameToVideo`) with the `…lightx2v_4step_1022` LoRAs at 1.0.
   Settings: **4 steps** (high 0–2 → low 2–4), **CFG 1.0**, euler / simple, shift 5, **81 frames, 16 fps**. Run **832×480 drafts first**, then 1280×720 finals. 3 takes per segment.
4. **Join + smooth:** drop the duplicated join frame, then RIFE ×2 (frame-interpolation pack) to 32 fps.
5. **Upscale (optional):** SeedVR2 3B to 1920×1080. If it's too slow or out of memory on 16 GB VRAM / 16 GB RAM, ship 720p. Soft, dark footage plus the CSS grain holds up well.
6. Export a PNG sequence or ProRes master, and I run the encode script.

**Practical notes:** use 16 GB system RAM with a ≥32 GB pagefile, close other apps, and free memory between the keyframe and video stages. ComfyUI core is outdated (v0.45 → v0.49.3), so update it before starting. comfy-cli couldn't detect your GPU backend, so the first draft render tells us whether 720p is practical.
*Option:* this session has a ComfyUI connector. If you launch ComfyUI and say so, I can queue these jobs myself. By default I don't, and I hand you the prompts.

**Shared style anchor** (append to every keyframe prompt):
> cinematic film still, ultra-dark futurist architecture, black glass and polished obsidian, deep midnight-navy shadows, a single razor-thin electric-blue light line, faint cyan rim reflections, volumetric haze, fine floating dust particles, wet mirror-like floor, low-key lighting, high dynamic range, ARRI Alexa 35, 24mm lens, symmetrical one-point perspective, restrained, minimal, photoreal, no people, no text, no logos, no screens

**Wan negative prompt:**
> text, watermark, logo, subtitles, people, faces, hands, neon signs, cyberpunk clutter, bright saturated colours, flicker, jitter, morphing or warping architecture, melting geometry, fast camera, shaky camera, zoom burst, scene cut, low quality, blurry, compression artifacts, overexposed

### HERO
- **K1 (wide):** *A colossal dark architectural atrium seen from floor level, monumental black-glass monoliths rising into darkness on both sides like a cathedral, a single thin electric-blue light line runs down the centre of the polished black floor toward a distant tall vertical portal of soft blue-white light at the vanishing point, faint cyan reflections ripple across the wet floor, slow light shafts from high above cut through layered haze, tiny luminous particles suspended in the air, the left 40% of the frame dark and quiet with little detail, vast negative space,* + style anchor
- **K2 (edit of K1):** *Move the camera forward halfway down the atrium toward the portal. The portal is larger and brighter, the monoliths pass closer on both sides, more blue light reflects on the floor. Keep the identical architecture, materials, lighting, colour palette and camera height.*
- **K3 (edit of K2):** *Move the camera forward to just before the portal. The tall portal of blue-white light fills the centre third of the frame, its glow spilling across the black glass walls and wet floor, haze strongly lit. Keep the identical style and palette.*
- **Motion A (K1→K2):** *Slow, steady cinematic dolly forward along the glowing blue floor line through the vast dark atrium, constant camera height, perfectly smooth gimbal motion, particles drift slowly upward, haze swirls gently, reflections glide across the wet floor, the distant portal brightens slightly. Architecture stays rigid and stable.*
- **Motion B (K2→K3):** *The camera continues the same slow, smooth dolly toward the portal of light, the light intensifies and blooms softly, haze glows brighter, particles catch the light, black glass walls slide past on both sides. Stable geometry, one continuous shot.*

### AUTOMATION (02→03)
- **K1:** *A vast abstract digital architecture seen from a high three-quarter angle: an endless grid of dark glass panels arranged like a city-sized circuit board, thin electric-blue light pulses travelling along orthogonal channels between square nodes, a few nodes glowing faint cyan where signals arrive, shallow depth of field, volumetric haze over the grid,* + style anchor
- **K2 (edit):** *Camera lower and closer to the grid surface, channels and nodes larger in frame, more pulses visible branching at junctions; identical style.*
- **Motion:** *The camera descends and glides forward over the glass grid, light pulses race along the channels and split at junctions, nodes light up softly in sequence, smooth continuous motion, rigid geometry.*

### CLOSING (07)
- **K1:** *A long, dark colonnade of tall black stone and glass pillars receding into depth, at its far end an open doorway of blue-white light, a thin electric-blue light line on the reflective floor leads to it, gentle haze, rays of light spill through the doorway across the floor, horizon in the upper third, lower half dark reflective floor, calm and hopeful,* + style anchor
- **K2 (edit):** *Camera much closer to the doorway, the light opening wider and filling the upper centre; identical style.*
- **Motion:** *Slow forward camera move through the colonnade toward the bright doorway, the light gradually opens and warms the haze, pillars pass steadily on both sides, calm, smooth, one continuous shot.*

**Optional:** native **9:16 portrait** renders of K1/K2 (720×1280) for the hero and closing, for better mobile framing than a crop. That's 2 extra Wan runs.

---

## 7. Pexels plan

**Licence check for each clip:** the Pexels licence allows free commercial use and modification, with attribution optional. It does not allow implying endorsement by the people or brands shown, or reselling unaltered copies. I'll **reject** clips with identifiable faces, readable brand signage or logos, text overlays, or visible watermarks. I'll record the URL, creator and date in the manifest. Selection criteria: **≥1080p (4K preferred for crop room), ≥8s, slow and steady drone/gimbal move, blue hour or night, cool white balance, no hard cuts.**

| Use | Search terms (in priority order) |
|---|---|
| **`experience.mp4`** (transition, required) | "aerial city night skyscrapers slow", "drone flying toward glass skyscraper night", "blue hour city aerial", "glass building facade night reflection", "modern architecture looking up night", "business district aerial dusk", "city lights aerial slow motion" |
| Fallback for `closing.mp4` if generation fails | "dark corridor light at the end", "architecture colonnade night", "concrete hallway light minimal" |
| Optional still for §05 "Understand" backdrop (dimmed, duotone navy, very low contrast) | "office at night blurred lights", "empty modern office night", "whiteboard planning out of focus" |

**Grade to palette** (starting chain, tuned per clip):
`-vf "hqdn3d=1.5:1.5:4:4,eq=contrast=1.06:brightness=-0.04:saturation=0.8,colorbalance=rs=-0.05:bs=0.07:rm=-0.03:bm=0.05,curves=master='0/0 0.2/0.12 0.7/0.66 1/0.94'"`

I'll show you the shortlist (links plus a frame each) and **won't download anything until you approve it.**

---

## 8. GSAP strategy: no technique repeats as the main device

| Section | Main devices | Scrub? | Reversible |
|---|---|---|---|
| 01 Hero | pin · **video scrub via proxy** · SplitText char masks · clip-path wipe (title) · line masks · 3-layer parallax · bloom hand-off | yes (master TL) | yes |
| 02 Intro | pin · **word-split separation** · clip-path aperture image stack · line reveals · DrawSVG signal line | yes | yes |
| 02→03 | **video scrub** transition | yes | yes |
| 03 Capabilities | pin · labelled stepped TL · **MotionPath pulse** · DrawSVG edges · node focus · masked panel swap · gentle label snap | yes | yes |
| 03→04 | node → `clip-path: circle()` expansion | yes | yes |
| 04 Work | **stacked-deck** pin (pinSpacing:false) · aperture + scale-down scrub · multi-depth parallax · **horizontal pinned track** with `containerAnimation` · velocity skew · **Flip** lightbox · tilt/quickTo hovers | mixed | yes |
| 05 Process | pin · **MorphSVG line** across 4 shapes · odometer numerals · masks | yes | yes |
| 05→06 | **video scrub** (Pexels) | yes | yes |
| 06 Experience | sticky year + odometer · DrawSVG rail · `toggleActions: "play none none reverse"` entries · sibling-dim hover | no (calm reading) | yes |
| 07 Contact | pin · **video scrub** · kinetic word · magnetic CTA · copy micro-interaction · footer curtain | yes | yes |

Shared rules: animate only `transform`, `opacity` and `clip-path`. Never animate blur, width/height or top/left on large elements. `autoAlpha` keeps hidden things un-focusable. `force3D` is used during tweens and released afterwards.

---

## 9. Performance, responsive and accessibility

**Budgets:** initial JS ≤120 KB gz (React ~45, GSAP+plugins ~50, Lenis ~4, app ~20). **LCP ≤2.5s** (the hero poster is the LCP). CLS <0.05. INP <200ms. Hero video desktop ≤6 MB, fetched **after** the poster paints and on idle. **Never more than one large video in flight or decoding.**

**Loading:** AVIF/WebP `srcset` + `sizes`, with width and height set on every `<img>`. `loading="lazy"` everywhere except the hero poster. Fonts are subset Latin with `font-display: swap` and the display face preloaded. Media goes through the `MediaManager`. Videos are versioned (`hero.v1.mp4`) and served with `Cache-Control: public, max-age=31536000, immutable` via `vercel.json`.

**Tiers:**

| | Desktop ≥1024 | Tablet 768–1023 | Mobile <768 | Reduced motion / Save-Data |
|---|---|---|---|---|
| Hero | 250vh pin, 1080p scrub, particles | 180vh pin, 720p scrub, no particles | **no pin**: autoplay 9:16 loop + time-based text intro, `100svh` | poster + 200ms opacity fades |
| Capabilities | pinned graph | pinned, no camera moves | vertical workflow list with a drawn rail | static list |
| Work | deck + horizontal pin | deck; archive = swipe | stacked reveals; archive = scroll-snap carousel | static grid |
| Process | 400vh MorphSVG | 250vh | 4 steps, each line drawn on enter | static shapes |
| Transitions | video scrubs | video scrubs (720p) | posters | posters |
| Smooth scroll | Lenis | native | native | native |

**Accessibility:** a skip link. Landmarks (`header/nav/main/section[aria-labelledby]/footer`), one `h1`, headings in order. A visible 2px `--electric` focus ring with 2px offset. Fully keyboard-operable nav, mobile menu (focus trap, Esc) and lightbox.
**Focus inside pinned sections:** when a CTA receives focus, the page scrolls to the timeline label where it is visible, so you never tab onto something invisible.
A **"Pause motion" toggle** in the nav (WCAG 2.2.2) stops loops and particles and swaps scrubs for posters. All decorative video is `aria-hidden` and muted, with posters as fallback. Every screenshot gets descriptive alt text. The single bloom stays well under the flash thresholds (WCAG 2.3.1). Contrast is AA.

**Testing tools I have:** the in-app browser for localhost (desktop, tablet and mobile emulation), your Chrome, a Lighthouse CLI against `vite preview`, and console/network inspection.
**Limitation:** I can't run Safari or iOS here. I'll give you a Vercel preview link to check on your phone.

---

## 10. Milestones

- [x] **Stage 1: Research & plan.** This document. ⇒ *Your approval + answers to the open questions.*
- [x] **Stage 2: Foundation.** Scaffold Vite/React/TS; GSAP + ScrollTrigger + Lenis provider with matchMedia tiers; tokens, type scale, globals; Nav + MobileMenu + SignalRail + Footer + SkipLink + MotionToggle; Section, MaskedText, ResponsiveImage, MagneticButton; FFmpeg **frame-counter placeholder videos** and labelled posters; `assets.json` + `check-assets`; `vercel.json`.
  *Done when:* build and typecheck pass, there are no console errors, keyboard-only nav works, reduced-motion is verified, and Lighthouse a11y ≥95 on the skeleton.
- [x] **Stage 3: Hero (gate).** _Approved 2026-12-22 on placeholder video; real hero.mp4 swap still pending._ `ScrubVideo` + hero master timeline. Tested in the browser for forward and reverse scrolling, fast flicks, nav jumps, resize and orientation changes, hidden tabs, a simulated 404 (poster fallback), and the tablet and mobile paths. I measure seek latency per GOP setting. Then I swap in your real `hero.mp4`. *Stops here for your sign-off.*
- [ ] **Stage 4: Remaining sections** with the real content: Intro, automation transition, Capabilities, Work (featured + archive + lightbox), Process, experience transition, Experience, Contact. This needs the asset access and content answers.
- [ ] **Stage 5: Polish.** Timing and easing pass, typographic detail (balance/pretty, optical sizes, widows), hover states, layering and contrast audit. Decide on snap and Three.js.
- [ ] **Stage 6: QA.** 1920/1440/1280 desktop, 1024/768 tablet (both orientations), 414/390/375 mobile. Reverse scroll everywhere, video failure, keyboard-only run, console clean, Lighthouse (performance / a11y / best practices). Issues get fixed, not just listed.
- [ ] **Stage 7: Deploy.** A **new** Vercel project/preview first (your current site stays live). Then the README with environment requirements (Node ≥20.19, FFmpeg for the asset scripts), build and deploy steps, and the final asset checklist. I swap the domain only on your OK.

---

## Open questions (none block Stage 2)

1. **Experience data:** Outsourced Doers start date, Nov or Sept 2024? Jacinto & Lirio title, Website Admin Intern or E-Commerce Intern?
2. **Client names:** may the site name NYC Pain MD / Aesthetics21, Outsourced Doers, Jacinto & Lirio and the project clients, or keep them generic like your current site?
3. **Extra roles:** include Freelance Graphic Designer (2021–) and AI Video & Animation Producer (2026–) as an "ongoing practice" track?
4. **Originals:** is your current site's source on this machine or GitHub? For the Drive files, will you download the folder into the project, or approve me downloading the specific files on the shortlist?
5. **Selected Work shortlist (§4):** approve, swap or cut F1–F6 and the archive picks. Confirm leaving out the celebrity/anime edits, and say whether Nike/Adidas should be cut or labelled as concept work.
6. **ComfyUI:** hand-off prompts (default), or I queue jobs after you launch ComfyUI?
7. **Social links:** any verified URLs (LinkedIn, OnlineJobs.ph profile, etc.)?
8. **Contact:** `mailto` + copy (default), or a native form posting to your own GoHighLevel webhook (your own automation, used live on your site)?
