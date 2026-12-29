# Edoardo Vincenzi · Portfolio

[Visit the portfolio](https://www.edoardovincenzi.com) · [Try the trading simulator](https://www.edoardovincenzi.com/#trading) · [LinkedIn](https://www.linkedin.com/in/edoardo-vincenzi/)

I’m a senior frontend engineer based near Verona, Italy. Most of my client work lives in private repositories. I built five small demos so you can try the interactions, inspect the code and see how I approach frontend problems.

<a href="https://www.edoardovincenzi.com"><img src="https://github.com/user-attachments/assets/a6bbdccf-e74a-4b88-a60a-504f3f610735" width="71%" alt="Desktop portfolio with oversized typography, contact links and an introduction to my frontend work" /></a> <a href="https://www.edoardovincenzi.com"><img src="https://github.com/user-attachments/assets/67518517-18ad-4e76-9fc0-77afab63b7d4" width="27%" alt="Mobile layout with the navigation collapsed and introduction stacked below the contact links" /></a>

## What happens to an order when the connection drops?

In the original trading simulator, I used retries and API checks to reconcile missed events with the order history. This [interactive demo](https://www.edoardovincenzi.com/#trading) simulates the same problem locally. You can reproduce a failure without a server or a trading account.

Start the prices, cut the connection, send an order and reconnect. The yellow line shows the prices you missed. The dot marks the order you placed while offline.

[![Trading demo after reconnecting, with 31 recovered prices and one reconciled order](https://github.com/user-attachments/assets/7528c8aa-6c79-4842-9f7f-0b1a83fe723d)](https://www.edoardovincenzi.com/#trading)

```mermaid
stateDiagram-v2
    online --> offline : Connection lost
    offline --> recovering : Reconnect
    recovering --> online : Gap filled
```

**Reconnecting and catching up are separate steps.** The [TypeScript reducer](lib/feed.ts) keeps track of how far recovery has progressed. An order stays pending until recovery reaches the point where it was placed.

The [React component](components/TradingDemo.tsx) draws the chart on Canvas. Keeping the state transitions separate lets me [test the recovery logic](lib/feed.test.mjs) without mounting React, drawing a chart or waiting for a real connection to fail.

## Four more demos

| Project | Try it | Source |
| --- | --- | --- |
| [Toduba](https://www.edoardovincenzi.com/#toduba) | Switch between the original layouts and a shared architecture across three apps. | [Before and after](components/TodubaDemo.tsx) |
| [Red Software](https://www.edoardovincenzi.com/#red) | Step through an insurance claim and see which role takes the lead at each stage. | [Claim workflow](components/RedDemo.tsx) |
| [MeApp](https://www.edoardovincenzi.com/#meapp) | Send a garment and watch the collection center’s pickup count change. | [Collection flow](components/MeappDemo.tsx) |
| [Mom](https://www.edoardovincenzi.com/#mom) | Adjust the monthly deposit and duration to compare contributions with projected growth. | [Projection calculator](components/MomDemo.tsx) |

## Running locally

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 and next-intl. Use Node.js 24 and pnpm to run the site and the standalone feed checks.

```sh
pnpm install
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The [trading demo](http://localhost:3000/#trading) runs in the browser.

| Command | Purpose |
| --- | --- |
| `node lib/feed.test.mjs` | Check order recovery, autoplay and price interpolation |
| `pnpm lint` | Run ESLint |
| `pnpm build` | Create the production build |
| `pnpm start` | Serve the production build locally |

## Production security checks

The localized homepage is already rendered per request. `proxy.ts` uses that request to issue a fresh CSP nonce for Next.js hydration and Lite Analytics. Static routes and assets keep their existing caching. The strict policy applies to production builds; `next dev` uses the common headers in `next.config.ts`.

Run `pnpm build` and `pnpm start`, then run:

```bash
SECURITY_TEST_URL=http://localhost:3000 node --test lib/*.test.mjs
```

Set `CSP_REPORT_ONLY=1` when starting a production-like server to preview the nonce policy and Trusted Types in browser DevTools. The common policy stays enforced. Trusted Types currently reports a `next/script` URL assignment for Lite Analytics. No report collector is configured.

The Lite Analytics tag in `app/page.tsx` pins the vendor script with SHA-384 SRI. If the vendor updates `lite.js`, browsers block the tracker until the new bytes are reviewed and the pin is updated. Next.js also attaches build-time SRI to supported Turbopack script tags.

Vercel handles HTTPS redirects and HSTS for the custom domains. Keep HTTPS redirects in place and verify headers on a preview before deploying; the Vercel Toolbar can conflict with the production CSP, so disable it for that check. If moving to a different host, configure HTTPS redirects and HSTS at the TLS edge.
