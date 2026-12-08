"use client";

import { useMemo, useState } from "react";
import {
  CGPA_SCALES, COUNTRIES, EDUCATION_LEVELS, ENGLISH_TESTS, FUNDING_NEEDS, HEARD_FROM, INTAKE_TERMS, INTERVIEW_LEVELS,
  POPULAR_DESTINATIONS, POSTGRAD_LEVELS, SCHOOL_QUALIFICATIONS, SERVICES, SERVICE_FEE_USD, intakeYears, type ServiceId,
} from "@/lib/contact";

const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "";
const PAYMENT_LINK = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK || "";

const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100";
const labelCls = "mb-1 block text-sm font-medium text-slate-800";

function Field({ label, required, children, hint, full }: { label: string; required?: boolean; children: React.ReactNode; hint?: string; full?: boolean }) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className={labelCls}>
        {label}
        {required && <span className="text-red-600"> *</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

function Select({ name, options, required, placeholder = "Select option" }: { name: string; options: readonly string[]; required?: boolean; placeholder?: string }) {
  return (
    <select name={name} required={required} defaultValue="" className={input}>
      <option value="" disabled>{placeholder}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-xl border border-slate-200 p-4 sm:p-5">
      <legend className="px-1 text-sm font-semibold uppercase tracking-wide text-brand-700">{title}</legend>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function newReference() {
  const rand = Math.random().toString(36).slice(2, 7);
  return `SS-${Date.now().toString(36)}-${rand}`.toUpperCase();
}

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "done"; ref: string; paid: boolean } | { kind: "error"; msg: string };

export function ContactForm() {
  const [serviceId, setServiceId] = useState<ServiceId | "">("");
  const [interviewLevel, setInterviewLevel] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const years = useMemo(() => intakeYears(), []);

  const service = SERVICES.find((s) => s.id === serviceId);
  const track =
    service?.track === "choose" ? (interviewLevel === "Bachelor's" ? "bachelors" : interviewLevel ? "postgrad" : "none") : service?.track ?? "none";
  const showStudyPlan = !!service && service.track !== "none";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    if (fd.get("botcheck")) return; // honeypot

    if (showStudyPlan && fd.getAll("Target countries").length === 0 && !String(fd.get("Other target countries") || "").trim()) {
      setStatus({ kind: "error", msg: "Please choose at least one target country." });
      return;
    }
    if (!WEB3FORMS_KEY) {
      setStatus({ kind: "error", msg: "The form isn't connected yet. Please try again later." });
      return;
    }

    const ref = newReference();
    const data: Record<string, string> = {};
    for (const key of new Set(fd.keys())) {
      if (key === "botcheck") continue;
      const v = fd.getAll(key).map(String).filter(Boolean).join(", ");
      if (v) data[key] = v;
    }
    const paid = !!service?.paid;
    const payload = {
      access_key: WEB3FORMS_KEY,
      subject: `[ShelfScout] ${service?.label ?? "Enquiry"} – ${data["Full name"] ?? ""} (${ref})`,
      from_name: "ShelfScout contact form",
      replyto: data["Email"],
      Reference: ref,
      "Payment expected": paid ? `Yes, ${SERVICE_FEE_USD} USD via Stripe` : "No (free enquiry)",
      ...data,
    };

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || `HTTP ${res.status}`);
    } catch {
      setStatus({ kind: "error", msg: "Sorry, we couldn't send your form. Please check your connection and try again." });
      return;
    }

    if (paid && PAYMENT_LINK) {
      const url = new URL(PAYMENT_LINK);
      if (data["Email"]) url.searchParams.set("prefilled_email", data["Email"]);
      url.searchParams.set("client_reference_id", ref.replace(/[^A-Za-z0-9_-]/g, ""));
      window.location.assign(url.toString());
      return;
    }
    form.reset();
    setServiceId("");
    setStatus({ kind: "done", ref, paid });
  }

  if (status.kind === "done") {
    return (
      <div role="status" className="rounded-xl border border-green-200 bg-green-50 p-6">
        <h2 className="text-xl font-semibold text-green-900">Thanks, we&apos;ve got your details</h2>
        <p className="mt-2 text-green-900">
          Your reference is <strong>{status.ref}</strong>. We&apos;ll reply by email within 2 working days.
          {status.paid && " We'll send payment instructions with our reply."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate={false}>
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      <Section title="About you">
        <Field label="Full name" required><input name="Full name" required autoComplete="name" placeholder="Your full name" className={input} /></Field>
        <Field label="Email address" required><input name="Email" type="email" required autoComplete="email" placeholder="you@example.com" className={input} /></Field>
        <Field label="WhatsApp / phone number" hint="Include your country code."><input name="WhatsApp / phone" type="tel" autoComplete="tel" placeholder="+1 555 123 4567" className={input} /></Field>
        <Field label="Country of citizenship" required><Select name="Citizenship" options={COUNTRIES} required placeholder="Select your country" /></Field>
        <Field label="Country you live in now"><Select name="Country of residence" options={COUNTRIES} placeholder="Select country" /></Field>
        <Field label="Highest education level" required><Select name="Highest education" options={EDUCATION_LEVELS} required placeholder="Select level" /></Field>
      </Section>

      <Section title="How can we help?">
        <div className="sm:col-span-2">
          <span className={labelCls}>Service<span className="text-red-600"> *</span></span>
          <div className="grid gap-3 sm:grid-cols-2">
            {SERVICES.map((s) => (
              <label key={s.id} className={`flex cursor-pointer gap-3 rounded-lg border p-3 text-sm ${serviceId === s.id ? "border-brand-600 bg-brand-50" : "border-slate-200 bg-white hover:border-slate-300"}`}>
                <input type="radio" name="Service" value={s.label} required checked={serviceId === s.id} onChange={() => setServiceId(s.id)} className="mt-1" />
                <span>
                  <span className="font-semibold">{s.label}</span>
                  <span className="ml-1 text-xs font-medium text-brand-700">{s.paid ? `${SERVICE_FEE_USD} USD` : "Free"}</span>
                  <span className="mt-1 block text-slate-600">{s.blurb}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
        {service?.track === "choose" && (
          <Field label="Interview is for" required>
            <select name="Study level" required value={interviewLevel} onChange={(e) => setInterviewLevel(e.target.value)} className={input}>
              <option value="" disabled>Select level</option>
              {INTERVIEW_LEVELS.map((o) => <option key={o}>{o}</option>)}
            </select>
          </Field>
        )}
        {service?.track === "postgrad" && <Field label="Applying for" required><Select name="Study level" options={POSTGRAD_LEVELS} required placeholder="Select level" /></Field>}
      </Section>

      {showStudyPlan && (
        <Section title="Study plans">
          <div className="sm:col-span-2">
            <span className={labelCls}>Target countries<span className="text-red-600"> *</span></span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
              {POPULAR_DESTINATIONS.map((c) => (
                <label key={c} className="flex items-center gap-2"><input type="checkbox" name="Target countries" value={c} />{c}</label>
              ))}
            </div>
          </div>
          <Field label="Other target countries" full><input name="Other target countries" placeholder="e.g. Austria, Taiwan" className={input} /></Field>
          <Field label="Target intake year" required><Select name="Intake year" options={years} required placeholder="Select year" /></Field>
          <Field label="Preferred intake"><Select name="Intake term" options={INTAKE_TERMS} placeholder="Select term" /></Field>
          <Field label="Funding needed"><Select name="Funding needed" options={FUNDING_NEEDS} /></Field>
          <Field label="English test taken?"><Select name="English test" options={ENGLISH_TESTS} /></Field>
          <Field label="English test score" hint="Overall and lowest band, if you have them."><input name="English score" placeholder="e.g. IELTS 7.0 (min 6.5)" className={input} /></Field>
        </Section>
      )}

      {showStudyPlan && track === "postgrad" && (
        <Section title="Academic & research profile">
          <Field label="Field / subject of study" required><input name="Field of study" required placeholder="e.g. Civil Engineering, Public Health" className={input} /></Field>
          <Field label="Last degree and university"><input name="Last degree & university" placeholder="e.g. BSc Computer Science, NUST" className={input} /></Field>
          <Field label="CGPA / grade" required><input name="CGPA" required placeholder="e.g. 3.45" className={input} /></Field>
          <Field label="Grading scale" required><Select name="CGPA scale" options={CGPA_SCALES} required /></Field>
          <Field label="Research area / interests" required full><input name="Research area" required placeholder="e.g. Machine learning for flood forecasting" className={input} /></Field>
          <Field label="Research proposal summary" full hint="A few lines on the problem, method and why it matters. Leave blank if you don't have one yet.">
            <textarea name="Research proposal summary" rows={4} className={input} />
          </Field>
          <Field label="Number of publications"><input name="Publications count" type="number" min={0} placeholder="0" className={input} /></Field>
          <Field label="Research / work experience (years)"><input name="Experience (years)" type="number" min={0} step="0.5" placeholder="0" className={input} /></Field>
          <Field label="Publications" full hint="Titles, journals or conferences, and links (DOI or Google Scholar).">
            <textarea name="Publications" rows={3} className={input} />
          </Field>
          <Field label="GRE / GMAT (optional)"><input name="GRE / GMAT" placeholder="e.g. GRE 320" className={input} /></Field>
          <Field label="Potential supervisors or universities"><input name="Target supervisors / universities" placeholder="Optional" className={input} /></Field>
        </Section>
      )}

      {showStudyPlan && track === "bachelors" && (
        <Section title="School profile">
          <Field label="School qualification" required><Select name="School qualification" options={SCHOOL_QUALIFICATIONS} required /></Field>
          <Field label="Grades / percentage" required><input name="School grades" required placeholder="e.g. A*AA or 88%" className={input} /></Field>
          <Field label="Intended major" required><input name="Intended major" required placeholder="e.g. Computer Science" className={input} /></Field>
          <Field label="SAT / ACT (optional)"><input name="SAT / ACT" placeholder="e.g. SAT 1450" className={input} /></Field>
          <Field label="Yearly budget (USD)" hint="Tuition plus living costs you can cover."><input name="Yearly budget (USD)" placeholder="e.g. 15,000" className={input} /></Field>
          <Field label="Extracurriculars / awards"><input name="Extracurriculars" placeholder="Optional" className={input} /></Field>
        </Section>
      )}

      <Section title="Anything else">
        <Field label="Your message" required full>
          <textarea name="Message" required rows={5} className={input} placeholder="Tell us about your background, which scholarships or universities you're considering, and what specific help you need..." />
        </Field>
        <Field label="How did you find us?"><Select name="Heard from" options={HEARD_FROM} /></Field>
        <label className="flex items-start gap-2 text-sm text-slate-700 sm:col-span-2">
          <input type="checkbox" name="Consent" value="Yes" required className="mt-1" />
          <span>I agree that ShelfScout may store these details and contact me about my request.<span className="text-red-600"> *</span></span>
        </label>
      </Section>

      {status.kind === "error" && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{status.msg}</p>}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={status.kind === "sending"} className="rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
          {status.kind === "sending" ? "Sending…" : service?.paid && PAYMENT_LINK ? `Continue to payment (${SERVICE_FEE_USD} USD)` : "Send message"}
        </button>
        {service?.paid && (
          <p className="text-xs text-slate-500">
            {PAYMENT_LINK ? "After sending, you'll go to a secure Stripe checkout." : "We'll email you payment details after we review your request."}
          </p>
        )}
      </div>
    </form>
  );
}
