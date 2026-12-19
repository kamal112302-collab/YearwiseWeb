import { tryDb } from "../db.server";
import { mediaUrl, photos } from "./media";

const lawnCover = mediaUrl(photos.lawnStriped.id, 1600);
const snowCover = mediaUrl(photos.snowNight.id, 1600);
const snowBookCover = mediaUrl(photos.snowStorm.id, 1600);
const junkCover = mediaUrl(photos.junkBackyard.id, 1600);
const junkPriceCover = mediaUrl(photos.junkYard.id, 1600);

const guideBySlug = {
  "when-thunder-bay-lawn-season-starts": { season: "Lawn", serviceSlug: "lawn-care" },
  "how-much-lawn-care-costs-thunder-bay": { season: "Lawn", serviceSlug: "lawn-care" },
  "how-automatic-snow-removal-works-thunder-bay": { season: "Snow", serviceSlug: "snow-removal" },
  "when-to-book-snow-removal-thunder-bay": { season: "Snow", serviceSlug: "snow-removal" },
  "what-we-can-haul-junk-removal-thunder-bay": { season: "Junk", serviceSlug: "junk-removal" },
  "how-junk-removal-is-priced-thunder-bay": { season: "Junk", serviceSlug: "junk-removal" },
} as const;

export function guideMeta(slug: string) {
  return guideBySlug[slug as keyof typeof guideBySlug] ?? { season: "Guides", serviceSlug: "" };
}

const serviceNames: Record<string, string> = {
  "lawn-care": "Lawn care",
  "snow-removal": "Snow removal",
  "junk-removal": "Junk removal"
};

export function serviceNameFor(slug: string) {
  return serviceNames[slug] ?? "";
}

