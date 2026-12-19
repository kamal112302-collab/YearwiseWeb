import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { defaultFaqs, googleRating, googleReviewsUrl, reviews } from "~/lib/content.data";
import { comparisons, heroVideo, mediaSrcSet, mediaUrl, photos, videoUrl } from "~/lib/media";
import { BeforeAfter } from "~/components/storefront/BeforeAfter";
import { ExpandingCards } from "~/components/ui/expanding-cards";
import { FrostOverlay } from "~/components/ui/frost-overlay";
import { SeasonPackageCard } from "~/components/ui/season-package-card";
import { TimelineScrubber, type TimelineStop } from "~/components/ui/timeline-scrubber";
import { servicePageCopy } from "~/lib/service-pages";
import { quoteHref } from "~/lib/quote-link";
import { extraServicePath } from "~/lib/extra-service-pages";
import { formatCurrency } from "~/lib/utils";
import type { ServiceRecord, SnowPricing } from "~/lib/content.types";
import { GoogleReviews } from "./GoogleReviews";
import { useHomeMotion } from "./useHomeMotion";

const seasonCardImages = [photos.snowNight, photos.snowAction, photos.snowStorm] as const;

const unsplash = (id: string, width: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=70`;

const seasonPhoto = (id: string) => ({
  src: unsplash(id, 1400),
  srcSet: [640, 960, 1400].map((width) => `${unsplash(id, width)} ${width}w`).join(", "),
});

const seasonStops: TimelineStop[] = [
  { month: 0, ...seasonPhoto("1576029765637-2931132ba2d4"), title: "Driveways cleared after every 2 inches", value: -21, valueSuffix: "°", valueLabel: "Average low" },
  { month: 3, ...seasonPhoto("1734079692160-fcbe4be6ab96"), title: "Spring cleanup clears the winter mess", value: 9, valueSuffix: "°", valueLabel: "Average high" },
  { month: 6, ...seasonPhoto("1734303023491-db8037a21f09"), title: "Weekly cuts through the long evenings", value: 24, valueSuffix: "°", valueLabel: "Average high" },
  { month: 9, ...seasonPhoto("1733286125300-b4c5563295ad"), title: "Leaves cleared and hauled away", value: 10, valueSuffix: "°", valueLabel: "Average high" },
  { month: 11, ...seasonPhoto("1664289342468-fa99588e60b8"), title: "Lights up, snow plan on", value: -17, valueSuffix: "°", valueLabel: "Average low" },
];

const quoteClass =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-green px-6 text-sm font-semibold text-white hover:bg-brand-green-deep transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2";

const proof = ["Insured crew", "Quote before work", "Cancel anytime", "Thunder Bay only"];

const steps = [
  { title: "Free quote", body: "Call us, or send the form. Most quotes take a few minutes." },
  { title: "We book the visit", body: "Most new jobs start within a few days. Snow customers are automatic after 2 inches." },
  { title: "We do the job", body: "Lawn, snow, or junk. One insured crew." },
  { title: "Handshake", body: "Not happy? We make it right. No long-term contract. We earn the next visit." },
];

const cleanupVisit = {
  id: "spring-fall-cleanup",
  title: "Spring & Fall Cleanup",
  steps: ["Send photos or book a walk-through", "We rake, clear beds, and prune", "Leaves and debris hauled away", "Quoted per property"],
};

/** Poster paints first; the video is chosen after hydration so phones get the small file and data savers get none. */
function HeroVideo() {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wide = window.matchMedia("(min-width: 768px)").matches;
    const load = () =>
      setSrc(wide ? videoUrl(heroVideo.id, 1600) : videoUrl(heroVideo.id, 720).replace("q_auto:eco", "q_auto:low"));
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    return () => window.removeEventListener("load", load);
  }, []);

  if (!src) return null;
  return (
    <video
      key={src}
      src={src}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden
      className="absolute inset-0 h-full w-full object-cover object-center"
    />
  );
}

const homeFaqs = ["faq-1", "faq-4", "faq-5"]
  .map((id) => defaultFaqs.find((faq) => faq.id === id))
  .filter((faq): faq is (typeof defaultFaqs)[number] => Boolean(faq));

export function HomeExperience({
  phone,
  services,
  areas,
  snowPricing,
  yearRoundDiscountPercent,
}: {
  phone: string;
  services: ServiceRecord[];
  areas: string[];
  snowPricing: SnowPricing;
  yearRoundDiscountPercent: number;
}) {
  const tel = phone.replace(/[^\d+]/g, "");
  const discount = `${yearRoundDiscountPercent}%`;
  const rootRef = useHomeMotion();
  const bySlug = (slug: string) => services.find((service) => service.slug === slug);
  const lawn = bySlug("lawn-care");
  const snow = bySlug("snow-removal");
  const junk = bySlug("junk-removal");
  const priced = [lawn, snow, junk].filter((service): service is ServiceRecord => Boolean(service));
  const snowFrom = snowPricing.tiers[0]?.price ?? snow?.startingPrice ?? 549;
  const featuredSnowIndex = snowPricing.tiers.length === 1 ? 0 : 1;
  const [activeSnowCard, setActiveSnowCard] = useState(featuredSnowIndex);

  return (
    <div ref={rootRef} className="bg-brand-surface">
      <section className="relative flex min-h-[92vh] items-center overflow-hidden bg-brand-navy">
        <div className="absolute inset-0" data-hero-photo>
          <img
            src={mediaUrl(heroVideo.poster, 1080)}
            srcSet={mediaSrcSet(heroVideo.poster, [640, 1080, 1600])}
            sizes="100vw"
            alt=""
            aria-hidden
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <HeroVideo />
        </div>

        <div className="absolute inset-0 z-10 bg-gradient-to-r from-brand-navy/95 via-brand-navy/55 via-45% to-transparent" />
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-brand-navy/80 via-transparent to-black/25" />

        <div className="relative z-20 mx-auto w-full max-w-7xl px-4 pb-24 pt-32 sm:px-6 sm:pb-28 sm:pt-36 lg:px-8 lg:pb-32 lg:pt-40">
          <div className="max-w-2xl">
            <p data-hero className="text-sm text-white/80">All-season property care in Thunder Bay</p>

            <h1 data-hero className="mt-4 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
              Save Your Weekends,
              <br />
              Love Your Yard.
            </h1>

            <p data-hero className="mt-4 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
              Thunder Bay's trusted crew for pristine lawn care, winter snow clearing, and stress-free junk hauling. One insured team, transparent rates, year-round peace of mind.
            </p>

            <div data-hero className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/contact" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-green px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-brand-green-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                Get Free Quote <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a href={`tel:${tel}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/40 px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/10">
                Call {phone}
              </a>
            </div>

            <p data-hero className="mt-8 border-t border-white/15 pt-5 text-sm text-white/80">
              One number for lawn, snow, and junk. Licensed and insured.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.3fr)] lg:gap-16">
          <div data-reveal className="lg:sticky lg:top-32">
            <h2 className="display text-4xl sm:text-5xl">
              We're Building a Greener, Cleaner, Stronger Thunder Bay.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
              From spring cleanups and summer cuts to sub-zero winter snow management and heavy junk removal. One dedicated, insured crew taking pride in every yard and driveway across Thunder Bay.
            </p>
            <div className="mt-4 max-w-md text-sm text-brand-navy/70">{areas.join(" · ")}</div>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link to="/services" className={quoteClass}>
                Explore Services <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link to="/about" className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-brand-navy transition-colors hover:text-brand-green-deep">
                Learn More <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {services.map((service) => {
              const cardId = service.cardImage || service.heroImage;
              return (
                <Link key={service.slug} to={`/services/${service.slug}`} data-reveal className="mission-card group h-[26rem] cursor-pointer sm:h-[32rem]">
                  {cardId ? (
                    <img src={mediaUrl(cardId, 800)} alt={`${service.name} in Thunder Bay`} width={800} height={1067} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                  ) : null}
                  <span className="absolute inset-0 bg-gradient-to-t from-brand-navy/90 via-brand-navy/30 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <span className="block text-lg font-semibold group-hover:text-white">{service.name}</span>
                    <span className="mt-1 line-clamp-2 block text-sm leading-snug text-white/80">{service.shortDescription}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="seasons-heading" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div data-reveal className="max-w-2xl">
          <p className="text-sm text-brand-green-deep">Our seasons</p>
          <h2 id="seasons-heading" className="display mt-2 text-3xl sm:text-4xl">
            One crew through every Thunder Bay season.
          </h2>
        </div>
        <div data-reveal className="mt-8">
          <TimelineScrubber
            stops={seasonStops}
            heading="A year with Yearwise"
            autoPlay={5000}
            className="rounded-none border-0 bg-transparent p-0 md:p-0"
          />
        </div>
      </section>

      <section aria-labelledby="snow-plan-heading" className="relative overflow-hidden bg-brand-navy text-white">
        {(snow?.cardImage || snow?.heroImage) ? (
          <>
            <img
              src={mediaUrl((snow.cardImage || snow.heroImage)!, 2000)}
              alt="Snow removal crew clearing a Thunder Bay driveway"
              width={2000}
              height={1200}
              className="absolute inset-0 h-full w-full object-cover opacity-35"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-brand-navy/80 via-brand-navy/92 to-brand-navy" />
          </>
        ) : null}
        <FrostOverlay reach={0.36} className="opacity-80" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-sm text-white/70">Thunder Bay · automatic after 2 inches</p>
            <h2 id="snow-plan-heading" className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Snow removal for the season.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Book the driveway once. The crew comes after every 2 inches. No calling after each storm. Season prices below are before tax; the quote confirms the size.
            </p>
          </div>

          <div
            className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            onMouseLeave={() => setActiveSnowCard(featuredSnowIndex)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setActiveSnowCard(featuredSnowIndex);
              }
            }}
          >
            {snowPricing.tiers.map((tier, index) => {
              const featured = index === featuredSnowIndex;
              const shot = seasonCardImages[index % seasonCardImages.length];
              return (
                <SeasonPackageCard
                  key={tier.id}
                  title={tier.label}
                  subtitle={featured ? "Most driveways" : "Season package"}
                  priceLabel={formatCurrency(tier.price)}
                  priceNote="+ tax / season"
                  imageUrl={mediaUrl(shot.id, 900)}
                  href={quoteHref("snow-removal", tier.id)}
                  featured={featured}
                  active={activeSnowCard === index}
                  onActivate={() => setActiveSnowCard(index)}
                />
              );
            })}
            <SeasonPackageCard
              title="Custom plan"
              subtitle="Bigger or unusual property?"
              priceLabel="Quote"
              priceNote="+ tax"
              highlights={["Long driveways", "walkways", "add-ons in one price"]}
              imageUrl={mediaUrl(photos.snowPlow.id, 900)}
              href={quoteHref("snow-removal", "custom")}
              ctaLabel="Build my plan"
              custom
              active={activeSnowCard === snowPricing.tiers.length}
              onActivate={() => setActiveSnowCard(snowPricing.tiers.length)}
            />
          </div>

          {snowPricing.earlyBird.active ? (
            <p className="mt-6 rounded-xl bg-brand-green-deep px-5 py-4 text-sm font-semibold text-white sm:text-base">
              Book before {snowPricing.earlyBird.deadline} and save {formatCurrency(snowPricing.earlyBird.discount)} on any season package.
            </p>
          ) : snowPricing.earlyBird.discount > 0 ? (
            <p className="mt-6 border-l-2 border-brand-green pl-4 text-sm text-white/80 sm:text-base">
              Early-bird: save {formatCurrency(snowPricing.earlyBird.discount)} when the season deadline is announced. Ask when you call.
            </p>
          ) : null}

          <div className="mt-14 grid gap-10 border-t border-white/15 pt-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
            <div>
              <h3 className="text-xl font-semibold text-white">Add-ons</h3>
              <p className="mt-2 max-w-md text-sm text-white/70">
                Quoted with the driveway, not guessed from this page.
              </p>
              <ul className="mt-6 divide-y divide-white/15 border-y border-white/15">
                {snowPricing.addOns.map((addOn) => (
                  <li key={addOn.id} className="flex items-baseline justify-between gap-4 py-4">
                    <span className="text-base text-white/90">{addOn.name}</span>
                    <span className="shrink-0 tabular-nums text-sm text-white/70">
                      {addOn.price == null ? "Ask for pricing" : formatCurrency(addOn.price)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col justify-end gap-4">
              <Link to={quoteHref("snow-removal")} className={quoteClass}>
                Book a snow plan <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a
                href={`tel:${tel}`}
                className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border border-white/40 px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/10"
              >
                Call {phone}
              </a>
              <Link
                to="/services/snow-removal"
                className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-white/85 underline-offset-4 hover:text-white hover:underline"
              >
                Full snow removal details <ArrowRight className="ml-1 size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>

        <div className="relative border-t border-white/10 bg-black/25">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-14 lg:px-8 lg:py-16">
            <div>
              <h3 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {snowPricing.commercial.heading}
              </h3>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-white/80">{snowPricing.commercial.body}</p>
              <p className="mt-3 text-sm text-white/70">{snowPricing.commercial.priceNote}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={`tel:${tel}`} className={quoteClass}>
                  Commercial quote <ArrowRight className="size-4" aria-hidden />
                </a>
                <Link
                  to="/services/snow-removal"
                  className="inline-flex min-h-12 cursor-pointer items-center rounded-full border border-white/35 px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/10"
                >
                  Snow page
                </Link>
              </div>
            </div>
            {snowPricing.commercial.image ? (
              <img
                src={mediaUrl(snowPricing.commercial.image, 1200)}
                alt="Commercial snow clearing equipment"
                width={1200}
                height={900}
                className="h-[16rem] w-full rounded-xl object-cover sm:h-[20rem]"
                loading="lazy"
              />
            ) : null}
          </div>
        </div>
      </section>

      <section aria-labelledby="results-heading" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.15fr)] lg:gap-16">
          <div>
            <p className="text-sm font-semibold text-brand-green-deep">Real Thunder Bay property</p>
            <h2 id="results-heading" className="display mt-3 text-3xl sm:text-4xl">
              See the difference a cleanup makes.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-brand-navy/80">
              Cedar needles, moss, and months of debris turned a side path into a mess. One visit cleared the pavers and opened the walkway again. It's the kind of before-and-after we leave on lawns, driveways, and junk piles across the city.
            </p>
            <ul className="mt-6 flex flex-col gap-2 text-sm text-brand-navy">
              <li>Fall cleanup and debris haul-away</li>
              <li>Paths, beds, and edges left usable</li>
              <li>Quote before work, no surprises</li>
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/contact" className={quoteClass}>
                Get a free quote <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a href={`tel:${tel}`} className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand-green-deep hover:underline">
                Call {phone}
              </a>
            </div>
          </div>
          <BeforeAfter
            before={comparisons["lawn-care"].before}
            after={comparisons["lawn-care"].after}
            hideCaption
          />
        </div>
      </section>

      <section className="border-y border-brand-green/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-brand-navy">{proof.join(" · ")}</p>
          <p className="mt-2 text-sm text-brand-navy/80">Fall cleanup is open, and a snow plan can be booked before the first storm.</p>
        </div>
      </section>

      <GoogleReviews
        reviews={reviews}
        ratingValue={googleRating.ratingValue}
        reviewCount={googleRating.reviewCount}
        googleReviewsUrl={googleReviewsUrl}
        phone={phone}
        tel={tel}
      />

      <section aria-labelledby="visit-heading" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <h2 id="visit-heading" className="display max-w-xl text-3xl sm:text-4xl">
          The visit, spelled out.
        </h2>
        <p className="mt-3 max-w-lg text-base text-brand-navy/80">Pick a service. This is the visit.</p>
        <div className="mt-8">
          <ExpandingCards
            defaultId="snow-removal"
            items={services
              .filter((service) => servicePageCopy[service.slug])
              .flatMap((service) => {
                const card = {
                  id: service.slug,
                  title: service.name,
                  imageUrl: mediaUrl(service.cardImage || service.heroImage || photos.lawnStriped.id, 1200),
                };
                if (service.slug !== "lawn-care") return [card];
                return [
                  card,
                  { id: cleanupVisit.id, title: cleanupVisit.title, imageUrl: mediaUrl(photos.lawnFallCleanup.id, 1200) },
                ];
              })}
            renderExpanded={(item) => {
              const isCleanup = item.id === cleanupVisit.id;
              const stepTitles = isCleanup
                ? cleanupVisit.steps
                : servicePageCopy[item.id]?.steps.map((step) => step.title);
              if (!stepTitles) return null;
              return (
                <div className="text-white">
                  <h3 className="text-2xl font-semibold sm:text-3xl">{item.title}</h3>
                  <ol className="mt-5 flex flex-col gap-2.5">
                    {stepTitles.map((title, index) => (
                      <li key={title} className="text-base font-medium text-white/90">
                        <span className="text-brand-mint">{index + 1}.</span> {title}
                      </li>
                    ))}
                  </ol>
                  {isCleanup ? (
                    <div className="mt-6 flex flex-wrap gap-x-6">
                      <Link
                        to={extraServicePath("spring-cleanup")}
                        className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand-mint hover:underline"
                      >
                        Spring cleanup <ArrowRight className="ml-1 size-4" aria-hidden />
                      </Link>
                      <Link
                        to={extraServicePath("fall-cleanup")}
                        className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand-mint hover:underline"
                      >
                        Fall cleanup <ArrowRight className="ml-1 size-4" aria-hidden />
                      </Link>
                    </div>
                  ) : (
                    <Link
                      to={`/services/${item.id}`}
                      className="mt-6 inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand-mint hover:underline"
                    >
                      Service details <ArrowRight className="ml-1 size-4" aria-hidden />
                    </Link>
                  )}
                </div>
              );
            }}
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <h2 className="display max-w-xl text-3xl sm:text-4xl">One job, or the whole year.</h2>
        <p className="mt-3 max-w-lg text-sm text-muted-foreground">Starting prices. The quote confirms the property. Nothing is billed from this page.</p>
        <div className="mt-8 grid gap-12 border-t border-brand-navy/10 pt-8 lg:grid-cols-2">
          <article>
            <h3 className="text-2xl font-semibold text-brand-navy">As you need it</h3>
            <p className="mt-2 text-sm text-muted-foreground">Book a visit when the lawn, the snow, or the pile needs it.</p>
            <ul className="mt-6 flex flex-col gap-3 text-sm">
              {priced.map((service) => (
                <li key={service.slug} className="flex items-center justify-between gap-4 border-b border-brand-navy/10 pb-3">
                  <span className="font-medium text-brand-navy">{service.name}</span>
                  <span className="text-brand-navy">
                    {service.slug === "lawn-care"
                      ? `From ${formatCurrency(140)} / mo`
                      : `From ${formatCurrency(service.slug === "snow-removal" ? snowFrom : service.startingPrice)}${
                          service.slug === "snow-removal" ? " / season" : ""
                        }`}
                  </span>
                </li>
              ))}
            </ul>
            <Link to="/contact" className={`${quoteClass} mt-8`}>
              Get a quote <ArrowRight className="size-4" aria-hidden />
            </Link>
          </article>

          <article>
            <h3 className="text-2xl font-semibold text-brand-navy">One crew, every season</h3>
            <p className="mt-2 text-sm text-brand-navy/80">Lawn, snow, and junk with the same people. Save {discount} and get first pick of the schedule.</p>
            <ul className="mt-6 flex flex-col gap-3 text-sm text-brand-navy">
              <li>{discount} off year-round</li>
              <li>First pick of the schedule</li>
              <li>Cancel anytime. No long-term contract</li>
            </ul>
            <Link to="/contact" className={`${quoteClass} mt-8`}>
              Get a quote <ArrowRight className="size-4" aria-hidden />
            </Link>
          </article>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <h2 className="display max-w-xl text-3xl sm:text-4xl">From the call to the handshake.</h2>
          <ol className="mt-8 max-w-2xl divide-y divide-brand-navy/10 border-y border-brand-navy/10">
            {steps.map((step, index) => (
              <li key={step.title} className="py-5">
                <h3 className="text-lg font-semibold text-brand-navy">{index + 1}. {step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <h2 className="display max-w-xl text-3xl sm:text-4xl">A few answers before you call.</h2>
        <div className="mt-8 divide-y divide-brand-navy/10 border-y border-brand-navy/10">
          {homeFaqs.map((faq) => (
            <details key={faq.id} className="group py-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-brand-ink">
                {faq.question}
                <span className="text-brand-green-deep transition-transform group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
        <Link to="/faq" className="mt-6 inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand-green-deep hover:underline">
          All questions <ArrowRight className="ml-1 size-4" aria-hidden />
        </Link>
      </section>

      <section className="bg-brand-mint">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1.2fr_auto] lg:px-8 lg:py-24">
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">Your property, handled.</h2>
            <p className="mt-3 max-w-lg text-sm text-brand-navy/80">Give us a call. Most quotes take less than five minutes, and we start most new jobs within a few days.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={`tel:${tel}`} className={quoteClass}>
              Call {phone}
            </a>
            <Link to="/contact" className="inline-flex min-h-12 cursor-pointer items-center rounded-full border border-brand-navy/30 px-6 text-sm font-semibold text-brand-navy transition-colors hover:bg-white/60">
              Request online
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
