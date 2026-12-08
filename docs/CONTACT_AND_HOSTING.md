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

## 3. Free hosting that allows commercial use (Cloudflare Pages)
Vercel Hobby is for non-commercial use only, so charging fees there breaks its terms. Cloudflare Pages' free plan allows commercial sites.

1. Sign up at dash.cloudflare.com (free).
2. Workers & Pages > Create > Pages > Connect to Git > pick `osamajadoon-source/shelfscout`.
3. Build settings: Framework preset **None**, build command `npm run build`, output directory `out`.
4. Environment variables (Production): `STATIC_EXPORT=1`, `NODE_VERSION=22`, plus the three `NEXT_PUBLIC_*` values above. Deploy.
5. Check the `*.pages.dev` URL works, including `/contact`, `/sitemap.xml` and a scholarship page.
6. Custom domain: in Cloudflare, Websites > Add a site > `useshelfscout.com` (Free plan). Cloudflare shows two nameservers.
7. Namecheap: Domain List > Manage > Nameservers > **Custom DNS** > paste the two Cloudflare nameservers > save. Takes minutes to a few hours.
8. Back in your Pages project > Custom domains > add `useshelfscout.com` and `www.useshelfscout.com`.
9. Once the site loads from Cloudflare, remove the domain from the Vercel project (or delete the Vercel project).

The daily scanner commits to `main`, and Cloudflare rebuilds on every push, so daily updates keep working.
Search Console needs no change; if you verified with a DNS TXT record, copy that record into Cloudflare DNS before step 7.
