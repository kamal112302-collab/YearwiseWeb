export type InquiryDetails = {
  snowTier?: string;
  snowPlan?: string;
  snowAddOns?: string[];
  lawnPropertySize?: string;
  lawnFrequency?: string;
  lawnTurfProgram?: string;
  junkItems?: string[];
  junkSize?: string;
};

export function formatInquiryDetails(details: InquiryDetails | null | undefined): string {
  if (!details || typeof details !== "object") return "";
  const parts: string[] = [];
  if (details.snowTier) parts.push(`Driveway: ${details.snowTier}`);
  if (details.snowPlan) parts.push(`Plan: ${details.snowPlan}`);
  if (details.snowAddOns?.length) parts.push(`Add-ons: ${details.snowAddOns.join(", ")}`);
  if (details.lawnPropertySize) parts.push(`Property: ${details.lawnPropertySize}`);
  if (details.lawnFrequency) parts.push(`Frequency: ${details.lawnFrequency}`);
  if (details.lawnTurfProgram) parts.push(`Turf program: ${details.lawnTurfProgram}`);
  if (details.junkItems?.length) parts.push(`Items: ${details.junkItems.join(", ")}`);
  if (details.junkSize) parts.push(`Job size: ${details.junkSize}`);
  return parts.join(" · ");
}

const text = (value: FormDataEntryValue | null) => String(value ?? "").trim().slice(0, 80);

export function buildInquiryDetails(formData: FormData, service: string): InquiryDetails | null {
  const details: InquiryDetails = {};
  const normalized = service.toLowerCase();

  if (normalized.includes("snow")) {
    const snowTier = text(formData.get("snowTier"));
    const snowPlan = text(formData.get("snowPlan"));
    const snowAddOns = formData
      .getAll("snowAddOns")
      .slice(0, 20)
      .map(text)
      .filter(Boolean);
    if (snowTier && snowTier !== "not-sure") details.snowTier = snowTier;
    if (snowPlan) details.snowPlan = snowPlan === "season" ? "Season package" : snowPlan === "one-off" ? "One-off visit" : snowPlan;
    if (snowAddOns.length) details.snowAddOns = snowAddOns;
  } else if (normalized.includes("lawn")) {
    const lawnPropertySize = text(formData.get("lawnPropertySize"));
    const lawnFrequency = text(formData.get("lawnFrequency"));
    if (lawnPropertySize && lawnPropertySize !== "not-sure") details.lawnPropertySize = lawnPropertySize;
    if (lawnFrequency && lawnFrequency !== "not-sure") details.lawnFrequency = lawnFrequency;
    const lawnTurfProgram = text(formData.get("lawnTurfProgram"));
    if (lawnTurfProgram && lawnTurfProgram !== "not-sure") details.lawnTurfProgram = lawnTurfProgram;
  } else if (normalized.includes("junk")) {
    const junkItems = formData
      .getAll("junkItems")
      .slice(0, 20)
      .map(text)
      .filter(Boolean);
    const junkSize = text(formData.get("junkSize"));
    if (junkItems.length) details.junkItems = junkItems;
    if (junkSize && junkSize !== "not-sure") details.junkSize = junkSize;
  }

  return Object.keys(details).length > 0 ? details : null;
}
