import { ArrowRight, Check, X } from "lucide-react";
import { data, Link } from "react-router";
import { getSiteSettings } from "../lib/content.server";
import { serviceAreas } from "../lib/content.data";
import { extraServicePages, extraServicePath, type ExtraServicePage } from "../lib/extra-service-pages";
import { mediaSrcSet, mediaUrl, photos, videoUrl } from "../lib/media";
import { LazyVideo } from "../components/ui/lazy-video";
import { quoteHref } from "../lib/quote-link";
import { areasSentence } from "../lib/service-pages";
import { breadcrumbJsonLd, buildMeta, faqPageJsonLd, getCanonicalUrl, getAppUrl, JsonLd } from "../lib/seo";
import type { SiteSettings } from "../lib/content.types";
import { BeforeAfter } from "../components/storefront/BeforeAfter";
import { Breadcrumbs } from "../components/storefront/Breadcrumbs";
import { ServiceCtaBand } from "../components/storefront/ServiceCtaBand";
import { StickyQuoteBar } from "../components/storefront/StickyQuoteBar";
import { LinkButton } from "../components/ui/Button";

async function loader({ request }: { request: Request }) {
  const slug = new URL(request.url).pathname.split("/").filter(Boolean).at(-1) ?? "";
  const page = extraServicePages[slug];
  if (!page) throw data("Not Found", { status: 404 });
  const settings = await getSiteSettings();
  return { slug, settings };
}

function meta({ loaderData }: { loaderData?: { slug: string } }) {
  const page = loaderData ? extraServicePages[loaderData.slug] : undefined;
  if (!page) return [{ title: "Service | Yearwise Services" }];
  return buildMeta({
    title: page.seoTitle,
    description: page.seoDescription,
    path: extraServicePath(page.slug),
    image: mediaUrl(page.hero.id, 1200),
    imageAlt: page.hero.alt,
  });
}

