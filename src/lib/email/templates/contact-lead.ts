import {
  emailActionButton,
  emailDetailRow,
  escapeEmailHtml,
  multilineEmailHtml,
  renderEmailHtml,
  type EmailMessage,
} from "./email-layout";

export type EmailLead = {
  id: string;
  shortCode: string;
  name: string;
  categoryName: string;
  contactMethodLabel: string;
  email: string;
  phone: string;
  message: string;
};

export function createStudioContactEmail(input: {
  lead: EmailLead;
  dashboardBaseUrl: string;
}): EmailMessage {
  const { lead } = input;
  const dashboardUrl = new URL(
    `/dashboard/leads/${encodeURIComponent(lead.id)}`,
    input.dashboardBaseUrl,
  ).href;
  const subject = `STUDIO POLE — новая заявка #${lead.shortCode}`;
  const text = [
    `Новая заявка STUDIO POLE: #${lead.shortCode}`,
    `Имя: ${lead.name}`,
    `Услуга: ${lead.categoryName}`,
    `Связаться через: ${lead.contactMethodLabel}`,
    `Email: ${lead.email}`,
    `Телефон: ${lead.phone}`,
    "", "Сообщение:", lead.message,
    "", `Заявка в панели: ${dashboardUrl}`,
  ].join("\n");
  const html = renderEmailHtml({
    preheader: `Новая заявка #${lead.shortCode} — ${lead.categoryName}`,
    eyebrow: "Уведомление для студии",
    title: "Новая заявка",
    contentHtml: `
      <p style="margin:0 0 24px;color:#4D4945;font:16px/25px Arial,Helvetica,sans-serif;">Посетитель отправил обращение через форму сайта.</p>
      <p style="margin:0 0 20px;color:#B1562A;font:700 18px/24px Arial,Helvetica,sans-serif;">Заявка № ${escapeEmailHtml(lead.shortCode)}</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="width:100%;border-top:1px solid #E5DEDA;border-bottom:1px solid #E5DEDA;">
        ${emailDetailRow("Имя", lead.name)}
        ${emailDetailRow("Направление", lead.categoryName)}
        ${emailDetailRow("Способ связи", lead.contactMethodLabel)}
        ${emailDetailRow("Email", lead.email)}
        ${emailDetailRow("Телефон", lead.phone)}
      </table>
      <h2 style="margin:26px 0 12px;color:#232323;font:700 16px/22px Arial,Helvetica,sans-serif;">Сообщение клиента</h2>
      <div style="padding:18px;background:#FCF7F4;border-left:3px solid #B1562A;color:#36312F;font:15px/24px Arial,Helvetica,sans-serif;overflow-wrap:anywhere;word-break:break-word;">${multilineEmailHtml(lead.message)}</div>
      ${emailActionButton("Открыть заявку", dashboardUrl)}
      <p style="margin:16px 0 0;color:#68635F;font:12px/18px Arial,Helvetica,sans-serif;">Если кнопка не работает: <a href="${escapeEmailHtml(dashboardUrl)}" style="color:#B1562A;overflow-wrap:anywhere;word-break:break-all;">${escapeEmailHtml(dashboardUrl)}</a></p>`,
    footerNote: "Уведомление сформировано по новой заявке с сайта.",
  });
  return { subject, text, html };
}

export function createClientContactEmail(lead: EmailLead): EmailMessage {
  const subject = `STUDIO POLE — заявка #${lead.shortCode} получена`;
  const text = [
    `Здравствуйте, ${lead.name}!`, "",
    "Спасибо за обращение в STUDIO POLE. Мы получили вашу заявку.",
    "Мы ознакомимся с сообщением и свяжемся с вами выбранным способом.",
    "", `Номер заявки: ${lead.shortCode}`,
    `Направление: ${lead.categoryName}`,
    "", "С уважением, STUDIO POLE",
  ].join("\n");
  const html = renderEmailHtml({
    preheader: `Мы получили ваше обращение. Номер заявки — ${lead.shortCode}.`,
    eyebrow: "Ваше обращение",
    title: "Спасибо, что написали нам!",
    contentHtml: `
      <p style="margin:0 0 16px;color:#4D4945;font:16px/25px Arial,Helvetica,sans-serif;">Здравствуйте, ${escapeEmailHtml(lead.name)}!</p>
      <p style="margin:0 0 22px;color:#4D4945;font:16px/25px Arial,Helvetica,sans-serif;">Мы получили вашу заявку и ознакомимся с сообщением. Затем свяжемся с вами выбранным способом.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#FCF7F4" style="width:100%;background:#FCF7F4;border:1px solid #E5DEDA;">
        <tr><td style="padding:20px 20px 12px;color:#68635F;font:12px/18px Arial,Helvetica,sans-serif;letter-spacing:1px;">НОМЕР ЗАЯВКИ</td></tr>
        <tr><td style="padding:0 20px 14px;color:#B1562A;font:700 27px/33px Arial,Helvetica,sans-serif;letter-spacing:2px;">${escapeEmailHtml(lead.shortCode)}</td></tr>
        <tr><td style="padding:0 20px 20px;color:#4D4945;font:14px/22px Arial,Helvetica,sans-serif;">Направление: <strong>${escapeEmailHtml(lead.categoryName)}</strong></td></tr>
      </table>
      <p style="margin:24px 0 0;color:#68635F;font:14px/22px Arial,Helvetica,sans-serif;">С уважением,<br><strong style="color:#232323;">Команда STUDIO POLE</strong></p>`,
    footerNote: "Письмо подтверждает получение обращения, а не оплату или оформление заказа.",
  });
  return { subject, text, html };
}