export var fallbackPosts = [{
  id: "post-lawn-cost",
  slug: "how-much-lawn-care-costs-thunder-bay",
  title: "How much lawn care costs in Thunder Bay",
  excerpt:
    "Yearwise lawn care in Thunder Bay starts at $140/month bi-weekly or $199/month weekly. Here’s what that includes.",
  coverImage: lawnCover,
  publishedAt: new Date("2026-11-19T12:00:00Z"),
  author: "Yearwise Services",
  bodyRichText: `<p>Yearwise Services provides lawn care in Thunder Bay with clear monthly pricing. Bi-weekly mowing starts at <strong>$140/month</strong> and weekly mowing at <strong>$199/month</strong>, based on a 2,500 sq. ft. lawn. One-time cuts start at $50+. Larger properties are quoted to fit.</p><h2>What a mowing visit includes</h2><p>Each visit covers mowing, trimming, blower cleanup, and mulched clippings. You stay on a weekly or bi-weekly route, so there's no juggling a different contractor every week.</p><h2>Turf care programs</h2><p>If you want more than mowing, turf programs start at $180 (aeration plus spring and fall fertilization). Mid and full-season programs are $300 and $600 and can add overseeding, summer fertilizer, dethatching, and a second aeration.</p><h2>Seasonal cleanups and extras</h2><p>Spring and fall cleanups, hedge trimming, gutter cleanup, fence staining, and other yard extras are quoted per property. Call <a href="tel:8073582540">(807) 358-2540</a> or use the <a href="/contact">quote form</a>.</p><p>Most new Thunder Bay customers get a first lawn visit within 3–5 days. There is no long-term contract. Year-round customers who also book snow and junk save 10% and get priority scheduling.</p><p>See <a href="/services/lawn-care">lawn care in Thunder Bay</a> for full plans and booking.</p>`,
  seoTitle: "How Much Lawn Care Costs in Thunder Bay | Yearwise",
  seoDescription:
    "Thunder Bay lawn care pricing from Yearwise: $140/mo bi-weekly, $199/mo weekly (2,500 sq. ft.), one-time from $50+. Turf programs from $180.",
}, {
  id: "post-snow-book",
  slug: "when-to-book-snow-removal-thunder-bay",
  title: "When to book snow removal in Thunder Bay",
  excerpt: "Book the snow plan before the first 2 inches if you want the driveway cleared without calling.",
  coverImage: snowBookCover,
  publishedAt: new Date("2026-12-09T12:00:00Z"),
  author: "Yearwise Services",
  bodyRichText: `<p>Book a snow plan before the first storm if you want the driveway cleared without calling. Yearwise season packages in Thunder Bay start at $549 + tax for a 1-car driveway. Once you are on the plan, the crew comes after 2 inches or more of snow.</p><h2>What the quote names</h2><p>The quote names the driveway size and the entrance paths. De-icing is only on the surfaces written in that quote. Surfaces that were not named are not part of the visit.</p><h2>When to call</h2><p>Call <a href="tel:8073582540">(807) 358-2540</a> before the first 2 inches if you want to be on the route. People who are not on a plan can ask about a one-off visit. Same-day is not guaranteed.</p><p>Year-round customers (lawn, snow, and junk) save 10% and get first pick of the schedule. There is no long-term contract.</p>`,
  seoTitle: "When to Book Snow Removal in Thunder Bay | Yearwise",
  seoDescription: "Book Yearwise snow removal before the first 2 inches. Season packages from $549 + tax by driveway size."
}, {
  id: "post-junk-price",
  slug: "how-junk-removal-is-priced-thunder-bay",
  title: "How junk removal is priced in Thunder Bay",
  excerpt: "Hauling starts at $99. A photo of the pile is the fastest way to get a quote.",
  coverImage: junkPriceCover,
  publishedAt: new Date("2026-12-03T12:00:00Z"),
  author: "Yearwise Services",
  bodyRichText: `<p>A junk haul in Thunder Bay starts at $99. The quote is based on the pile, so a photo of it is the fastest way to get a number. Nothing is billed from this website.</p><h2>What we take</h2><ul><li>Old furniture and mattresses</li><li>Appliances and electronics</li><li>Yard waste and construction debris</li><li>Hot tubs, sheds, and other bulky outdoor items</li></ul><h2>What we do not take</h2><p>We do not haul chemicals or asbestos. If you are not sure, ask before the visit is booked.</p><p>Call <a href="tel:8073582540">(807) 358-2540</a> or send the photo with the quote form. Hauling can often be same-day or next-day.</p>`,
  seoTitle: "How Junk Removal Is Priced in Thunder Bay | Yearwise",
  seoDescription: "Yearwise junk hauling starts at $99. Send a photo of the pile. Furniture and yard waste are in. Chemicals and asbestos are not."
}, {
  id: "post-lawn",
  slug: "when-thunder-bay-lawn-season-starts",
  title: "When lawn season starts in Thunder Bay",
  excerpt: "There is no single calendar date. We book from the first thaw through fall cleanup, and summer 2027 spots are open now.",
  coverImage: lawnCover,
  publishedAt: new Date("2026-11-26T12:00:00Z"),
  author: "Yearwise Services",
  bodyRichText: `<p>Thunder Bay does not thaw on a fixed day. Yearwise lawn care runs from the first thaw through fall cleanup: weekly or bi-weekly mowing, turf programs, and seasonal cleanups with the same crew.</p><p>Summer 2027 booking is open. Monthly mowing starts at $140 bi-weekly or $199 weekly (based on 2,500 sq. ft.). One-time cuts start at $50+. Turf care programs run from $180 to $600. The quote confirms the property before anything is billed.</p><h2>How soon can you start</h2><p>Most new customers get a first service within 3–5 days of calling. Peak weeks fill up, so booking early is the reliable way to get on the route. Call <a href="tel:8073582540">(807) 358-2540</a> or send the quote form.</p><p>Year-round customers (lawn, snow, and junk with the same crew) save 10% and get priority scheduling. No long-term contract.</p>`,
  seoTitle: "When Lawn Season Starts in Thunder Bay | Yearwise",
  seoDescription: "Thunder Bay lawn care from the first thaw through fall cleanup. Plans from $140/mo. Summer 2027 booking is open."
}, {
  id: "post-snow",
  slug: "how-automatic-snow-removal-works-thunder-bay",
  title: "How automatic snow removal works in Thunder Bay",
  excerpt: "Once you're on a Yearwise snow plan, you don't call after every storm. Here's what happens after 2 inches fall.",
  coverImage: snowCover,
  publishedAt: new Date("2026-12-16T12:00:00Z"),
  author: "Yearwise Services",
  bodyRichText: `<p>Thunder Bay winters are unpredictable. That's why our snow removal plan is automatic: when snowfall reaches 2 inches or more, our crew is dispatched to your driveway, cleared and de-iced before you need to leave for work.</p><p>You don't text, call, or wonder if anyone's coming. You're already on the route because you're a Yearwise customer.</p><h2>What's included</h2><p>Driveway clearing, entrance paths, and de-icing on treated surfaces named in the quote. Emergency visits can often be arranged same-day or next-day for people who are not on a plan. Call <a href="tel:8073582540">(807) 358-2540</a>.</p>`,
  seoTitle: "Automatic Snow Removal Thunder Bay | Yearwise",
  seoDescription: "Learn how Yearwise automatic snow removal works after 2 inches of snow, with no calling every storm."
}, {
  id: "post-junk",
  slug: "what-we-can-haul-junk-removal-thunder-bay",
  title: "What we can haul with junk removal in Thunder Bay",
  excerpt: "Furniture, appliances, yard waste, hot tubs, sheds. If you can point at it, we can usually haul it. Chemicals and asbestos are the exception.",
  coverImage: junkCover,
  publishedAt: new Date("2026-11-12T12:00:00Z"),
  author: "Yearwise Services",
  bodyRichText: `<p>Junk removal should be simple: you point, we load, haul, and dispose responsibly.</p><h2>Common items</h2><ul><li>Old furniture and mattresses</li><li>Appliances and electronics</li><li>Yard waste and construction debris</li><li>Hot tubs, sheds, and bulky outdoor items</li></ul><p>We recycle and donate whenever possible. We do not haul hazardous materials such as chemicals or asbestos. If you are unsure, ask before we book the visit.</p><p>Hauling starts at $99 a visit and can often be same-day or next-day. A photo of the pile makes the quote faster. Call <a href="tel:8073582540">(807) 358-2540</a>.</p>`,
  seoTitle: "Junk Removal Items Thunder Bay | Yearwise",
  seoDescription: "Yearwise junk hauling in Thunder Bay: furniture, appliances, yard waste, and more from $99. Chemicals and asbestos are not hauled."
}];

