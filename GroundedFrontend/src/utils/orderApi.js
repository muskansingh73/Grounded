// Asks the server to email the order confirmation.
// Returns 'sent', 'logged' (server is in test mode) or 'failed'.
export async function sendConfirmationEmail(order) {
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        id: order.id,
        customer: order.customer,
        address: order.address,
        items: order.items.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
        promoCode: order.promoCode,
        paymentLabel: order.payment.label,
      }),
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && data.ok ? data.email : 'failed';
  } catch {
    return 'failed';
  }
}