function extraServiceJsonLd(page: ExtraServicePage) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${page.name} in Thunder Bay`,
    description: page.lead,
    url: getCanonicalUrl(extraServicePath(page.slug)),
    provider: {
      "@type": "HomeAndConstructionBusiness",
      name: "Yearwise Services",
      url: getAppUrl(),
      areaServed: { "@type": "City", name: "Thunder Bay" },
    },
    areaServed: {
      "@type": "City",
      name: "Thunder Bay",
      containedInPlace: { "@type": "AdministrativeArea", name: "Ontario" },
    },
  };
}

function ExtraServiceDetail({ loaderData }: { loaderData: { slug: string; settings: SiteSettings } }) {
  const { slug, settings } = loaderData;
  const page = extraServicePages[slug];
  const tel = settings.phone.replace(/[^\d+]/g, "");
  const quoteLink = quoteHref("lawn-care", page.slug);
  const neighbourhoods = serviceAreas.filter((area) => area !== "Thunder Bay");
  const related = Object.values(extraServicePages).filter((item) => item.slug !== page.slug);

  return (
    <div className="pb-24 md:pb-0">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: "Lawn Care", path: "/services/lawn-care" },
          { name: page.name, path: extraServicePath(page.slug) },
        ])}
      />
      <JsonLd data={extraServiceJsonLd(page)} />
      <JsonLd data={faqPageJsonLd(page.faqs)} />

      <section data-service-hero className="relative flex items-end overflow-hidden bg-brand-navy sm:min-h-[70vh]">
        <img
          src={mediaUrl(page.hero.id, 1600)}
          srcSet={mediaSrcSet(page.hero.id, [640, 1080, 1600, 2000])}
          sizes="100vw"
          alt={page.hero.alt}
          width={2000}
          height={1200}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-navy via-brand-navy/60 to-brand-navy/15" />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 pt-24 sm:px-6 sm:pb-16 sm:pt-32 lg:px-8 lg:pb-20 lg:pt-36">
          <Breadcrumbs
            items={[
              { name: "Home", to: "/" },
              { name: "Services", to: "/services" },
              { name: "Lawn Care", to: "/services/lawn-care" },
              { name: page.name },
            ]}
            className="text-white/75"
          />
          <p className="mt-4 text-sm font-semibold tracking-wide text-brand-mint">Yearwise · Thunder Bay</p>
          <h1 className="mt-3 max-w-4xl font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {page.h1}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">{page.lead}</p>
          <p className="mt-6 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {page.isCleanup ? "Quoted per property" : "Quoted per job"}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <LinkButton href={`tel:${tel}`}>Call {settings.phone}</LinkButton>
            <LinkButton
              href={quoteLink}
              variant="outline"
              className="border-white text-white hover:bg-white hover:text-brand-navy"
            >
              Free quote
            </LinkButton>
          </div>
        </div>
      </section>

      <section aria-labelledby="promise-heading" className="border-b border-brand-navy/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
          <p className="text-sm font-semibold text-brand-green-deep">Who this visit is for</p>
          <h2 id="promise-heading" className="display mt-3 max-w-3xl text-2xl sm:text-3xl lg:text-4xl">
            {page.who}
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-brand-navy/75 sm:text-lg">
            Transparent quote. Insured crew. No long-term contract.
          </p>
        </div>
      </section>

      {page.comparison ? (
        <section aria-labelledby="results-heading" className="bg-brand-surface">
          <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24">
            <h2 id="results-heading" className="display max-w-2xl text-3xl sm:text-4xl">
              See the difference.
            </h2>
            <p className="mt-3 max-w-xl text-base text-brand-navy/75">Drag the slider. Real Thunder Bay property.</p>
          </div>
          <div className="mt-10">
            <BeforeAfter before={page.comparison.before} after={page.comparison.after} tall />
          </div>
        </section>
      ) : page.video ? (
        <section aria-labelledby="results-heading" className="bg-brand-surface">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <h2 id="results-heading" className="display max-w-2xl text-3xl sm:text-4xl">
              On the job.
            </h2>
            <p className="mt-3 max-w-xl text-base text-brand-navy/75">Real Thunder Bay property.</p>
            <LazyVideo
              className="mt-10 aspect-video w-full rounded-2xl object-cover"
              src={videoUrl(page.video.id, 1600)}
              poster={mediaUrl(page.video.poster.id, 1600)}
              label={page.video.poster.alt}
            />
          </div>
        </section>
      ) : null}

      <section aria-labelledby="visit-heading" className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-sm font-semibold text-brand-green-deep">How a visit works</p>
          <h2 id="visit-heading" className="display mt-3 max-w-3xl text-3xl sm:text-4xl">
            What happens on the day
          </h2>
          <ol className="mt-10 max-w-3xl">
            {page.steps.map((step, index) => (
              <li key={step.title} className="relative flex gap-5 border-l border-brand-navy/15 pb-8 pl-8 last:pb-0">
                <span className="absolute -left-3.5 top-0 flex size-7 items-center justify-center rounded-full bg-brand-green text-xs font-bold text-white">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-xl font-semibold text-brand-navy sm:text-2xl">{step.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-brand-navy/75">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="scope-heading" className="bg-brand-surface">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <h2 id="scope-heading" className="display max-w-2xl text-3xl sm:text-4xl">
            What&apos;s on the visit, and what isn&apos;t.
          </h2>
          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <h3 className="text-lg font-semibold text-brand-navy">Included</h3>
              <ul className="mt-5 flex flex-col gap-3">
                {page.included.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-base text-brand-navy/85">
                    <Check className="mt-0.5 size-5 shrink-0 text-brand-green-deep" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-brand-navy">Not included</h3>
              <ul className="mt-5 flex flex-col gap-3">
                {page.excluded.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-base text-brand-navy/85">
                    <X className="mt-0.5 size-5 shrink-0 text-brand-navy/40" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-10 max-w-3xl border-t border-brand-navy/10 pt-8">
            <h3 className="text-lg font-semibold text-brand-navy">When to book</h3>
            <p className="mt-3 text-base leading-relaxed text-brand-navy/80 sm:text-lg">{page.timing}</p>
          </div>
          <Link
            to={quoteLink}
            className="mt-10 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-brand-green px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-brand-green-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2"
          >
            Request a quote <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

      <section aria-labelledby="gallery-heading" className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <h2 id="gallery-heading" className="display text-3xl sm:text-4xl">
            From the route.
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {page.gallery.map((shot) => (
              <figure key={shot.id} className="overflow-hidden rounded-2xl">
                <img
                  src={mediaUrl(shot.id, 1200)}
                  srcSet={mediaSrcSet(shot.id, [640, 960, 1200])}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  alt={shot.alt}
                  width={1200}
                  height={900}
                  className="aspect-[4/3] w-full object-cover"
                  loading="lazy"
                />
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="related-heading" className="bg-brand-surface">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <h2 id="related-heading" className="display text-3xl sm:text-4xl">
            More yard services
          </h2>
          <p className="mt-3 max-w-xl text-base text-brand-navy/75">One crew, every season. Zero hassle.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              ...related.map((item) => ({
                name: item.name,
                to: extraServicePath(item.slug),
                photo: item.hero,
                note: item.isCleanup ? "Quoted per property" : "Quoted per job",
              })),
              { name: "Lawn Care", to: "/services/lawn-care", photo: photos.lawnStriped, note: "Plans from $140 / mo" },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group flex cursor-pointer gap-4 overflow-hidden rounded-2xl bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2"
              >
                <img
                  src={mediaUrl(item.photo.id, 480)}
                  alt={item.photo.alt}
                  width={480}
                  height={360}
                  className="h-28 w-28 shrink-0 object-cover"
                  loading="lazy"
                />
                <span className="flex flex-1 flex-col justify-center py-3 pr-4">
                  <span className="font-display text-lg font-extrabold tracking-tight text-brand-navy">{item.name}</span>
                  <span className="mt-1 text-sm font-semibold text-brand-green-deep">{item.note}</span>
                  <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-navy">
                    Details{" "}
                    <ArrowRight
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                      aria-hidden
                    />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="areas-heading" className="border-y border-brand-navy/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <h2 id="areas-heading" className="display text-3xl sm:text-4xl">
            Where we work
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-brand-navy/75 sm:text-lg">{areasSentence()}</p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {neighbourhoods.map((area) => (
              <li
                key={area}
                className="rounded-full border border-brand-navy/15 bg-brand-surface px-4 py-2 text-sm font-medium text-brand-navy"
              >
                {area}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="bg-brand-surface">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <h2 id="faq-heading" className="display text-3xl sm:text-4xl">
            Questions
          </h2>
          <div className="mt-8 max-w-3xl divide-y divide-brand-navy/10 border-y border-brand-navy/10">
            {page.faqs.map((faq) => (
              <details key={faq.question} className="group py-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-brand-ink sm:text-xl">
                  <h3 className="text-left text-lg font-semibold sm:text-xl">{faq.question}</h3>
                  <span className="shrink-0 text-brand-green-deep transition-transform duration-200 group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <ServiceCtaBand phone={settings.phone} tel={tel} />
      <StickyQuoteBar phone={settings.phone} tel={tel} />
    </div>
  );
}

export default ExtraServiceDetail;
export { loader, meta };
