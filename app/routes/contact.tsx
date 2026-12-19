import { getLawnPricing, getSiteSettings, getServices, getSnowPricing } from "../lib/content.server";
import { isDatabaseAvailable, db } from "../db.server";
import { Breadcrumbs } from "../components/storefront/Breadcrumbs";
import { QuoteForm } from "../components/storefront/QuoteForm";
import { ServiceAreaMap, serviceAreaPins } from "../components/storefront/ServiceAreaMap";
import { buildMeta, JsonLd, breadcrumbJsonLd } from "../lib/seo";
import { sendInquiryNotificationEmail } from "../lib/email.server";
import { buildInquiryDetails, formatInquiryDetails } from "../lib/inquiry-details";
import { getTurnstileSiteKey, verifyTurnstile } from "../lib/turnstile.server";
import { useActionData, useSearchParams } from "react-router";
import type { ActionFunctionArgs } from "react-router";

async function loader() {
  const [settings, services, snowPricing, lawnPricing] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getSnowPricing(),
    getLawnPricing(),
  ]);
  return {
    settings,
    services,
    snowPricing,
    lawnPricing,
    turnstileSiteKey: getTurnstileSiteKey(),
    dbAvailable: isDatabaseAvailable(),
  };
}

function meta() {
  return buildMeta({
    title: "Contact & Free Quote | Yearwise Services",
    description:
      "Request a free lawn care, snow removal, or junk hauling quote in Thunder Bay. Call (807) 358-2540 or send a message. Real people, no pressure.",
    path: "/contact",
  });
}

async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  if (formData.get("website")) return { success: true };

  const field = (key: string, max: number) => String(formData.get(key) ?? "").trim().slice(0, max);
  const name = field("name", 120);
  const email = field("email", 254);
  const phone = field("phone", 40);
  const service = field("service", 80);
  const neighbourhood = field("neighbourhood", 80);
  const address = field("address", 200);
  const note = field("message", 4000);
  const details = buildInquiryDetails(formData, service);
  const detailsLine = formatInquiryDetails(details);

  const messageParts = [
    address ? `Address: ${address}` : "",
    detailsLine ? `Details: ${detailsLine}` : "",
    note,
  ].filter(Boolean);
  const message =
    messageParts.join("\n") ||
    (service ? `${service} quote request.` : "Quote request.");

  if (!name || !email) {
    return { error: "Please fill in name and email." };
  }

  const turnstileToken = String(formData.get("cf-turnstile-response") ?? "");
  const captcha = await verifyTurnstile(turnstileToken, request.headers.get("CF-Connecting-IP"));
  if (!captcha.ok) {
    return { error: captcha.error };
  }

  if (!isDatabaseAvailable()) {
    return { error: "Quotes are temporarily unavailable. Please call us directly." };
  }

  await db.inquiry.create({
    data: {
      name,
      email,
      phone: phone || null,
      service: service || null,
      neighbourhood: neighbourhood || null,
      message,
      details: details ?? undefined,
    },
  });

  await sendInquiryNotificationEmail({
    to: process.env.CONTACT_EMAIL ?? (await getSiteSettings()).email,
    name,
    email,
    phone,
    service,
    neighbourhood,
    message,
    detailsLine,
  });

  return { success: true };
}

function Contact({
  loaderData,
}: {
  loaderData: Awaited<ReturnType<typeof loader>>;
}) {
  const { settings, services, snowPricing, lawnPricing, turnstileSiteKey } = loaderData;
  const result = useActionData<typeof action>();
  const [searchParams] = useSearchParams();
  const initialServiceSlug = searchParams.get("service") ?? "";
  const initialPlanId = searchParams.get("plan") ?? "";
  const tel = settings.phone.replace(/[^\d+]/g, "");

  return (
    <div>
      <div className="section-pad">
        <Breadcrumbs items={[{ name: "Home", to: "/" }, { name: "Contact" }]} />
        <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])} />
        <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <h1 className="display text-4xl sm:text-5xl">Get a free quote in Thunder Bay.</h1>
            <a
              href={`tel:${tel}`}
              className="mt-6 inline-flex min-h-12 cursor-pointer items-center font-display text-4xl font-extrabold text-brand-green-deep hover:underline sm:text-5xl"
            >
              {settings.phone}
            </a>
            <p className="mt-4 text-base text-brand-navy">{settings.businessHours}</p>
            <p className="mt-1 text-base">
              <a href={`mailto:${settings.email}`} className="cursor-pointer font-semibold text-brand-green-deep hover:underline">
                {settings.email}
              </a>
            </p>
            <h2 className="mt-12 text-xl font-semibold text-brand-navy">What happens next</h2>
            <ul className="mt-4 flex flex-col gap-3 text-base text-brand-navy/80">
              <li>Most phone quotes take a few minutes.</li>
              <li>Pick a service on the form so we know driveway size, lawn frequency, or junk type before we call back.</li>
              <li>A written note gets a reply within a day.</li>
              <li>A junk quote is faster with a photo sent by text.</li>
            </ul>
          </div>
          <div className="bg-brand-surface px-5 py-6 sm:px-8 sm:py-8">
            <QuoteForm
              key={`${initialServiceSlug}:${initialPlanId}`}
              services={services}
              snowPricing={snowPricing}
              lawnPricing={lawnPricing}
              initialServiceSlug={initialServiceSlug}
              initialPlanId={initialPlanId}
              turnstileSiteKey={turnstileSiteKey}
              result={result}
            />
          </div>
        </div>
      </div>
      <section aria-labelledby="service-map" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:items-center lg:gap-12">
          <div>
            <h2 id="service-map" className="text-3xl font-semibold text-brand-navy">
              Where we work
            </h2>
            <p className="mt-3 text-base text-brand-navy/80">
              {settings.address}. There is no shop to visit. Call if you are not sure your street is on the route.
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-brand-navy">
              {serviceAreaPins.map((area) => (
                <li key={area.name} className="flex items-center gap-2">
                  <span aria-hidden className="size-2 shrink-0 rounded-full bg-brand-green" />
                  {area.name}
                </li>
              ))}
            </ul>
            <a
              href="https://www.google.com/maps/place/Thunder+Bay,+ON"
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex cursor-pointer text-sm font-semibold text-brand-green-deep hover:underline"
            >
              Open in Google Maps
            </a>
          </div>
          <div className="overflow-hidden rounded-3xl shadow-[0_20px_50px_-20px_rgba(31,44,76,0.35)] ring-1 ring-brand-navy/10">
            <ServiceAreaMap className="h-[22rem] w-full sm:h-[28rem]" />
          </div>
        </div>
      </section>
    </div>
  );
}

export default Contact;
export { action, loader, meta };
