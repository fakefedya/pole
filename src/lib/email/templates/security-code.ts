import { escapeEmailHtml, renderEmailHtml, type EmailMessage } from "./email-layout";

export function createSecurityCodeEmail(input: {
  code: string;
  validityMinutes: number;
}): EmailMessage {
  const { code, validityMinutes } = input;
  const subject = "STUDIO POLE — код подтверждения входа";
  const text = [
    "Код подтверждения входа в STUDIO POLE:",
    "",
    code,
    "",
    `Код действителен ${validityMinutes} мин.`,
    "Никому не сообщайте этот код.",
    "Если вы не пытались войти, проигнорируйте это письмо.",
  ].join("\n");
  const html = renderEmailHtml({
    preheader: "Одноразовый код для входа в панель STUDIO POLE.",
    eyebrow: "Безопасность аккаунта",
    title: "Подтверждение входа",
    contentHtml: `
      <p style="margin:0 0 24px;color:#4D4945;font:16px/25px Arial,Helvetica,sans-serif;">Введите этот одноразовый код в форме входа в панель управления.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="width:100%;">
        <tr><td align="center" bgcolor="#FCF7F4" style="padding:24px 12px;background:#FCF7F4;border:1px solid #E5DEDA;border-radius:6px;">
          <span style="display:block;color:#232323;font:700 34px/42px Arial,Helvetica,sans-serif;letter-spacing:6px;white-space:nowrap;" dir="ltr">${escapeEmailHtml(code)}</span>
        </td></tr>
      </table>
      <p style="margin:20px 0 0;color:#68635F;font:14px/22px Arial,Helvetica,sans-serif;">Код действителен <strong>${validityMinutes} мин.</strong> Никому не сообщайте его, даже сотрудникам студии.</p>
      <p style="margin:20px 0 0;color:#68635F;font:14px/22px Arial,Helvetica,sans-serif;">Если вы не пытались войти, просто проигнорируйте это письмо.</p>`,
    footerNote: "Это автоматическое письмо о безопасности аккаунта.",
  });
  return { subject, text, html };
}
