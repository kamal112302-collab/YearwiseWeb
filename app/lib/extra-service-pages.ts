import { photos, type Photo } from "./media";
import type { ServiceFaq } from "./service-pages";

export type ExtraServicePage = {
  slug: string;
  name: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  lead: string;
  who: string;
  timing: string;
  hero: Photo;
  comparison?: { before: Photo; after: Photo };
  gallery: Photo[];
  video?: { id: string; poster: Photo };
  steps: { title: string; body: string }[];
  included: string[];
  excluded: string[];
  faqs: ServiceFaq[];
  isCleanup: boolean;
};

export const extraServicePages: Record<string, ExtraServicePage> = {
  "spring-cleanup": {
    slug: "spring-cleanup",
    name: "Spring Cleanup",
    seoTitle: "Spring Cleanup Thunder Bay | Yard Cleanup | Yearwise",
    seoDescription:
      "Spring yard cleanup in Thunder Bay: raking, flower bed cleanup, pruning, and debris haul-away. Insured local crew. Quoted per property. Free quote.",
    h1: "Spring cleanup in Thunder Bay",
    lead: "Yearwise spring cleanup gets the yard ready after the snow melts: raking, flower bed cleanup, pruning, and debris removal. Every cleanup is quoted per property.",
    who: "Thunder Bay homeowners whose yard came out of winter covered in leaves, branches, and debris.",
    timing:
      "Spring cleanups start once the snow is gone and the ground firms up, usually April to May in Thunder Bay. Book early: the first warm weeks fill up fast.",
    hero: photos.lawnDeckPool,
    comparison: { before: photos.cleanupBefore, after: photos.cleanupAfter },
    gallery: [photos.springCleanupHover, photos.lawnEdging, photos.lawnStriped],
    steps: [
      {
        title: "Send photos or book a walk-through",
        body: "Text a few photos of the yard or call us. We quote the cleanup for your property before any work starts.",
      },
      {
        title: "We rake and clear the beds",
        body: "Leaves, dead grass, and winter debris come off the lawn. Flower beds are cleaned out and edges tidied.",
      },
      {
        title: "We prune and pick up",
        body: "Light pruning of shrubs and broken branches, plus the sticks and litter left behind by the snow.",
      },
      {
        title: "Debris hauled away",
        body: "Yard waste is bagged or loaded and taken away, so you are not left with a pile at the curb.",
      },
    ],
    included: [
      "Raking leaves, dead grass, and winter debris",
      "Flower bed cleanup and edging",
      "Light pruning of shrubs and broken branches",
      "Yard waste bagged or hauled away",
    ],
    excluded: ["Work that was not named in the quote", "Tree removal and large stumps"],
    faqs: [
      {
        question: "How much does a spring cleanup cost in Thunder Bay?",
        answer:
          "Every spring cleanup is quoted per property, based on yard size and how much debris there is. Send a few photos or call (807) 358-2540 for a free quote.",
      },
      {
        question: "When should I book a spring cleanup?",
        answer:
          "As soon as the snow is gone. Cleanups usually run April to May in Thunder Bay, and the first warm weeks book up quickly.",
      },
      {
        question: "Do you take the yard waste away?",
        answer: "Yes. Leaves, branches, and debris from the cleanup are bagged or hauled away as part of the quote.",
      },
      {
        question: "Can I add mowing after the cleanup?",
        answer:
          "Yes. Many customers move straight onto a weekly or bi-weekly mowing plan after the spring cleanup, with plans from $140/month.",
      },
    ],
    isCleanup: true,
  },
  "fall-cleanup": {
    slug: "fall-cleanup",
    name: "Fall Cleanup",
    seoTitle: "Fall Cleanup Thunder Bay | Leaf Removal | Yearwise",
    seoDescription:
      "Fall cleanup and leaf removal in Thunder Bay: leaf raking, debris removal, and yard waste haul-away before the snow. Insured local crew. Free quote.",
    h1: "Fall cleanup in Thunder Bay",
    lead: "Yearwise fall cleanup clears leaves and debris before the snow arrives: leaf cleanup, raking, debris removal, and yard waste haul-away. Every cleanup is quoted per property.",
    who: "Thunder Bay homeowners who want the leaves gone and the yard ready for winter without spending their weekends raking.",
    timing:
      "Fall cleanups run from October until the first lasting snow. Leaves left under the snow can smother the lawn, so book before the first storm.",
    hero: photos.lawnFallCleanup,
    gallery: [photos.lawnFallStreet, photos.cleanupAfter, photos.lawnGolden],
    video: { id: "yearwise/web/lawn-fall-cleanup-clip", poster: photos.lawnFallCleanup },
    steps: [
      {
        title: "Send photos or book a walk-through",
        body: "Text a few photos of the yard or call us. We quote the cleanup for your property before any work starts.",
      },
      {
        title: "We clear the leaves",
        body: "Leaves come off the lawn, beds, and along fences, where they would otherwise sit under the snow all winter.",
      },
      {
        title: "We tidy for winter",
        body: "Sticks, debris, and dead plant material are cleared so the yard goes into winter clean.",
      },
      {
        title: "Yard waste hauled away",
        body: "Leaves and debris are bagged or loaded and taken away. Nothing is left at the curb.",
      },
    ],
    included: [
      "Leaf cleanup and raking",
      "Clearing leaves from beds and along fences",
      "Debris and dead plant removal",
      "Yard waste bagged or hauled away",
    ],
    excluded: ["Work that was not named in the quote", "Tree removal and large stumps"],
    faqs: [
      {
        question: "How much does a fall cleanup cost in Thunder Bay?",
        answer:
          "Every fall cleanup is quoted per property, based on yard size and leaf volume. Send a few photos or call (807) 358-2540 for a free quote.",
      },
      {
        question: "When is the best time for a fall cleanup?",
        answer:
          "After most of the leaves have dropped and before the first lasting snow, usually late October into November in Thunder Bay.",
      },
      {
        question: "Why remove leaves before winter?",
        answer:
          "A thick layer of wet leaves under the snow can smother the grass and leave dead patches in spring. Clearing them gives the lawn a better start.",
      },
      {
        question: "Can I book snow removal at the same time?",
        answer:
          "Yes. Many customers book the fall cleanup and a snow removal season package together, so the same company handles the yard all year.",
      },
    ],
    isCleanup: true,
  },
  "fence-staining": {
    slug: "fence-staining",
    name: "Fence Staining & Painting",
    seoTitle: "Fence Staining & Painting Thunder Bay | Yearwise",
    seoDescription:
      "Fence staining and painting in Thunder Bay: fences, decks, and gates cleaned and stained or painted. Insured local crew. Quoted per job. Free quote.",
    h1: "Fence staining & painting in Thunder Bay",
    lead: "Yearwise stains and paints fences, decks, and gates across Thunder Bay. Weathered grey wood is prepped and finished in the colour you choose. Materials and scope are quoted per job.",
    who: "Thunder Bay homeowners with a fence or deck that has turned grey and needs protecting before another winter.",
    timing:
      "Staining and painting need dry weather and mild temperatures, so jobs run late spring through early fall in Thunder Bay.",
    hero: photos.fenceStainDetail,
    comparison: { before: photos.fenceStainBefore, after: photos.fenceStainAfter },
    gallery: [photos.fenceStainDeck, photos.fenceStainAfter, photos.fenceStainDetail],
    steps: [
      {
        title: "Send photos and measurements",
        body: "Text photos of the fence or deck and a rough length. We quote materials and labour before any work starts.",
      },
      {
        title: "You pick the finish",
        body: "Choose a stain or paint colour. We confirm the product and the number of coats in the quote.",
      },
      {
        title: "We prep the wood",
        body: "The surface is cleaned and prepped so the stain or paint sticks and lasts.",
      },
      {
        title: "We stain or paint",
        body: "The fence, deck, or gate is finished evenly, and the area is cleaned up when we leave.",
      },
    ],
    included: [
      "Fence, deck, and gate staining or painting",
      "Surface cleaning and prep before the finish",
      "Stain or paint applied as named in the quote",
      "Cleanup of the work area",
    ],
    excluded: ["Work that was not named in the quote", "Rebuilding or replacing damaged boards"],
    faqs: [
      {
        question: "How much does fence staining cost in Thunder Bay?",
        answer:
          "Fence staining and painting are quoted per job, based on the length and height of the fence and the product used. Send photos or call (807) 358-2540 for a free quote.",
      },
      {
        question: "Do you stain decks as well as fences?",
        answer: "Yes. We stain and paint fences, decks, and gates.",
      },
      {
        question: "When is the best time to stain a fence?",
        answer:
          "Late spring through early fall, on dry days with mild temperatures. Stain needs dry wood and a few dry days to cure.",
      },
      {
        question: "Who supplies the stain or paint?",
        answer: "Materials are included and named in the quote, including the product and colour you choose.",
      },
    ],
    isCleanup: false,
  },
};

export const extraServiceSlugs = Object.keys(extraServicePages);

export function extraServicePath(slug: string) {
  return `/services/${slug}`;
}
