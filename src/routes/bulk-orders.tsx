import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Building2, Gift, Store, Truck } from "lucide-react";
import { toast } from "sonner";
import { DEPARTMENTS } from "@/lib/departments";
import { supabase } from "@/integrations/supabase/client";
import { BULK_ONLY_BRANDS, COMPANY } from "@/lib/company-profile";

type BulkOrdersSearch = {
  sku?: string | undefined;
  capacity?: string | undefined;
  brand?: string | undefined;
  category?: string | undefined;
};

export const Route = createFileRoute("/bulk-orders")({
  validateSearch: (search: Record<string, unknown>): BulkOrdersSearch => ({
    sku: search["sku"] ? String(search["sku"]) : undefined,
    capacity: search["capacity"] ? String(search["capacity"]) : undefined,
    brand: search["brand"] ? String(search["brand"]) : undefined,
    category: search["category"] ? String(search["category"]) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Bulk & wholesale orders, shipped pan-India — Swati Enterprises" },
      {
        name: "description",
        content:
          "Bulk and corporate orders for Pigeon, Dubblin, Yera, La Opala and Cello World shipped across India. Send your requirement and receive a quotation from Swati Enterprises, Gazipur, East Delhi.",
      },
      { property: "og:title", content: "Bulk orders shipped pan-India — Swati Enterprises" },
      {
        property: "og:description",
        content: "Wholesale, corporate gifting and institutional supply across India.",
      },
    ],
  }),
  component: BulkOrders,
});

const AUDIENCES = [
  {
    icon: Store,
    title: "Retailers & distributors",
    text: "Carton-quantity supply across our partner brands",
  },
  { icon: Gift, title: "Corporate gifting", text: "Diwali, onboarding and milestone gift sets" },
  {
    icon: Building2,
    title: "Institutions & HoReCa",
    text: "Hotels, canteens, hostels and offices",
  },
  {
    icon: Truck,
    title: "Delivered pan-India",
    text: "Freight arranged to any serviceable pincode",
  },
];

function initialMessage(search: BulkOrdersSearch): string {
  if (search.sku)
    return `Product: ${search.capacity ? `${search.capacity} ` : ""}(SKU: ${search.sku})\n\n`;
  if (search.brand) {
    const bulkOnly = BULK_ONLY_BRANDS.find((b) => b.name === search.brand);
    const category = search.category ? ` — ${search.category}` : "";
    return `Interested in: ${search.brand}${category}${bulkOnly ? " (bulk order only)" : ""}\n\n`;
  }
  return "";
}

