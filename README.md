# Studio

One-page site for the build studio: AI builds, AI code audit and rescue, and launch packs.

Live: https://rahaman786mys.github.io/studio/

## Design

Redesigned with **Hallmark** (theme: Cobalt, dealt 2/3, redesign: full) and audited with **Unslop**. The stylesheet opens with the Hallmark stamp and pre-emit critique, then imports the deterministic base rules (`base.css`) and theme tokens (`tokens.css`). All colour and type references go through tokens.

- **Hallmark** `sloplint --render --kept`: 0 FAIL, 0 REFLEX, 0 WARN; 44/44 links, 1/1 fields, 24/24 script hooks kept
- **Taste Skill** `look.mjs --kind site --full` reviewed at 1440, 1024, 768, 390 and 320; its notes drove the shorter hero, faster opening and larger proof text
- **Hairline** (`@lucasmarkes/hairline`, MIT, vendored at `vendor/hairline.js`): the pointer-reactive isometric `rebuild` figure in the depth section
- **Elaya Design** (`landing-page-design`, `redesign-existing-projects`): weighted easing, transform/opacity-only motion, full reduced-motion stills
- **GSAP 3.15.1** (core, ScrollTrigger, SplitText, CustomEase; vendored at `vendor/gsap/`): scroll reveals, masked word headings, scroll-scrubbed process rail, quickTo pointer tilt, scanner beam, settle timeline
- **Three.js r188** (MIT, bundled from `src/scenes.js` to `vendor/scenes.js` with esbuild): real WebGL hero core and sealed-round chamber
- **MengTo Skills** (`webgl-3d-object`, `add-mouse-driven-orbit`, `build-wireframe-scan-reveal`, `masked-reveal`, `project-scan-ui`, `scroll-progress-timeline`, `build-awwwards-quality-sites`) and **ThreeUI** reference (`@designcodeio/threeui`, orbital constellation field): shaped the 3D stages, damped pointer orbit, masked headings, scan rail and process fill

## What is unusual about the site

- **Live proof engine** in the hero: reads BSC testnet, Base Sepolia, Solana devnet, NEAR testnet, ungh.cc (GitHub) from the visitor's browser and verifies seven claims on the spot (Pentaseal launcher and PSEAL supply, Envel contract, AutoResolve program account, LatchGuard account, SplitGuard chain and block, Dark Foundry repo, Afterimage repo). If an endpoint is down it says so.
- **Hero sealed core (WebGL)**: a faceted PBR icosahedron with clearcoat inside a wire geodesic cage, three tilted orbit rings with travelling nodes and a 520-point constellation. Pointer position feeds a damped orbit split across camera translation, look-at and object rotations. Pauses offscreen or hidden, caps DPR at 2, renders a designed still under reduced motion, re-reads theme tokens, and falls back to an inline SVG poster when WebGL2 is missing.
- **ASCII field** on the hero canvas: a projected terrain of glyphs (78 x 30 grid) where raw waves on the left resolve into a flat lattice on the right, plus three 2D orbit rings around the proof panel; pointer lens lifts cells, yaw follows pointer and scroll, 30fps, static frame under reduced motion.
- **Sealed round chamber (WebGL)**: the graphite band sits over a second Three.js scene: dark PBR core, wire cage, three orbit rings, additively blended constellation, floor grid, damped pointer orbit. Content stays above the canvas, all readable.
- **Playable sealed round**: in-browser simulation of the Pentaseal top-5, fifth-price uniform auction with 8 bidders and 5 lots. Bid cards flip on Y and pop forward in Z on settle; a GSAP timeline grows the 8-bar clearing ladder, reveals the result lines and stamps the circular seal.
- **GSAP motion system**: SplitText word-by-word 3D rise for the hero headline, masked word reveals for section headings, ScrollTrigger.batch rises for blocks, scroll progress hairline in the header, scrub-filled process rail with active steps, and smooth quickTo 3D tilt on proof, plans and controls (fine pointers only). All under `gsap.matchMedia()` and skipped entirely for reduced motion; a WAAPI fallback runs if GSAP fails to load.
- **Scope scanner with rail**: paste a client message or job post; a local keyword matcher picks the offer, the scope and the fixed price, while a GSAP-driven laser beam sweeps a thin scan rail under the note.
- **60-second brief builder**: pick offer and scope, type notes and deadline; the page writes `brief.md`, a fixed quote, a `mailto:` link and a prompt for the client's AI agent.
- **Repository directory**: all 18 public project repos with a Repo link plus a Live site or Film link where one exists, and the two reference forks.
- **Dark mode**: every token re-derived for dark (`[data-mode="dark"]` + `prefers-color-scheme` fallback, hue fixed, elevation lighter, shadows off), toggle in the nav persisted to localStorage with a pre-paint script so it never flashes; both WebGL scenes, the ASCII field, ticker, Hairline figure and GSAP reveals re-read the palette.
- **Agent-readable layer**: [`llms.txt`](llms.txt) and [`agent.json`](agent.json) plus JSON-LD.
- **Graphics**: isometric blueprint wireframes on the three offer cards, diamond markers on the process rail, a slowly rotating circular seal badge in contact, accent edge on ledger row hover, and a data ticker in the facts band.

## Files

- `index.html` the page
- `site.css` page stylesheet (Hallmark stamp first)
- `tokens.css`, `base.css` Cobalt theme tokens and shared base rules
- `src/scenes.js` source for both Three.js scenes
- `vendor/scenes.js` bundled Three.js r188 + scenes (esbuild, ~573 KB raw / 144 KB gzip)
- `vendor/gsap/` GSAP core, ScrollTrigger, SplitText, CustomEase (see `LICENSE.txt`)
- `vendor/hairline.js`, `vendor/hairline.LICENSE` Hairline figure runtime (MIT)
- `vendor/THREE.LICENSE` Three.js MIT licence
- `llms.txt`, `agent.json` agent-readable offers, prices, proof links
- `favicon.svg`, `og.png`, `robots.txt`, `sitemap.xml`

Rebuild the scene bundle after editing `src/scenes.js` (with `three@0.188.0` and `esbuild` installed):

```sh
esbuild src/scenes.js --bundle --minify --format=esm --outfile=vendor/scenes.js --legal-comments=inline
```

Contact: rhmnac@gmail.com
