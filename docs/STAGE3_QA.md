# Stage 3: hero QA log (2026-12-22)

Tested in the in-app browser against the frame-counter placeholders.

| Check | Result |
|---|---|
| Desktop 1440×900: pinned 250vh, 1080p scrub, particles | pass |
| Frame accuracy forward + reverse (9 positions) | within 1 frame (only at exact frame boundaries) |
| Text phases A–D follow scroll, reverse cleanly | pass |
| Fast flick top→end / end→top | settles in ~0.4 s |
| Nav jump through the pin, rail jump back to top | pass (fixed: pinned target measured from its pin-spacer) |
| Reload part-way down | pass (fixed: intro skipped before scroll timeline records start values) |
| Resize 1440→1100 mid-scene | pin length and line splits rebuilt, frame correct |
| Keyboard Tab to a not-yet-revealed CTA | scene jumps to 90%, CTA visible with focus ring |
| Video missing (renamed file) | poster fallback, text scene unaffected |
| Tablet 768×1024 | 180vh pin, 720p scrub, no particles |
| Mobile 375×812 | no pin, 9:16 loop autoplays, time-based intro |
| Pause motion | poster only, all text static and visible |
| Dev hooks (`__motion`, `__hero`, `?heroSrc=`) | absent from production bundle |

## Seek cost by keyframe spacing (1080p, detailed fractal zoom, CRF 23, no B-frames)

| GOP | avg seek | worst seek | flick settle | file |
|---|---|---|---|---|
| 4 | 3.9 ms | 40 ms | 426 ms | 29.1 MB* |
| **8 (chosen)** | **5.4 ms** | **50 ms** | **435 ms** | **25.9 MB*** |
| 16 | 11.2 ms | 61 ms | 491 ms | 24.3 MB* |
| 32 | 19.4 ms | 98 ms | 577 ms | 23.5 MB* |

\* The fractal is a worst case for file size; real renders with the scrub preset's denoise target ≤6 MB.
Average lag behind the scroll target is ~6 frames by design (scrub 0.6 + playhead smoothing 0.3).

Not covered here: real Safari/iOS (needs a preview deployment), real touch devices,
OS-level reduced motion (code path written, not toggled in this browser).
