# Studio

One-page site for the build studio: AI builds, AI code audit and rescue, and launch packs.

Live: https://rahaman786mys.github.io/studio/

## Design

Redesigned with **Hallmark** (theme: Cobalt, dealt 2/3, redesign: full) and audited with **Unslop**. The stylesheet opens with the Hallmark stamp and pre-emit critique, then imports the deterministic base rules (`base.css`) and theme tokens (`tokens.css`). All colour and type references go through tokens.

- **Hallmark** `sloplint --render --kept`: 0 FAIL, 0 REFLEX, 0 WARN; 44/44 links, 1/1 fields, 24/24 script hooks kept
- **Taste Skill** `look.mjs --kind site --full` reviewed at 1440, 1024, 768, 390 and 320; its notes drove the shorter hero, faster opening and larger proof text
- **Hairline** (`@lucasmarkes/hairline`, MIT, vendored at `vendor/hairline.js`): the pointer-reactive isometric `rebuild` figure in the depth section
- **Elaya Design** `landing-page-design` and `redesign-existing-projects` (saved in `C:\Users\rhmna\design-skills`, installed globally): weighted easing, IntersectionObserver reveals, transform/opacity-only motion, 32px rise on entry, full reduced-motion fallbacks

## What is unusual about the site

- **Live proof engine** in the hero: reads BSC testnet, Base Sepolia, Solana devnet, NEAR testnet, ungh.cc (GitHub) from the visitor's browser and verifies seven claims on the spot (Pentaseal launcher and PSEAL supply, Envel contract, AutoResolve program account, LatchGuard account, SplitGuard chain and block, Dark Foundry repo, Afterimage repo). If an endpoint is down it says so.
- **Playable sealed round** (the single graphite band): in-browser simulation of the Pentaseal top-5, fifth-price uniform auction with 8 bidders and 5 lots.
- **Scope scanner**: paste a client message or job post; a local keyword matcher picks the offer, the scope and the fixed price, then writes it into the brief.
- **60-second brief builder**: pick offer and scope, type notes and deadline; the page writes `brief.md`, a fixed quote, a `mailto:` link and a prompt for the client's AI agent.
- **Repository directory**: all 18 public project repos with a Repo link plus a Live site or Film link where one exists, and the two reference forks.
- **Dark mode**: every token re-derived for dark (`[data-mode="dark"]` + `prefers-color-scheme` fallback, hue fixed, elevation lighter, shadows off), toggle in the nav persisted to localStorage with a pre-paint script so it never flashes; both canvases, the ticker and Hairline re-read the palette.
- **Agent-readable layer**: [`llms.txt`](llms.txt) and [`agent.json`](agent.json) plus JSON-LD.
- **3D hero scene**: a projected terrain of glyphs (78 x 30 grid, perspective camera, height-sorted) where raw waves on the left resolve into a flat lattice on the right, orbiting three tilted 3D rings with travelling nodes, plus a pointer lens and parallax yaw; 30fps, pauses off-screen, one static frame under reduced motion, dot-grid fallback without script. A text-zone mask keeps the headline readable.
- **3D sealed chamber**: the demo band sits over a second canvas with a perspective grid floor, three rotating wireframe rings, orbital nodes and drifting particles, clipped below the section head; the bid cards flip on Y and pop forward in Z on settle, with a scan sweep while encrypting.
- **Settle graphics**: a severity-free clearing ladder (8 bid bars, winners in accent, a dashed P line at the fifth-highest bid) rises in sequence and a stamped seal rotates in beside the result.
- **Motion layer**: scroll progress hairline in the header, word-by-word 3D rise on the hero headline and section heads, staggered IntersectionObserver reveals, pointer-driven 3D tilt on proof, plans and controls (fine pointers only), all skipped under reduced motion.
- **Graphics**: isometric blueprint wireframes on the three offer cards, diamond markers on the process rail, a slowly rotating circular seal badge in contact, accent edge on ledger row hover.
- **Data ticker** inside the facts band: real contract, chain and account identifiers scroll in mono, pause on hover, static wrapped list under reduced motion.

## Files

- `index.html` the page
- `site.css` page stylesheet (Hallmark stamp first)
- `tokens.css`, `base.css` Cobalt theme tokens and shared base rules
- `vendor/hairline.js`, `vendor/hairline.LICENSE` Hairline figure runtime (MIT)
- `llms.txt`, `agent.json` agent-readable offers, prices, proof links
- `favicon.svg`, `og.png`, `robots.txt`, `sitemap.xml`

Contact: rhmnac@gmail.com
