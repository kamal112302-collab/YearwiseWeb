import { tryDb } from "../db.server";
import {
  defaultSettings,
  defaultServices,
  defaultFaqs,
  defaultSnowPricing,
  defaultLawnPricing,
  parseDiscountPercent,
} from "./content.data";
import { asPublicId, comparisons, serviceMedia, servicePhoto } from "./media";
import type { LawnPricing, ServicePhotoRecord, ServiceRecord, SnowPricing } from "./content.types";

const CONTENT_TTL_MS = 60_000;
const contentCache = new Map<string, { expires: number; value: Promise<unknown> }>();

function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = contentCache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value as Promise<T>;
  const value = load();
  contentCache.set(key, { expires: Date.now() + CONTENT_TTL_MS, value });
  value.catch(() => contentCache.delete(key));
  return value;
}

/** Call after any admin write so storefront pages show the change on the next request. */
export function clearContentCache() {
  contentCache.clear();
}

/** Wraps an admin action so the content cache is cleared once it finishes, even on redirect. */
export function clearsContentCache<A extends unknown[], R>(action: (...args: A) => Promise<R>) {
  return async (...args: A) => {
    try {
      return await action(...args);
    } finally {
      clearContentCache();
    }
  };
}

function fallbackPhotos(slug: string): ServicePhotoRecord[] {
  const media = serviceMedia[slug as keyof typeof serviceMedia];
  const pair = comparisons[slug as keyof typeof comparisons];
  if (!media || !pair) return [];
  return [
    ...media.gallery.map((shot, index) => ({
      id: shot.id,
      alt: shot.alt,
      role: "gallery" as const,
      sortOrder: index,
    })),
    { id: pair.before.id, alt: pair.before.alt, role: "before" as const, sortOrder: 0 },
    { id: pair.after.id, alt: pair.after.alt, role: "after" as const, sortOrder: 0 },
  ];
}

function withFallbackImages(service: Omit<ServiceRecord, "photos"> & { photos?: ServicePhotoRecord[] }): ServiceRecord {
  const hero = asPublicId(service.heroImage) ?? servicePhoto(service.slug, "hero").id;
  const card = asPublicId(service.cardImage) ?? servicePhoto(service.slug, "card").id;
  const photos = service.photos?.length ? service.photos : fallbackPhotos(service.slug);
  return {
    ...service,
    heroImage: hero,
    cardImage: card,
    photos,
  };
}

export function getSiteSettings() {
  return cached("settings", loadSiteSettings);
}

async function loadSiteSettings() {
  const client = tryDb();
  if (!client) return defaultSettings;
  try {
    const rows = await client.siteSetting.findMany({
      where: {
        key: {
          in: ["phone", "email", "promoBanner", "businessHours", "address", "yearRoundDiscountPercent"],
        },
      },
    });
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return {
      phone: String(map.phone ?? defaultSettings.phone),
      email: String(map.email ?? defaultSettings.email),
      promoBanner: String(map.promoBanner ?? defaultSettings.promoBanner),
      businessHours: String(map.businessHours ?? defaultSettings.businessHours),
      address: String(map.address ?? defaultSettings.address),
      yearRoundDiscountPercent: parseDiscountPercent(
        map.yearRoundDiscountPercent ?? defaultSettings.yearRoundDiscountPercent,
      ),
    };
  } catch {
    return defaultSettings;
  }
}

export function getServices() {
  return cached("services", loadServices);
}

async function loadServices() {
  const client = tryDb();
  if (!client) return defaultServices.map((service) => withFallbackImages(service));
  try {
    const rows = await client.service.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        photos: { orderBy: { sortOrder: "asc" } },
      },
    });
    if (rows.length === 0) return defaultServices.map((service) => withFallbackImages(service));
    return rows.map((s) =>
      withFallbackImages({
        id: s.id,
        slug: s.slug,
        name: s.name,
        shortDescription: s.shortDescription,
        description: s.description,
        startingPrice: Number(s.startingPrice),
        heroImage: s.heroImage,
        cardImage: s.cardImage ?? s.heroImage,
        sortOrder: s.sortOrder,
        seoTitle: s.seoTitle,
        seoDescription: s.seoDescription,
        photos: s.photos.map((photo) => ({
          id: photo.publicId,
          alt: photo.altText,
          role: photo.role,
          sortOrder: photo.sortOrder,
        })),
      }),
    );
  } catch {
    return defaultServices.map((service) => withFallbackImages(service));
  }
}

export async function getServiceBySlug(slug: string) {
  return (await getServices()).find((s) => s.slug === slug) ?? null;
}

