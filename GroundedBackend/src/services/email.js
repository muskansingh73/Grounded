import nodemailer from 'nodemailer';
import { config } from '../config.js';
import { escapeHtml } from '../utils/text.js';

const smtp = config.smtpReady
  ? nodemailer.createTransport({
      host: config.SMTP_HOST,
      port: config.SMTP_PORT ?? 465,
      secure: (config.SMTP_PORT ?? 465) === 465,
      auth: { user: config.SMTP_USER, pass: config.SMTP_PASS },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    })
  : null;

const money = (n) => `$${Number(n).toFixed(2)}`;

function build(order) {
  const { id, customer, address, items, totals, payment, promoCode } = order;
  const trackUrl = `${config.SITE_URL}/track/${id}`;
  const where = [address.line1, address.line2, `${address.city}, ${address.state} ${address.postal}`]
    .filter(Boolean)
    .join(', ');

  const text = [
    `Hi ${customer.name},`,
    '',
    `Thank you for your order. Your order ${id} is confirmed.`,
    '',
    ...items.map((i) => `- ${i.name} x ${i.qty}   ${money(i.price * i.qty)}`),
    '',
    `Subtotal: ${money(totals.subtotal)}`,
    totals.discount > 0 ? `Discount (${promoCode}): -${money(totals.discount)}` : null,
    `Shipping: ${totals.shipping === 0 ? 'Free' : money(totals.shipping)}`,
    `Total: ${money(totals.total)}`,
    '',
    `Payment: ${payment.label}`,
    `Delivering to: ${where}`,
    '',
    `Track your order: ${trackUrl}`,
    '',
    'Grounded Coffee Co.',
  ]
    .filter((line) => line !== null)
    .join('\n');

  const rows = items
    .map(
      (i) => `<tr>
        <td style="padding:6px 0">${escapeHtml(i.name)} &times; ${i.qty}</td>
        <td style="padding:6px 0;text-align:right">${money(i.price * i.qty)}</td>
      </tr>`
    )
    .join('');

  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#34241A">
    <h1 style="font-family:Georgia,serif;font-size:26px">Order confirmed</h1>
    <p>Hi ${escapeHtml(customer.name)}, thank you for your order <strong>${escapeHtml(id)}</strong>.</p>
    <table style="width:100%;border-collapse:collapse;border-top:1px solid #ddd;border-bottom:1px solid #ddd;margin:16px 0">${rows}</table>
    <p style="margin:4px 0">Subtotal: ${money(totals.subtotal)}</p>
    ${totals.discount > 0 ? `<p style="margin:4px 0">Discount (${escapeHtml(promoCode)}): -${money(totals.discount)}</p>` : ''}
    <p style="margin:4px 0">Shipping: ${totals.shipping === 0 ? 'Free' : money(totals.shipping)}</p>
    <p style="margin:8px 0;font-size:18px"><strong>Total: ${money(totals.total)}</strong></p>
    <p style="margin:16px 0 4px"><strong>Payment:</strong> ${escapeHtml(payment.label)}</p>
    <p style="margin:4px 0"><strong>Delivering to:</strong> ${escapeHtml(where)}</p>
    <p style="margin:24px 0"><a href="${escapeHtml(trackUrl)}" style="background:#6E7A45;color:#F6F1E3;padding:12px 22px;border-radius:999px;text-decoration:none">Track your order</a></p>
    <p style="color:#8A5A38;font-size:13px">Grounded Coffee Co.</p>
  </div>`;

  return { subject: `Your Grounded order ${id} is confirmed`, text, html };
}

// "Grounded Coffee <orders@example.com>"  ->  { name, email }
function parseSender(value) {
  const match = /^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/.exec(value);
  return match ? { name: match[1].trim(), email: match[2].trim() } : { name: '', email: value.trim() };
}

// Brevo sends over the web (port 443), so it works on hosts like Render
// that block the usual email ports.
async function sendWithBrevo(order, mail) {
  const sender = parseSender(config.MAIL_FROM);
  const res = await fetch(config.BREVO_API_URL, {
    method: 'POST',
    headers: {
      'api-key': config.BREVO_API_KEY,
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: sender.name || 'Grounded Coffee', email: sender.email },
      to: [{ email: order.customer.email, name: order.customer.name }],
      subject: mail.subject,
      htmlContent: mail.html,
      textContent: mail.text,
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Brevo answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

// Returns 'sent', 'logged' (test mode: printed in this terminal) or 'failed'.
// It never throws: a mail problem must not stop an order from being saved.
export async function sendOrderConfirmation(order) {
  const mail = build(order);

  try {
    if (config.emailMode === 'brevo') {
      await sendWithBrevo(order, mail);
      return 'sent';
    }

    if (smtp) {
      await smtp.sendMail({ from: config.MAIL_FROM, to: order.customer.email, ...mail });
      return 'sent';
    }
  } catch (err) {
    console.error('Could not send the confirmation email:', err.message);
    return 'failed';
  }

  // No email service set up.
  if (config.isProd) {
    console.warn('Email is not set up (BREVO_API_KEY or SMTP_* in the environment), so no confirmation was sent.');
    return 'failed';
  }
  console.log('\n--- Confirmation email (no email service set, printing instead) ---');
  console.log(`To: ${order.customer.email}\nSubject: ${mail.subject}\n\n${mail.text}\n`);
  return 'logged';
}