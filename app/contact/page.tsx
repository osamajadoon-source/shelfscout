import { ContactForm } from "@/components/ContactForm";
import { SERVICES, SERVICE_FEE_USD } from "@/lib/contact";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Scholarship & admission help for students worldwide",
  description: `We apply to the 10 best-matched Master's/PhD universities, projects or scholarships, or 5 best-matched Bachelor's programmes, for ${SERVICE_FEE_USD} USD.`,
  path: "/contact",
});

export default function ContactPage() {
  const paid = SERVICES.filter((s) => s.paid);
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold">Get help with your application</h1>
      <p className="mt-3 text-slate-700">
        Students from any country can have us shortlist and apply to the universities, projects and scholarships that best match their profile.
        Fill in the form and we&apos;ll get back to you as soon as possible.
      </p>
      <ul className="mt-4 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
        {paid.map((s) => (
          <li key={s.id} className="rounded-lg bg-white p-3 shadow-sm ring-1 ring-slate-200">
            <span className="font-semibold">{s.label}</span>: {SERVICE_FEE_USD} USD
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-slate-500">
        Fees are paid securely through Stripe. We give guidance and reviews; we can&apos;t guarantee admission or funding.
      </p>
      <div className="mt-8 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <h2 className="mb-1 text-2xl font-bold">Send us a message</h2>
        <p className="mb-6 text-sm text-slate-600">Fields marked * are required. Extra questions appear once you choose a service.</p>
        <ContactForm />
      </div>
    </div>
  );
}
