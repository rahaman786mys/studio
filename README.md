# Studio

One-page site for the build studio: AI builds, AI code audit and rescue, and launch packs.

Live: https://rahaman786mys.github.io/studio/

## Design

Redesigned with **Hallmark** (theme: Cobalt, dealt 2/3, redesign: full) and audited with **Unslop**. The stylesheet opens with the Hallmark stamp and pre-emit critique, then imports the deterministic base rules (`base.css`) and theme tokens (`tokens.css`). All colour and type references go through tokens.

- **Hallmark** `sloplint --render --kept`: 0 FAIL, 0 REFLEX, 0 WARN; 44/44 links, 1/1 fields, 24/24 script hooks kept
- **Taste Skill** `look.mjs --kind site --full` reviewed at 1440, 1024, 768, 390 and 320; its notes drove the shorter hero, faster opening and larger proof text
- **Hairline** (`@lucasmarkes/hairline`, MIT, vendored at `vendor/hairline.js`): the pointer-reactive isometric `rebuild` figure in the depth section

## What is unusual about the site

- **Live proof engine** in the hero: reads BSC testnet, Base Sepolia, Solana devnet, NEAR testnet and GitHub from the visitor's browser and verifies seven claims on the spot (Pentaseal launcher and PSEAL supply, Envel contract, AutoResolve program account, LatchGuard account, SplitGuard chain and block, Dark Foundry repo, public repo count). If an endpoint is down it says so.
- **Playable sealed round** (the single graphite band): in-browser simulation of the Pentaseal top-5, fifth-price uniform auction with 8 bidders and 5 lots.
- **Scope scanner**: paste a client message or job post; a local keyword matcher picks the offer, the scope and the fixed price, then writes it into the brief.
- **60-second brief builder**: pick offer and scope, type notes and deadline; the page writes `brief.md`, a fixed quote, a `mailto:` link and a prompt for the client's AI agent.
- **Repository directory**: all 18 public project repos with a Repo link plus a Live site or Film link where one exists, and the two reference forks.
- **Dark mode**: every token re-derived for dark (`[data-mode="dark"]` + `prefers-color-scheme` fallback, hue fixed, elevation lighter, shadows off), toggle in the nav persisted to localStorage with a pre-paint script so it never flashes; the ASCII field and Hairline figure re-read the palette.
- **Agent-readable layer**: [`llms.txt`](llms.txt) and [`agent.json`](agent.json) plus JSON-LD.
- **3D ASCII field** on the hero canvas: a projected terrain of glyphs (68 ? 26 grid, perspective camera, height-sorted) where raw waves on the left resolve into a flat lattice on the right; pointer lens lifts and brightens cells, yaw follows pointer and scroll, 30fps, pauses off-screen, one static frame under reduced motion, dot-grid fallback without script. A soft text-zone mask keeps the headline readable.
- **3D card flip** in the sealed round: each bid card rotates on Y (single face, content swaps at the midpoint) to reveal winner or outbid, with a staggered flash of proof rows as each live read resolves.
- **Data ticker** inside the facts band: real contract, chain and account identifiers scroll in mono, pause on hover, static wrapped list under reduced motion.

## Files

- `index.html` the page
- `site.css` page stylesheet (Hallmark stamp first)
- `tokens.css`, `base.css` Cobalt theme tokens and shared base rules
- `vendor/hairline.js`, `vendor/hairline.LICENSE` Hairline figure runtime (MIT)
- `llms.txt`, `agent.json` agent-readable offers, prices, proof links
- `favicon.svg`, `og.png`, `robots.txt`, `sitemap.xml`

Contact: rhmnac@gmail.com
