import { Resend } from "resend";

export var resend: Resend | null = null;
export function getResend() {
  if (!resend) {
    const key = process.env.RESEND_API_KEY;
    if (!key) return null;
    resend = new Resend(key);
  }
  return resend;
}
function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
export async function sendInquiryNotificationEmail({
  to,
  name,
  email,
  phone,
  service,
  neighbourhood,
  message,
  detailsLine,
}: {
  to: string;
  name: string;
  email: string;
  phone?: string | null;
  service?: string | null;
  neighbourhood?: string | null;
  message: string;
  detailsLine?: string | null;
}) {
  const client = getResend();
  if (!client) {
    console.log("[email] Resend not configured, inquiry logged:", {
      name,
      email,
      detailsLine,
    });
    return;
  }
  await client.emails.send({
    from: process.env.CONTACT_FROM_EMAIL ?? "Yearwise Services <info@yearwiseservices.com>",
    to,
    replyTo: email,
    subject: `New quote request from ${name}${service ? ` (${service})` : ""}`,
    html: `
      <h2>New quote request</h2>
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p><strong>Phone:</strong> ${phone ? escapeHtml(phone) : "Not provided"}</p>
      <p><strong>Service:</strong> ${service ? escapeHtml(service) : "Not provided"}</p>
      <p><strong>Neighbourhood:</strong> ${neighbourhood ? escapeHtml(neighbourhood) : "Not provided"}</p>
      ${detailsLine ? `<p><strong>What they need:</strong> ${escapeHtml(detailsLine)}</p>` : ""}
      <p><strong>Message:</strong></p>
      <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
    `,
  });
}
