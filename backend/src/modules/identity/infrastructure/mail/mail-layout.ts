// The store's palette (frontend `globals.css`), repeated here because mail clients only read
// inline styles: no stylesheet, no variables, no web fonts in most of them.
const COLORS = {
  cream: "#fbf6ea",
  surface: "#ffffff",
  line: "#e7d6b6",
  ink: "#473826",
  inkSoft: "#7c6a50",
  teal: "#3e7370",
  tealSoft: "#e0ebe8",
  footer: "#7c6a50",
} as const;

const SANS = "'Plus Jakarta Sans', 'Segoe UI', Helvetica, Arial, sans-serif";
const SERIF = "Fraunces, Georgia, 'Times New Roman', serif";
const MONO = "'SFMono-Regular', Menlo, Consolas, 'Courier New', monospace";

export interface BrandedMail {
  /** Shown by the inbox next to the subject, before the mail is opened. */
  preview: string;
  heading: string;
  greeting: string;
  intro: string;
  /** The value the person has to copy, shown large and apart. */
  code: string;
  terms: string;
  action: { label: string; url: string };
  closing: string;
}

/**
 * The HTML of a mail with the store's look: the wordmark, a card on the cream background and
 * a button like the panel's. Built with tables and inline styles, the only layout every mail
 * client renders the same. Every value is HTML-escaped here.
 */
export function brandedMailHtml(mail: BrandedMail): string {
  const paragraph = (value: string, color: string = COLORS.ink) =>
    `<p style="margin: 0 0 16px; font-family: ${SANS}; font-size: 15px; line-height: 1.6; color: ${color};">${escapeHtml(value)}</p>`;

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(mail.heading)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: ${COLORS.cream};">
<div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">${escapeHtml(mail.preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLORS.cream}" style="background-color: ${COLORS.cream};">
<tr><td align="center" style="padding: 32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 480px;">
<tr><td style="padding: 0 4px 20px;">
<div style="font-family: ${SANS}; font-size: 11px; font-weight: 700; letter-spacing: 3px; color: ${COLORS.teal};">LIBRERÍA</div>
<div style="font-family: ${SERIF}; font-size: 24px; font-style: italic; line-height: 1.2; color: ${COLORS.ink};">Mi Sueño</div>
</td></tr>
<tr><td bgcolor="${COLORS.surface}" style="background-color: ${COLORS.surface}; border: 1px solid ${COLORS.line}; border-radius: 18px; padding: 32px 28px;">
<h1 style="margin: 0 0 20px; font-family: ${SERIF}; font-size: 26px; font-weight: 600; line-height: 1.25; color: ${COLORS.ink};">${escapeHtml(mail.heading)}</h1>
${paragraph(mail.greeting)}
${paragraph(mail.intro)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 4px 0 20px;">
<tr><td align="center" bgcolor="${COLORS.tealSoft}" style="background-color: ${COLORS.tealSoft}; border-radius: 12px; padding: 18px 12px; font-family: ${MONO}; font-size: 26px; font-weight: 700; letter-spacing: 4px; color: ${COLORS.ink};">${escapeHtml(mail.code)}</td></tr>
</table>
${paragraph(mail.terms, COLORS.inkSoft)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 8px 0 24px;">
<tr><td align="center" bgcolor="${COLORS.teal}" style="background-color: ${COLORS.teal}; border-radius: 999px;">
<a href="${escapeHtml(mail.action.url)}" style="display: block; padding: 14px 24px; font-family: ${SANS}; font-size: 15px; font-weight: 700; color: #ffffff; text-decoration: none;">${escapeHtml(mail.action.label)} &rarr;</a>
</td></tr>
</table>
<p style="margin: 0; padding-top: 20px; border-top: 1px solid ${COLORS.line}; font-family: ${SANS}; font-size: 13px; line-height: 1.6; color: ${COLORS.inkSoft};">${escapeHtml(mail.closing)}</p>
</td></tr>
<tr><td align="center" style="padding: 20px 4px 0; font-family: ${SANS}; font-size: 12px; line-height: 1.6; color: ${COLORS.footer};">
Librería Mi Sueño &middot; Panel de administración<br>
Este mail se envió automáticamente; no hace falta responderlo.
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

// Names are set by an admin and could hold markup.
function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
