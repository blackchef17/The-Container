# The Container: ordering website (Next.js 16 + MongoDB)

Order now / pre-order (discount), delivery by area in Ilorin, pickup, automatic WhatsApp invoice,
order tracking, and a protected Admin page. Payment is done on WhatsApp for now.

## 1. Run it on your computer
```
npm install
cp .env.example .env.local     # then fill in MONGODB_URI (see step 2)
npm run dev                    # http://localhost:3000
```
Admin (development only password: `container123`): **http://localhost:3000/junkyard/the-container/admin**

## 2. MongoDB Atlas (free)
1. Create an account at mongodb.com/atlas, make a free **M0** cluster (pick a region near you).
2. Database Access: create a user with a long random password and the role **readWrite on database `thecontainer`** only (least privilege).
3. Network Access: for Vercel you must allow `0.0.0.0/0` (Vercel has no fixed IP). The long password + TLS protects it. If you host on a VPS with a fixed IP, allow only that IP.
4. Connect > Drivers: copy the connection string into `MONGODB_URI`.
Collections are created automatically: config, orders, images, sessions, rate, audit.

## 3. Admin security (do this before going live)
```
node scripts/setup-admin.js "a long password of 12+ characters"
```
It prints `ADMIN_PASSWORD_HASH` and `ADMIN_TOTP_SECRET`. Put both in your environment variables, and add the TOTP secret to
Google Authenticator or Authy ("enter a setup key"). Sign-in then needs password + 6-digit code.
Never set `ADMIN_PASSWORD` in production. In production, if no admin credentials are set, the admin is simply disabled.

## 4. Deploy (Vercel)
Push to GitHub, import in Vercel, add the environment variables from `.env.example`
(`MONGODB_URI`, `ADMIN_PASSWORD_HASH`, `ADMIN_TOTP_SECRET`). Do NOT set DISABLE_HOURS_CHECK or INSECURE_COOKIES.
Admin address: `https://your-domain/junkyard/the-container/admin`

## Storage: how you keep track
Admin > **Storage & security** shows a live meter (MB used of your limit), how many more orders fit, and warns at 70% and 90%.
- An order is about **0.5 KB** in MongoDB, so the free 512 MB holds hundreds of thousands of orders. At 100 orders a day that is many years.
- Photos are the biggest users of space (each is resized to a square JPEG, max 250 KB, max 60 photos).
- **Download all orders (CSV)** for your own records and accounting, then **delete old orders** (finished ones only), or set
  Settings > "Automatically delete finished orders older than N days".
- If you set a different plan size, change `MONGO_STORAGE_LIMIT_MB`.
- **If the database is ever full or down, customers can still order**: the invoice is still produced and opens WhatsApp. Only the
  copy in your Admin page is missed (the server logs "ORDER NOT SAVED"), and the circuit breaker keeps the site fast.

## Security built in
| Threat | Protection |
|---|---|
| Known framework flaws | Next.js 16.4.6 (patched), `npm audit` = 0 vulnerabilities. Run `npm audit` monthly |
| Finding / guessing the admin | Secret path (also `noindex`), but real security does not rely on it: |
| Password guessing | Rate limit 8 tries / 15 min / IP, slow failures, salted scrypt hash, optional authenticator code (2FA), generic error |
| Stolen session | Random token in an HttpOnly, SameSite=Strict, Secure, `__Host-` cookie; only a hash is stored; 8 hour expiry; real logout |
| CSRF | Origin check on every write + SameSite=Strict |
| XSS | Strict CSP with per-request nonce (no inline script), React output escaping, angle brackets stripped from input |
| NoSQL injection | Strict type checks (only strings/numbers), anchored formats for IDs, no raw objects ever reach queries |
| Price / hours tampering | The server re-validates everything, recomputes prices from the database, and enforces opening hours and the pause switch |
| Spam / floods | Rate limits on orders (3/min, 15/hr per IP), tracking, login; request size limits |
| Order-number snooping | Random 6-char numbers + tracking needs the phone's last 4 digits |
| Malicious uploads | JPEG signature check, 250 KB cap, served with `nosniff` and a sandbox CSP; no SVG |
| Clickjacking / sniffing | X-Frame-Options DENY, frame-ancestors none, nosniff, HSTS, strict referrer and permissions policies |
| CSV formula injection | Cells starting with = + - @ are neutralised in exports |
| Data leaks | Safe JSON errors (no stack traces), `x-powered-by` removed, secrets only on the server |
| Auditing | Security log (sign-ins, failures, every change) kept 90 days |

Honest limits: no system is "unhackable". Keep your password + authenticator safe, keep dependencies updated, and review the
Security log. Rate limiting identifies visitors by the `x-real-ip` / `x-forwarded-for` header, which is correct on Vercel; if you
self-host, put a reverse proxy (Nginx/Cloudflare) in front that sets it. Payments are not handled here (WhatsApp), which keeps
card data out of this app entirely. When you add Paystack later, use its hosted checkout and verify payments by webhook.

## Where things are
- `lib/config.js` default menu/prices (used until you save in Admin) · `lib/validate.js` all input rules
- `lib/security.js` rate limit, CSRF, errors · `lib/auth.js` sessions · `proxy.js` CSP · `next.config.js` headers
- `app/api/junkyard/*` admin API · `app/junkyard/the-container/admin` admin page
- Replace the food photos in Admin > Menu (tap a picture). Originals are in `public/food`.
- `.env.example` lists every environment variable.
