export function quoteHref(serviceSlug: string, planId?: string) {
  const params = new URLSearchParams({ service: serviceSlug });
  if (planId) params.set("plan", planId);
  return `/contact?${params.toString()}`;
}
