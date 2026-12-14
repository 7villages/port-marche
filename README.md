# Port Marché — public build

The deployable version of **Port Marché — by Top1 Energy**: a bilingual (FR default / EN) marketplace for containers en route to ports **worldwide — based in West Africa** (the 10 West African ports are the featured base; any other port in the world can be posted by name + country), with peer-to-peer delivery, user accounts, trust levels, a Port News wall, teaser listings with a membership paywall, featured promotions, a Sell-Fast boost, and a Buyer-Finding Service tier.

Zero dependencies — plain Node.js (>= 22) with the built-in SQLite. No build step.

## Run locally

```bash
node server.js            # http://localhost:3000
PORT=8080 ADMIN_KEY=choose-a-secret node server.js
```

- `DATA_DIR` — where `portmarche.db` lives (default `./data`). Point it at a persistent disk/volume in production.
- `ADMIN_KEY` — secret key for the owner admin page at `/admin` (Port News posting, membership/promotion/boost/service activation). If unset, admin actions are disabled.

## What's inside

- **Listings (teasers in public):** what it is, port, J-n arrival countdown, headline price. Full contents, cost breakdown (weight/freight) and seller WhatsApp are served **only** to the owner or an active member — the server never sends locked fields to non-members.
- **Membership:** free account; **first year of full access FREE** from sign-up (`free_until`), then **$1 every 6 months** (`membership_until`).
- **Featured promotion:** $15/year regular, **$5/year launch promotion** (`featured_until` on the listing, sorts first, "Featured" badge).
- **Sell-Fast bonus:** $2 one-time per listing (`boosted` flag, badge + better placement, flagged to admin).
- **Buyer-Finding Service:** $15 every 6 months (`service_until` on the account). Admin view lists active members, their profile answers ("What kind of business do you do?", "What do you need?") and their live listings.
- **Delivery:** transporter offers + delivery requests between any ports (base 10 or any port worldwide by name + country); contacts gated like listings.
- **Port Auctions:** the ports' own sales, shown in full, linking to each port's official site. The West African ports are the base; other ports post through the same flow — nothing is hard-limited to the base list.
- **Port News:** public wall; posting is admin-only via `/admin`.
- **Accounts:** free sign-up with FULL real information enforced (full first+last name, full phone with country code, year business started). Passwords hashed with scrypt; cookie sessions. Guests can still post with name + WhatsApp ("My listings" via a browser token).
- **Trust levels:** Member / Silver / Gold / Platinum from years in business + account age + platform activity + deal feedback.
- **Deal feedback:** signed-in users rate each other (1–5 + comment) after a deal; shown on profiles/cards and counted in trust levels.
- **Policy (FR/EN)** is shown at sign-up, in every posting flow, and in the footer: Port Marché only connects people; deals are strictly between users.

## Payments — NOT wired yet

All checkout endpoints (`/api/membership/checkout`, `/api/listings/:id/promote`, `/api/listings/:id/boost`, `/api/service/checkout`) return `501 payments_not_configured` on purpose. To switch payments on, the owner must:

1. Create his own account at a payment provider (e.g. **Stripe**) — this needs his business/banking details, so only he can do it.
2. Provide the provider's secret key as a server env var (e.g. `STRIPE_SECRET_KEY`) — never commit it to this repo.
3. A developer then wires those four endpoints to the provider's checkout and a webhook that calls the existing activation logic (the same updates the `/api/admin/*` routes perform).

Until then, the owner collects payment any other way (e.g. WhatsApp / in person) and activates from `/admin`.

## Deploy (free tier)

- **Fly.io** (recommended — persistent volume for SQLite): `fly launch`, create volume `pm_data` (see `fly.toml`), `fly secrets set ADMIN_KEY=...`, `fly deploy`. Note: Fly's free allowances have changed over time and new accounts may be asked for a card.
- **Render** (blueprint in `render.yaml`): free web service works, but the free filesystem is **ephemeral** — the SQLite DB resets on restart/redeploy, and the service sleeps when idle. Use a paid disk or an external DB for durable data.
- **Any VPS / Node host:** `node server.js` behind a reverse proxy, `DATA_DIR` on a backed-up disk.

## Point portmarche.com at the host (later step)

At GoDaddy DNS for `portmarche.com`:

- **Fly.io:** `A` record `@` → the IPv4 Fly gives the app, `AAAA` record `@` → the IPv6 (both shown by `fly ips list`); `www` → `CNAME` to the app's `*.fly.dev` hostname. Then `fly certs add portmarche.com` and `fly certs add www.portmarche.com`.
- **Render:** `www` → `CNAME` to the app's `*.onrender.com` hostname; apex `@` → `A` record `216.24.57.1` (Render's published apex IP) — then add both domains in Render's Custom Domains settings.
- After DNS propagates, the host issues free HTTPS certificates automatically.