function BulkOrders() {
  const search = Route.useSearch();
  const formRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState(() => ({
    name: "",
    company: "",
    phone: "",
    email: "",
    city: "",
    pin: "",
    department: "",
    quantity: "",
    message: initialMessage(search),
  }));

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const [saving, setSaving] = useState(false);
  const [sent, setSent] = useState(false);

  const applyBrandChip = (brandName: string, category?: string) => {
    const bulkOnly = BULK_ONLY_BRANDS.find((b) => b.name === brandName);
    const line = `Interested in: ${brandName}${category ? ` — ${category}` : ""}${bulkOnly ? " (bulk order only)" : ""}\n\n`;
    setForm((f) => ({
      ...f,
      message: f.message.startsWith("Interested in:") ? line : line + f.message,
    }));
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Email and WhatsApp remain available as secondary routes, so the prefilled
  // message is still composed regardless of whether the enquiry was saved.
  const enquiryBody = [
    `Name: ${form.name}`,
    `Company: ${form.company}`,
    `Phone: ${form.phone}`,
    `Email: ${form.email}`,
    `Delivery city / PIN: ${form.city} ${form.pin}`.trim(),
    `Interested in: ${form.department || "Not specified"}`,
    `Approximate quantity: ${form.quantity}`,
    "",
    "Requirement:",
    form.message,
  ].join("\n");

  const mailto = `mailto:${COMPANY.email}?subject=${encodeURIComponent(
    `Bulk order enquiry${form.company ? ` — ${form.company}` : ""}`,
  )}&body=${encodeURIComponent(enquiryBody)}`;

  const whatsapp = `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(
    `Bulk order enquiry\n\n${enquiryBody}`,
  )}`;

  const ready = form.name.trim() !== "" && form.phone.trim() !== "";

  const submit = async () => {
    if (!ready || saving) return;
    setSaving(true);

    // Optional columns are nullable, so blank inputs are stored as NULL rather
    // than "" — otherwise the admin list has to treat both as "not provided".
    const optional = (v: string) => {
      const trimmed = v.trim();
      return trimmed === "" ? null : trimmed;
    };

    // No .select() chain: anon holds INSERT but not SELECT on this table, so
    // asking for the row back would fail the read even though the write landed.
    const { error } = await supabase.from("bulk_enquiries").insert({
      name: form.name.trim(),
      phone: form.phone.trim(),
      company: optional(form.company),
      email: optional(form.email),
      city: optional(form.city),
      pin: optional(form.pin),
      department: optional(form.department),
      quantity: optional(form.quantity),
      message: optional(form.message),
    });

    setSaving(false);

    if (error) {
      toast.error("We could not save your enquiry. Please send it by email or WhatsApp instead.");
      return;
    }

    setSent(true);
    toast.success("Enquiry received. Our team will get back to you with a quotation.");
    setForm({
      name: "",
      company: "",
      phone: "",
      email: "",
      city: "",
      pin: "",
      department: "",
      quantity: "",
      message: "",
    });
  };

  return (
    <div>
      <section className="border-b border-border bg-gold-tint">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <span className="inline-block rounded-full bg-gold-tint px-3 py-1 text-xs font-semibold uppercase tracking-wide text-gold">
            Available across India
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight sm:text-4xl">
            Bulk and wholesale orders, shipped anywhere in India.
          </h1>
          <p className="mt-4 max-w-2xl text-sm text-foreground/80 sm:text-base">
            Retail delivery from our Gazipur, East Delhi headquarters is currently limited to Delhi.
            Bulk orders are not &mdash; tell us what you need and we will send a quotation with
            freight to your pincode.
          </p>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 lg:grid-cols-4">
          {AUDIENCES.map((a) => (
            <div key={a.title} className="flex min-w-0 items-start gap-3">
              <a.icon className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <div className="min-w-0">
                <p className="text-sm font-semibold">{a.title}</p>
                <p className="text-xs text-muted-foreground">{a.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-b border-border bg-canvas">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <h2 className="font-display text-xl font-bold text-ink-primary">
            Bulk order only brands
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            These lines are distributed on a wholesale basis only — no retail SKUs or online
            checkout, quotation by enquiry.
          </p>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {BULK_ONLY_BRANDS.map((brand) => (
              <div
                key={brand.slug}
                className="rounded-[4px] border border-border-subtle bg-white p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-[2px] bg-status-warning/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-status-warning">
                      Bulk order only
                    </span>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-ink-primary">
                      {brand.name}
                    </h3>
                  </div>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {brand.description}
                </p>
                <dl className="mt-3 grid grid-cols-3 gap-2 border-y border-border-subtle py-3 text-center">
                  {brand.stats.map((s) => (
                    <div key={s.label}>
                      <dd className="price-num text-xs font-bold text-ink-primary">{s.value}</dd>
                      <dt className="text-[10px] text-ink-muted">{s.label}</dt>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Product lines
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {brand.lines.map((line) => (
                    <button
                      key={line}
                      type="button"
                      onClick={() => applyBrandChip(brand.name, line)}
                      className="rounded-[2px] border border-border-subtle bg-canvas px-2 py-1 text-xs font-medium text-ink-secondary hover:border-brand-primary hover:text-brand-primary"
                    >
                      {line}
                    </button>
                  ))}
                </div>
                {brand.accolade && (
                  <p className="mt-3 text-xs italic text-ink-muted">{brand.accolade}</p>
                )}
                <button
                  type="button"
                  onClick={() => applyBrandChip(brand.name)}
                  className="mt-4 w-full rounded-[2px] bg-brand-primary py-2 text-sm font-bold text-white hover:bg-brand-primary-hover"
                >
                  Request a quote for {brand.name}
                </button>
              </div>
            ))}
          </div>

          <p className="mt-5 text-sm text-ink-secondary">
            <strong className="text-ink-primary">Pigeon, Dubblin and Yera</strong> also take bulk
            orders — use the same form below, or pick a department.
          </p>
        </div>
      </section>

      <section ref={formRef} className="mx-auto max-w-3xl px-4 py-10">
        <h2 className="font-display text-xl font-bold">Send us your requirement</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Fill this in and send it across &mdash; we will come back with a quotation. Name and phone
          are required.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field
            label="Your name"
            required
            maxLength={120}
            value={form.name}
            onChange={set("name")}
          />
          <Field
            label="Company / organisation"
            maxLength={150}
            value={form.company}
            onChange={set("company")}
          />
          <Field
            label="Phone"
            required
            type="tel"
            maxLength={20}
            value={form.phone}
            onChange={set("phone")}
          />
          <Field
            label="Email"
            type="email"
            maxLength={150}
            value={form.email}
            onChange={set("email")}
          />
          <Field label="Delivery city" maxLength={80} value={form.city} onChange={set("city")} />
          <Field
            label="Delivery PIN code"
            inputMode="numeric"
            maxLength={10}
            value={form.pin}
            onChange={set("pin")}
          />

          <label className="block">
            <span className="text-xs font-semibold text-foreground">Interested in</span>
            <select
              value={form.department}
              onChange={set("department")}
              className="mt-1 w-full rounded-xl border border-border bg-muted/60 px-3 py-2 text-sm outline-none focus:border-gold"
            >
              <option value="">Select a category</option>
              {DEPARTMENTS.map((d) => (
                <option key={d.slug} value={d.name}>
                  {d.name}
                </option>
              ))}
              {BULK_ONLY_BRANDS.map((b) => (
                <option key={b.slug} value={b.name}>
                  {b.name}
                </option>
              ))}
              <option value="Mixed / multiple categories">Mixed / multiple categories</option>
            </select>
          </label>

          <Field
            label="Approximate quantity"
            placeholder="e.g. 200 pieces, or 10 cartons"
            maxLength={40}
            value={form.quantity}
            onChange={set("quantity")}
          />
        </div>

        <label className="mt-4 block">
          <span className="text-xs font-semibold text-foreground">Requirement details</span>
          <textarea
            value={form.message}
            onChange={set("message")}
            maxLength={2000}
            rows={4}
            placeholder="Product names or codes, sizes, branding needs, timeline, GST requirement."
            className="mt-1 w-full rounded-xl border border-border bg-muted/60 px-3 py-2 text-sm outline-none focus:border-gold"
          />
        </label>

        <div className="mt-6">
          <button
            type="button"
            onClick={submit}
            disabled={!ready || saving}
            className="rounded-xl bg-gold px-5 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
          >
            {saving ? "Sending..." : "Send enquiry"}
          </button>

          {sent && (
            <p className="mt-3 text-sm font-medium text-gold">
              Thank you — your enquiry is with our team. We usually reply within one working day.
            </p>
          )}
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <p className="text-xs text-muted-foreground">Prefer to send it yourself?</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <a
              href={ready ? mailto : undefined}
              aria-disabled={!ready}
              className={`rounded-xl border border-border px-5 py-2.5 text-sm font-semibold ${
                ready ? "hover:bg-muted" : "pointer-events-none opacity-40"
              }`}
            >
              Send by email
            </a>
            <a
              href={ready ? whatsapp : undefined}
              target="_blank"
              rel="noreferrer"
              aria-disabled={!ready}
              className={`rounded-xl border border-border px-5 py-2.5 text-sm font-semibold ${
                ready ? "hover:bg-muted" : "pointer-events-none opacity-40"
              }`}
            >
              Send on WhatsApp
            </a>
          </div>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Prefer to talk? Call{" "}
          <a className="font-semibold text-gold underline" href={`tel:${COMPANY.phoneE164}`}>
            {COMPANY.phoneDisplay}
          </a>
          , Monday to Saturday, 10:00 AM to 8:00 PM.
        </p>
      </section>
    </div>
  );
}

function Field({
  label,
  required,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-foreground">
        {label}
        {required && <span className="ml-0.5 text-destructive">*</span>}
      </span>
      <input
        {...props}
        className="mt-1 w-full rounded-xl border border-border bg-muted/60 px-3 py-2 text-sm outline-none focus:border-gold"
      />
    </label>
  );
}
