/**
 * Minimal, dependency-free HTML email primitives.
 * Email clients do not reliably support CSS variables, web fonts, or external stylesheets.
 * Only interpolate user-provided values after passing them through escapeEmailHtml().
 */

export type EmailMessage = {
  subject: string;
  text: string;
  html: string;
};

const colors = {
  charcoal: "#232323",
  terracotta: "#B1562A",
  milk: "#FCF7F4",
  canvas: "#EEEAE6",
  paper: "#FFFFFF",
  muted: "#68635F",
  border: "#E5DEDA",
};

export function escapeEmailHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      default: return "&#39;";
    }
  });
}

export function multilineEmailHtml(value: string): string {
  return escapeEmailHtml(value).replace(/\r\n?|\n/g, "<br>");
}

export function emailDetailRow(label: string, value: string): string {
  return `<tr>
    <td style="padding:9px 16px 9px 0;vertical-align:top;color:${colors.muted};font:13px/20px Arial,Helvetica,sans-serif;width:125px;">${escapeEmailHtml(label)}</td>
    <td style="padding:9px 0;vertical-align:top;color:${colors.charcoal};font:15px/22px Arial,Helvetica,sans-serif;font-weight:600;overflow-wrap:anywhere;word-break:break-word;">${escapeEmailHtml(value)}</td>
  </tr>`;
}

export function emailActionButton(label: string, url: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 0;"><tr>
    <td bgcolor="${colors.terracotta}" style="background:${colors.terracotta};border-radius:6px;">
      <a href="${escapeEmailHtml(url)}" target="_blank" style="display:inline-block;padding:14px 22px;color:#FFFFFF;font:700 14px/20px Arial,Helvetica,sans-serif;text-decoration:none;border-radius:6px;">${escapeEmailHtml(label)}</a>
    </td>
  </tr></table>`;
}

export function renderEmailHtml(input: {
  preheader: string;
  eyebrow: string;
  title: string;
  contentHtml: string;
  footerNote: string;
}): string {
  // contentHtml is markup generated exclusively by trusted template builders.
  return `<!doctype html>
<html lang="ru">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeEmailHtml(input.title)}</title></head>
<body style="margin:0;padding:0;background:${colors.canvas};">
  <div style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;max-height:0;max-width:0;overflow:hidden;mso-hide:all;">${escapeEmailHtml(input.preheader)}</div>
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="${colors.canvas}" style="width:100%;background:${colors.canvas};">
    <tr><td align="center" style="padding:32px 12px 40px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="width:100%;max-width:600px;border-collapse:separate;">
        <tr><td bgcolor="${colors.charcoal}" style="padding:26px 32px;background:${colors.charcoal};">
          <span style="color:${colors.milk};font:700 24px/29px Arial,Helvetica,sans-serif;letter-spacing:1.8px;">STUDIO <span style="color:#E3A378;">POLE</span></span>
        </td></tr>
        <tr><td bgcolor="${colors.paper}" style="padding:36px 32px 38px;background:${colors.paper};color:${colors.charcoal};">
          <p style="margin:0 0 12px;color:${colors.terracotta};font:700 11px/16px Arial,Helvetica,sans-serif;letter-spacing:2px;text-transform:uppercase;">${escapeEmailHtml(input.eyebrow)}</p>
          <h1 style="margin:0 0 22px;color:${colors.charcoal};font:700 28px/35px Arial,Helvetica,sans-serif;">${escapeEmailHtml(input.title)}</h1>
          ${input.contentHtml}
        </td></tr>
        <tr><td bgcolor="${colors.milk}" style="padding:24px 32px;background:${colors.milk};border-top:1px solid ${colors.border};">
          <p style="margin:0 0 8px;color:${colors.muted};font:13px/20px Arial,Helvetica,sans-serif;">${escapeEmailHtml(input.footerNote)}</p>
          <p style="margin:0;color:${colors.muted};font:12px/18px Arial,Helvetica,sans-serif;">STUDIO POLE · <a href="https://studiopole.ru/" style="color:${colors.terracotta};text-decoration:underline;">studiopole.ru</a></p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}