export function getFaqs() {
  return cached("faqs", loadFaqs);
}

async function loadFaqs() {
  const client = tryDb();
  if (!client) return defaultFaqs;
  try {
    const rows = await client.faq.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    if (rows.length === 0) return defaultFaqs;
    const mapped: { id: string; question: string; answer: string; sortOrder: number }[] = rows.map(
      (f: { id: string; question: string; answer: string; sortOrder: number }) => ({
        id: f.id,
        question: f.question,
        answer: f.answer,
        sortOrder: f.sortOrder,
      }),
    );
    const questions = new Set(mapped.map((faq) => faq.question));
    return [...mapped, ...defaultFaqs.filter((faq) => !questions.has(faq.question))].sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );
  } catch {
    return defaultFaqs;
  }
}

const SNOW_SETTING_KEYS = [
  "snowEarlyBirdDiscount",
  "snowEarlyBirdDeadline",
  "snowCommercialHeading",
  "snowCommercialBody",
  "snowCommercialPriceNote",
  "snowCommercialImage",
] as const;

export function getSnowPricing() {
  return cached("snowPricing", loadSnowPricing);
}

async function loadSnowPricing(): Promise<SnowPricing> {
  const client = tryDb();
  if (!client) return defaultSnowPricing;
  try {
    const [tiers, addOns, settings] = await Promise.all([
      client.snowPricingTier.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      client.snowAddOn.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      client.siteSetting.findMany({
        where: { key: { in: [...SNOW_SETTING_KEYS] } },
      }),
    ]);
    const map = Object.fromEntries(settings.map((row) => [row.key, row.value]));
    const discount = Number(map.snowEarlyBirdDiscount ?? defaultSnowPricing.earlyBird.discount);
    const deadline = String(map.snowEarlyBirdDeadline ?? defaultSnowPricing.earlyBird.deadline);
    const deadlineDate = deadline ? new Date(deadline) : null;
    const active = Boolean(deadlineDate && !Number.isNaN(deadlineDate.getTime()) && deadlineDate.getTime() >= Date.now());

    return {
      tiers:
        tiers.length > 0
          ? tiers.map((tier) => ({
              id: tier.id,
              label: tier.label,
              price: Number(tier.price),
              sortOrder: tier.sortOrder,
            }))
          : defaultSnowPricing.tiers,
      addOns:
        addOns.length > 0
          ? addOns.map((addOn) => ({
              id: addOn.id,
              name: addOn.name,
              price: addOn.price == null ? null : Number(addOn.price),
              sortOrder: addOn.sortOrder,
            }))
          : defaultSnowPricing.addOns,
      earlyBird: {
        discount: Number.isFinite(discount) ? discount : defaultSnowPricing.earlyBird.discount,
        deadline,
        active,
      },
      commercial: {
        heading: String(map.snowCommercialHeading ?? defaultSnowPricing.commercial.heading),
        body: String(map.snowCommercialBody ?? defaultSnowPricing.commercial.body),
        priceNote: String(map.snowCommercialPriceNote ?? defaultSnowPricing.commercial.priceNote),
        image: asPublicId(String(map.snowCommercialImage ?? "")) ?? defaultSnowPricing.commercial.image,
      },
    };
  } catch {
    return defaultSnowPricing;
  }
}

export function getLawnPricing() {
  return cached("lawnPricing", loadLawnPricing);
}

async function loadLawnPricing(): Promise<LawnPricing> {
  const client = tryDb();
  if (!client) return defaultLawnPricing;
  try {
    const [plans, turfPrograms, quoteServices] = await Promise.all([
      client.lawnMowingPlan.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      client.lawnTurfProgram.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      client.lawnQuoteService.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);

    return {
      plans:
        plans.length > 0
          ? plans.map((plan) => ({
              id: plan.id,
              label: plan.label,
              price: Number(plan.price),
              cadence: plan.cadence,
              basisNote: plan.basisNote,
              includes: plan.includes,
              sortOrder: plan.sortOrder,
            }))
          : defaultLawnPricing.plans,
      turfPrograms:
        turfPrograms.length > 0
          ? turfPrograms.map((program) => ({
              id: program.id,
              name: program.name,
              price: Number(program.price),
              features: program.features,
              sortOrder: program.sortOrder,
            }))
          : defaultLawnPricing.turfPrograms,
      quoteServices:
        quoteServices.length > 0
          ? quoteServices.map((service) => ({
              id: service.id,
              name: service.name,
              category: service.category,
              description: service.description,
              sortOrder: service.sortOrder,
            }))
          : defaultLawnPricing.quoteServices,
    };
  } catch {
    return defaultLawnPricing;
  }
}

