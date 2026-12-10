# Google Search Console, DNS and deployment checklist for useshelfscout.com

Everything here needs your own Google / registrar / Vercel login, so it can't be done from the repo.
Steps 1–3 take about 15 minutes.

## 1. Point useshelfscout.com at Vercel

1. Vercel → your ShelfScout project → **Settings → Domains** → add `useshelfscout.com` and `www.useshelfscout.com`. Pick `useshelfscout.com` as primary (www redirects to it, so there's one canonical host).
2. At your registrar, add exactly the records Vercel shows on that page. They are usually:

   | Type | Host | Value |
   |---|---|---|
   | A | `@` | the IP Vercel shows (historically `76.76.21.21`; newer projects get a project-specific IP) |
   | CNAME | `www` | the `*.vercel-dns*.com` target Vercel shows |

3. If you have a CAA record, add `0 issue "letsencrypt.org"` so Vercel can issue HTTPS.
4. In Vercel → **Settings → Environment Variables** set `NEXT_PUBLIC_SITE_URL=https://useshelfscout.com` (Production).

## 2. Verify the domain in Search Console (DNS TXT)

Use a **Domain property** (covers http/https, www and non-www in one property).

1. Open <https://search.google.com/search-console> → **Add property** → **Domain** → type `useshelfscout.com` → Continue.
2. Google shows a record like:

   | Type | Host | Value | TTL |
   |---|---|---|---|
   | TXT | `@` (or blank / `useshelfscout.com`) | `google-site-verification=<token Google shows you>` | 3600 |

   The token is unique to your Google account, so copy it from that screen. Keep any existing TXT records (e.g. SPF); TXT records can coexist.
3. Add it at your registrar, wait a few minutes (up to 48 h for slow DNS), click **Verify**.
   Check propagation with `dig +short TXT useshelfscout.com`.
4. Leave the TXT record in place permanently; removing it un-verifies the property.

Optional HTML-tag fallback: set `GOOGLE_SITE_VERIFICATION=<token>` in Vercel; `rootMetadata` renders the `google-site-verification` meta tag. This only verifies a URL-prefix property.

## 3. API access for the monitoring script and an MCP server

### Option A (recommended): OAuth with your own Google account

Since April 2026 Search Console often rejects newly created service accounts with "email not found", so the monitor can use your own (owner) Google account instead. Use the same Google Cloud project; the Search Console API must be enabled.

1. Google Cloud console → **Google Auth Platform** (formerly OAuth consent screen) → **Get started**: app name `ShelfScout monitor`, your email, audience **External**, finish.
2. **Audience** → **Publish app** → confirm. (In "Testing" mode the token stops working after 7 days. Google may show an "unverified app" warning later; that is fine for your own account.)
3. **Clients** → **Create client** → type **Web application** → under *Authorized redirect URIs* add `https://developers.google.com/oauthplayground` → Create. Copy the **Client ID** and **Client secret**.
4. Open <https://developers.google.com/oauthplayground> → gear icon (top right) → tick **Use your own OAuth credentials** → paste the Client ID and secret.
5. In the left box "Input your own scopes", type `https://www.googleapis.com/auth/webmasters` → **Authorize APIs** → sign in with the Google account that owns the Search Console property → Continue (click *Advanced → Go to ShelfScout monitor* if warned).
6. Click **Exchange authorization code for tokens**. Copy the **Refresh token**.
7. GitHub repo → **Settings → Secrets and variables → Actions** → add three secrets: `GSC_OAUTH_CLIENT_ID`, `GSC_OAUTH_CLIENT_SECRET`, `GSC_OAUTH_REFRESH_TOKEN`.
8. Actions → **SEO monitor (Search Console)** → **Run workflow** to test.

When these are set they take priority over `GSC_SERVICE_ACCOUNT_JSON`.

### Option B: service account

Service account (recommended: no browser login needed in CI):

1. <https://console.cloud.google.com/> → create project `shelfscout-seo`.
2. **APIs & Services → Library** → enable **Google Search Console API**.
3. **IAM & Admin → Service Accounts** → Create `gsc-monitor` → no roles needed → **Keys → Add key → JSON**. Download the file. Do not commit it.
4. Search Console → `useshelfscout.com` → **Settings → Users and permissions → Add user** → paste the service account email (`gsc-monitor@shelfscout-seo.iam.gserviceaccount.com`) → **Owner** (Owner is required to submit sitemaps; Full is enough for read-only).
5. GitHub repo → **Settings → Secrets and variables → Actions** → New secret `GSC_SERVICE_ACCOUNT_JSON` = full contents of the JSON key.

The workflow `.github/workflows/seo-monitor.yml` then runs daily at 06:00 UTC: it submits `/sitemap.xml`, and writes a report (sitemap status, clicks/impressions/CTR/position for scholarship and hub pages, striking-distance queries, URL inspection of the homepage, hubs and 3 newest scholarships) to the Actions job summary. Without the secret it skips cleanly.

Run locally: `GSC_SERVICE_ACCOUNT_FILE=~/keys/gsc.json node scripts/gsc-monitor.mjs --submit-sitemap`

**Search Console MCP server** (for asking Claude about the data): most GSC MCP servers (e.g. `mcp-gsc`) accept the same service-account key via an env var such as `GSC_CREDENTIALS_PATH=/path/to/key.json`, or an OAuth desktop client (APIs & Services → Credentials → OAuth client ID → Desktop app; add yourself as a test user on the consent screen). Use the property id `sc-domain:useshelfscout.com`.

## 4. After the first production deploy

- [ ] `https://useshelfscout.com/robots.txt` lists `Sitemap: https://useshelfscout.com/sitemap.xml`
- [ ] `https://useshelfscout.com/sitemap.xml` is a sitemap index with 5 child sitemaps that all return 200
- [ ] `https://useshelfscout.com/llms.txt` and `/llms-full.txt` return 200 text/plain
- [ ] `http://`, `www.` and trailing variants 301/308 to `https://useshelfscout.com/...`
- [ ] Search Console → **Sitemaps** → submit `sitemap.xml` (or run the workflow manually)
- [ ] Search Console → **URL Inspection** → homepage, `/degree/phd`, one scholarship → **Request indexing**
- [ ] Rich Results Test (<https://search.google.com/test/rich-results>) on one scholarship page: BreadcrumbList and FAQPage detected, no errors
- [ ] Bing Webmaster Tools → **Import from Google Search Console** (feeds Bing, ChatGPT search, DuckDuckGo)

## 5. Weekly checklist (10 minutes)

- Job summary of the latest **SEO monitor** run: sitemap errors = 0, "Last downloaded" within 7 days.
- **Pages** report: watch "Crawled – currently not indexed" and "Duplicate without user-selected canonical" for `/scholarships/` URLs. A rising count usually means summaries are too thin or too close to the source text.
- Striking-distance table: improve titles/summaries of pages ranking 8–20.
- Expired pages: should stay indexed with the "Expired" banner. If Google flags them as soft 404, add links to the current cycle or related open scholarships.
