# Studio

One-page site for the build studio: AI builds, AI code audit & rescue, and launch packs.

Live: https://rahaman786mys.github.io/studio/

## What is unusual about this site

- **Live proof engine** — on load, the page reads public RPCs and GitHub from the visitor's browser and verifies the claims on the spot: Pentaseal and Envel contracts + PSEAL supply on BSC testnet, AutoResolve program account on Solana devnet, LatchGuard account on NEAR testnet, public repo count on GitHub. If a public endpoint is down it says so; no fake numbers.
- **Playable sealed round** — an in-browser simulation of the Pentaseal top-5, fifth-price uniform auction: 8 bidders, 5 lots, hidden bids, clearing price + winner indices revealed.
- **60-second brief builder** — pick offer + scope, type notes/deadline; the page writes `brief.md`, a fixed quote, a `mailto:` link, and a prompt to hand to an AI agent.
- **Agent-readable layer** — [`llms.txt`](llms.txt) and [`agent.json`](agent.json) plus JSON-LD so an agent can read the offers, prices and proof links and draft the email itself.

## Files

- `index.html` — the site (no build step, no dependencies; Google Fonts with system fallback)
- `llms.txt`, `agent.json` — agent-readable offers, prices, proof links
- `favicon.svg`, `og.png` — icon and social preview
- `robots.txt`, `sitemap.xml` — crawlers

Contact: rhmnac@gmail.com