function publicPost(post: (typeof fallbackPosts)[number]) {
  const { bodyRichText: _body, seoTitle: _seoTitle, seoDescription: _seoDescription, ...rest } = post;
  return { ...rest, ...guideMeta(post.slug) };
}

function byDateDesc<T extends { publishedAt: Date | string | null }>(posts: T[]) {
  return [...posts].sort((a, b) => {
    const aTime = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
    const bTime = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
    return bTime - aTime;
  });
}

export async function getPublishedPosts() {
  const client = tryDb();
  if (!client) return byDateDesc(fallbackPosts.map(publicPost));
  try {
    const rows = await client.blogPost.findMany({
      where: { status: "published" },
      orderBy: { publishedAt: "desc" },
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        coverImage: true,
        publishedAt: true,
        author: true
      }
    });
    if (rows.length === 0) return byDateDesc(fallbackPosts.map(publicPost));
    const slugs = new Set(rows.map((row: { slug: string }) => row.slug));
    const extras = fallbackPosts.filter(post => !slugs.has(post.slug)).map(publicPost);
    const published = rows.map((row: { slug: string }) => ({ ...row, ...guideMeta(row.slug) }));
    return byDateDesc([...published, ...extras]);
  } catch {
    return byDateDesc(fallbackPosts.map(publicPost));
  }
}

export async function getPostBySlug(slug: string) {
  const client = tryDb();
  const attach = <T extends { slug: string }>(post: T) => ({ ...post, ...guideMeta(post.slug) });
  if (!client) {
    const post = fallbackPosts.find(p => p.slug === slug);
    return post ? attach(post) : null;
  }
  try {
    const row = await client.blogPost.findFirst({
      where: {
        slug,
        status: "published"
      }
    });
    if (!row) {
      const post = fallbackPosts.find(p => p.slug === slug);
      return post ? attach(post) : null;
    }
    return attach(row);
  } catch {
    const post = fallbackPosts.find(p => p.slug === slug);
    return post ? attach(post) : null;
  }
}
