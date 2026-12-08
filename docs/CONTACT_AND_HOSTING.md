# Contact page, payments and free hosting

The `/contact` page collects a student's details, emails them to you through **Web3Forms**,
then sends paying students to a **Stripe Payment Link**. No server, database or paid plan is needed.

How a request flows:
1. The student fills in the form. Extra fields appear by service (Master's/PhD: CGPA, research, publications; Bachelor's: school grades, major, budget).
2. The form posts to Web3Forms, which emails you everything plus a reference like `SS-M3K2...`.
3. For paid services the browser opens your Stripe Payment Link with the student's email prefilled and `client_reference_id` set to that reference, so you can match payment to form in the Stripe dashboard.
4. "General question" is free and skips payment.

If `NEXT_PUBLIC_STRIPE_PAYMENT_LINK` is empty, the form still works and tells paid students you'll email payment details.

## 1. Form inbox (Web3Forms, free)
1. Go to web3forms.com, enter the email that should receive requests, and copy the access key they email you.
2. Use it as `NEXT_PUBLIC_WEB3FORMS_KEY`. The free plan has a monthly submission cap; check their pricing page.

## 2. Payment (Stripe Payment Link, no monthly fee)
1. Create a Stripe account. Stripe only onboards businesses in its supported countries (Pakistan is not one). If you live in an unsupported country you need a business entity in a supported country (e.g. Stripe Atlas, which is paid) or another processor such as Lemon Squeezy, Paddle or PayPal. The code only needs a checkout URL, so any processor's hosted link works.
2. Dashboard: Product catalogue > Add product "Application help", one-off price 49 USD.
3. Payment Links > New > choose that product. Under After payment, show a confirmation page saying you'll reply within 2 working days.
4. Copy the `https://buy.stripe.com/...` URL into `NEXT_PUBLIC_STRIPE_PAYMENT_LINK`.

## 3. Free hosting that allows commercial use (Cloudflare Workers)
Vercel Hobby is for non-commercial use only. Cloudflare's free plan allows commercial sites.
The repo has `wrangler.jsonc`, which serves the static export in `out/` as a Worker with static assets.

1. Cloudflare dashboard > Workers & Pages > `shelfscout` > Settings > Build.
2. Build command: leave empty (wrangler.jsonc runs `npm run build:cf` itself). Deploy command: `npx wrangler deploy`. Root directory: `/`.
3. Build variables: `NODE_VERSION=22`, `NEXT_PUBLIC_WEB3FORMS_KEY`, `NEXT_PUBLIC_STRIPE_PAYMENT_LINK`. These are read at build time, so redeploy after changing them.
4. Push to `main` (or Deployments > Retry) and check the `*.workers.dev` URL, including `/contact` and `/sitemap.xml`.
5. Custom domain: add `useshelfscout.com` to Cloudflare (Free plan), then in Namecheap set Nameservers to **Custom DNS** with the two Cloudflare nameservers. If Search Console was verified with a DNS TXT record, copy it into Cloudflare DNS first.
6. Worker > Settings > Domains & Routes > Add > Custom domain: `useshelfscout.com` and `www.useshelfscout.com`.
7. Once it loads from Cloudflare, remove the domain from Vercel.

The daily scanner commits to `main`, which triggers a new Cloudflare build, so daily updates keep working.
