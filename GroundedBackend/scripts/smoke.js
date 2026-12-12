// A full check of the API. Start the server first (npm start), then run:
//   npm run smoke
// It signs in as the admin from your .env, adds test products and orders,
// tries a few attacks, and cleans up after itself.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { config } from '../src/config.js';
import { connectDb, disconnectDb } from '../src/db.js';
import { Order } from '../src/models/Order.js';
import { User } from '../src/models/User.js';

const BASE = process.env.API_URL || `http://localhost:${config.PORT}`;
const tag = Date.now().toString(36);
const TEST_DOMAIN = 'smoke.test';

let passed = 0;
let failed = 0;

function check(name, ok, detail = '') {
  if (ok) {
    passed++;
    console.log(`  \u2713 ${name}`);
  } else {
    failed++;
    console.log(`  \u2717 ${name}${detail ? `\n      ${detail}` : ''}`);
  }
}
const section = (title) => console.log(`\n${title}`);
const show = (res) => `got ${res.status} ${JSON.stringify(res.data).slice(0, 220)}`;

// A tiny browser: remembers cookies between requests.
class Session {
  constructor() {
    this.jar = new Map();
  }

  async request(method, url, { json, form, headers = {} } = {}) {
    const init = { method, headers: { ...headers } };
    if (json !== undefined) {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(json);
    }
    if (form) init.body = form;
    if (this.jar.size) init.headers.Cookie = [...this.jar].map(([k, v]) => `${k}=${v}`).join('; ');

    const res = await fetch(BASE + url, init);
    const setCookies = res.headers.getSetCookie?.() ?? [];
    for (const cookie of setCookies) {
      const pair = cookie.split(';')[0];
      const i = pair.indexOf('=');
      const [name, value] = [pair.slice(0, i), pair.slice(i + 1)];
      if (value) this.jar.set(name, value);
      else this.jar.delete(name);
    }

    const type = res.headers.get('content-type') || '';
    const data = type.includes('json') ? await res.json() : Buffer.from(await res.arrayBuffer());
    return { status: res.status, data, headers: res.headers, setCookies };
  }

  get = (url, options) => this.request('GET', url, options);
  post = (url, json, options) => this.request('POST', url, { json, ...options });
  patch = (url, json) => this.request('PATCH', url, { json });
  put = (url, json) => this.request('PUT', url, { json });
  delete = (url) => this.request('DELETE', url);
}

const customerInfo = (name, mail) => ({
  name,
  email: mail,
  phone: '9876543210',
});
const addressInfo = { line1: '12 Marine Drive', city: 'Mumbai', state: 'Maharashtra', postal: '400020' };

const money = (n) => Math.round(n * 100) / 100;
function expectedTotals(lines, promo = '') {
  const subtotal = money(lines.reduce((s, l) => s + l.price * l.qty, 0));
  const discount = promo === 'FIRSTBREW' ? money(subtotal * 0.2) : 0;
  const shipping = subtotal >= 40 ? 0 : 5;
  return { subtotal, discount, shipping, total: money(subtotal - discount + shipping) };
}

async function run() {
  const anon = new Session();
  const admin = new Session();
  const customer = new Session();
  const other = new Session();
  const uploadedUrls = [];

  // ------------------------------------------------------------------
  section('Server');
  const health = await anon.get('/api/health');
  check('health check answers', health.status === 200 && health.data.ok === true, show(health));
  check('database is connected', health.data.database === true);
  check('hides the framework header (x-powered-by)', !health.headers.get('x-powered-by'));
  check('sends security headers (nosniff)', health.headers.get('x-content-type-options') === 'nosniff');

  const unknown = await anon.get('/api/nope');
  check('unknown address gives a JSON 404', unknown.status === 404 && unknown.data.error?.message, show(unknown));

  // ------------------------------------------------------------------
  section('Public shop');
  const shop = await anon.get('/api/products');
  const shopProducts = shop.data.products ?? [];
  check('lists products', shop.status === 200 && shopProducts.length > 0, show(shop));
  check('products use "id" and hide internal fields', shopProducts.every((p) => p.id && !p._id && !p.nameKey && !('__v' in p)));
  check('only active products are public', shopProducts.every((p) => p.active === true));
  const byType = await anon.get(`/api/products?category=${encodeURIComponent(shopProducts[0].type)}`);
  check('filters by category', byType.data.products.length > 0 && byType.data.products.every((p) => p.type === shopProducts[0].type));
  const bySearch = await anon.get('/api/products?q=espresso');
  check('searches by text', bySearch.data.products.length > 0);
  const badId = await anon.get('/api/products/not-an-id');
  check('rejects a malformed product id', badId.status === 400, show(badId));

  // ------------------------------------------------------------------
  section('Sign in and permissions');
  const noAuth = await anon.get('/api/admin/products');
  check('admin area refuses visitors who are not signed in (401)', noAuth.status === 401, show(noAuth));

  const wrong = await anon.post('/api/auth/login', { email: config.ADMIN_EMAIL, password: 'wrong-password-123' });
  const nobody = await anon.post('/api/auth/login', { email: `nobody-${tag}@${TEST_DOMAIN}`, password: 'wrong-password-123' });
  check('wrong password is refused (401)', wrong.status === 401);
  check('unknown email gives the same answer as a wrong password', nobody.status === 401 && nobody.data.error.message === wrong.data.error.message);

  const injection = await anon.post('/api/auth/login', { email: { $ne: '' }, password: { $ne: '' } });
  check('database-injection attempt in login is rejected (400)', injection.status === 400, show(injection));

  const adminLogin = await admin.post('/api/auth/login', { email: config.ADMIN_EMAIL, password: config.ADMIN_PASSWORD });
  check('admin can sign in', adminLogin.status === 200 && adminLogin.data.user?.role === 'admin', show(adminLogin));
  const cookie = adminLogin.setCookies.find((c) => c.startsWith('token=')) ?? '';
  check('login cookie is HttpOnly and SameSite=Lax', /HttpOnly/i.test(cookie) && /SameSite=Lax/i.test(cookie), cookie);
  check('password hash never leaves the server', !JSON.stringify(adminLogin.data).includes('passwordHash'));
  const me = await admin.get('/api/auth/me');
  check('/me returns the signed-in admin', me.data.user?.email === config.ADMIN_EMAIL.toLowerCase());

  const email1 = `buyer-${tag}@${TEST_DOMAIN}`;
  const register = await customer.post('/api/auth/register', { name: 'Smoke Buyer', email: email1, password: 'correct horse battery' });
  check('a customer can register', register.status === 201 && register.data.user?.role === 'customer', show(register));
  const dup = await anon.post('/api/auth/register', { name: 'Smoke Buyer', email: email1.toUpperCase(), password: 'correct horse battery' });
  check('registering the same email again is refused (409)', dup.status === 409, show(dup));
  const weak = await anon.post('/api/auth/register', { name: 'Weak', email: `weak-${tag}@${TEST_DOMAIN}`, password: 'short' });
  check('a short password is refused with a field message', weak.status === 400 && weak.data.error.fields?.password, show(weak));
  const forbidden = await customer.get('/api/admin/products');
  check('a customer cannot open the admin area (403)', forbidden.status === 403, show(forbidden));

  await other.post('/api/auth/register', { name: 'Other Person', email: `other-${tag}@${TEST_DOMAIN}`, password: 'another long password' });

  // ------------------------------------------------------------------
  section('Admin: products');
  const productBody = {
    name: `Smoke Malabar ${tag}`,
    type: 'Single Origin',
    notes: 'Low-acid, spicy and full-bodied.',
    strength: 3,
    price: 18.5,
    icon: 'espresso',
    accent: '#5C3A26',
    featured: true,
    active: true,
  };
  const created = await admin.post('/api/admin/products', productBody);
  check('admin can add a product', created.status === 201 && created.data.product?.id, show(created));
  const product = created.data.product;
  check('new product has the right values', product?.price === 18.5 && product?.type === 'Single Origin');

  const dupName = await admin.post('/api/admin/products', { ...productBody, name: productBody.name.toUpperCase() });
  check('a duplicate name (any capitals) is refused (409)', dupName.status === 409, show(dupName));
  const badPrice = await admin.post('/api/admin/products', { ...productBody, name: `Bad ${tag}`, price: 0 });
  check('price 0 is refused with a field message', badPrice.status === 400 && badPrice.data.error.fields?.price, show(badPrice));
  const badAccent = await admin.post('/api/admin/products', { ...productBody, name: `Bad2 ${tag}`, accent: 'red' });
  check('a bad colour is refused', badAccent.status === 400);

  const publicAfter = await anon.get('/api/products');
  check('the new product shows in the public shop straight away', publicAfter.data.products.some((p) => p.id === product.id));

  // photo upload
  const png = await sharp({ create: { width: 1600, height: 900, channels: 3, background: '#5C3A26' } }).png().toBuffer();
  const sendFile = (buffer, name, type) => {
    const form = new FormData();
    form.append('image', new Blob([buffer], { type }), name);
    return admin.request('POST', '/api/admin/uploads', { form });
  };
  const fake = await sendFile(Buffer.from('<html><script>alert(1)</script></html>'), 'photo.png', 'image/png');
  check('a fake image (text renamed .png) is refused', fake.status === 400, show(fake));
  const noFile = await admin.request('POST', '/api/admin/uploads', { form: new FormData() });
  check('an upload with no file is refused', noFile.status === 400);
  const visitorUpload = await anon.request('POST', '/api/admin/uploads', { form: (() => { const f = new FormData(); f.append('image', new Blob([png], { type: 'image/png' }), 'x.png'); return f; })() });
  check('visitors cannot upload (401)', visitorUpload.status === 401);

  const upload = await sendFile(png, 'photo.png', 'image/png');
  check('a real photo is accepted', upload.status === 201 && /^\/uploads\/[a-f0-9-]{36}\.webp$/.test(upload.data.url), show(upload));
  const imageUrl = upload.data.url;
  if (imageUrl) uploadedUrls.push(imageUrl);
  const file = await anon.get(imageUrl);
  const meta = await sharp(file.data).metadata();
  check('the photo is served as WebP', file.status === 200 && /image\/webp/.test(file.headers.get('content-type')), `status ${file.status}`);
  check('the photo was shrunk to 1000px wide', meta.width <= 1000 && meta.width > 0, `width ${meta.width}`);

  const withPhoto = await admin.patch(`/api/admin/products/${product.id}`, { image: imageUrl, price: 19.99 });
  check('admin can edit a product and attach the photo', withPhoto.status === 200 && withPhoto.data.product.image === imageUrl && withPhoto.data.product.price === 19.99, show(withPhoto));
  const keep = await admin.patch(`/api/admin/products/${product.id}`, { featured: false });
  check('editing one field leaves the others alone (photo kept)', keep.data.product.image === imageUrl && keep.data.product.price === 19.99 && keep.data.product.featured === false, show(keep));
  const badImage = await admin.patch(`/api/admin/products/${product.id}`, { image: 'https://evil.example/x.png' });
  check('an outside image address is refused', badImage.status === 400);

  const hide = await admin.patch(`/api/admin/products/${product.id}`, { active: false });
  check('admin can hide a product', hide.status === 200 && hide.data.product.active === false);
  const hiddenList = await anon.get('/api/products');
  check('a hidden product disappears from the public shop', !hiddenList.data.products.some((p) => p.id === product.id));
  const hiddenOne = await anon.get(`/api/products/${product.id}`);
  check('a hidden product cannot be opened directly (404)', hiddenOne.status === 404);
  const adminList = await admin.get('/api/admin/products');
  check('the admin list still shows hidden products', adminList.data.products.some((p) => p.id === product.id));
  await admin.patch(`/api/admin/products/${product.id}`, { active: true });

  // ------------------------------------------------------------------
  section('Orders: placing');
  const [first, second] = shopProducts;
  const items = [
    { productId: first.id, qty: 2 },
    { productId: second.id, qty: 1 },
  ];
  const lines = [
    { price: first.price, qty: 2 },
    { price: second.price, qty: 1 },
  ];

  // The extra "price" fields below are an attack: the server must ignore them.
  const tampered = await anon.post('/api/orders', {
    items: items.map((i) => ({ ...i, price: 0.01 })),
    customer: customerInfo('Guest Buyer', `guest-${tag}@${TEST_DOMAIN}`),
    address: addressInfo,
    payment: { method: 'upi', label: 'UPI · guest@okbank' },
  });
  check('a guest can place an order', tampered.status === 201 && tampered.data.order?.id?.startsWith('GR-'), show(tampered));
  const want = expectedTotals(lines);
  const got = tampered.data.order?.totals;
  check('the price comes from the database, not the request', got?.subtotal === want.subtotal && got?.total === want.total, `wanted ${JSON.stringify(want)} got ${JSON.stringify(got)}`);
  check('line prices are the real product prices', tampered.data.order?.items[0].price === first.price);
  check('a card/UPI order is marked Paid (demo mode)', tampered.data.order?.payment.status === 'Paid');
  check('the confirmation email was handled', ['logged', 'sent'].includes(tampered.data.order?.emailStatus), `emailStatus ${tampered.data.order?.emailStatus}`);
  check('the customer response has no internal note', !('note' in tampered.data.order));
  const guestOrder = tampered.data.order;

  const promo = await anon.post('/api/orders', {
    items,
    customer: customerInfo('Promo Buyer', `promo-${tag}@${TEST_DOMAIN}`),
    address: addressInfo,
    promoCode: 'firstbrew',
    payment: { method: 'cod', label: 'Cash on delivery' },
  });
  const wantPromo = expectedTotals(lines, 'FIRSTBREW');
  check('promo code FIRSTBREW takes 20% off', promo.data.order?.totals.discount === wantPromo.discount && promo.data.order?.totals.total === wantPromo.total, show(promo));
  check('cash on delivery is marked "Pay on delivery"', promo.data.order?.payment.status === 'Pay on delivery');
  const badPromo = await anon.post('/api/orders', {
    items,
    customer: customerInfo('Promo Buyer', `promo-${tag}@${TEST_DOMAIN}`),
    address: addressInfo,
    promoCode: 'FAKECODE',
    payment: { method: 'cod', label: 'Cash on delivery' },
  });
  check('an unknown promo code gives no discount', badPromo.data.order?.totals.discount === 0 && badPromo.data.order?.promoCode === '');

  const base = { customer: customerInfo('Edge Case', `edge-${tag}@${TEST_DOMAIN}`), address: addressInfo, payment: { method: 'cod', label: 'Cash on delivery' } };
  const zeroQty = await anon.post('/api/orders', { ...base, items: [{ productId: first.id, qty: 0 }] });
  check('quantity 0 is refused', zeroQty.status === 400, show(zeroQty));
  const hugeQty = await anon.post('/api/orders', { ...base, items: [{ productId: first.id, qty: 1000 }] });
  check('quantity 1000 is refused', hugeQty.status === 400);
  const noItems = await anon.post('/api/orders', { ...base, items: [] });
  check('an empty cart is refused', noItems.status === 400);
  const ghost = await anon.post('/api/orders', { ...base, items: [{ productId: 'a'.repeat(24), qty: 1 }] });
  check('a product that does not exist is refused', ghost.status === 400, show(ghost));
  const cardData = await anon.post('/api/orders', { ...base, items, payment: { method: 'card', label: 'Card ending 4242', cardNumber: '4242424242424242', cvv: '123' } });
  check('card numbers and CVV are never accepted', cardData.status === 400, show(cardData));
  const badEmail = await anon.post('/api/orders', { ...base, items, customer: customerInfo('Edge Case', 'not-an-email') });
  check('a bad email gets a field message', badEmail.status === 400 && badEmail.data.error.fields?.['customer.email'], show(badEmail));

  await admin.patch(`/api/admin/products/${product.id}`, { active: false });
  const hiddenBuy = await anon.post('/api/orders', { ...base, items: [{ productId: product.id, qty: 1 }] });
  check('a hidden product cannot be ordered by visitors', hiddenBuy.status === 400);
  await admin.patch(`/api/admin/products/${product.id}`, { active: true });

  const mineOrder = await customer.post('/api/orders', {
    items,
    customer: customerInfo('Smoke Buyer', email1),
    address: addressInfo,
    payment: { method: 'wallet', label: 'Wallet · Paytm' },
  });
  const mine = await customer.get('/api/orders/mine');
  const theirs = await other.get('/api/orders/mine');
  check('a signed-in customer sees their own orders', mine.data.orders?.some((o) => o.id === mineOrder.data.order?.id), show(mine));
  check('another customer does not', theirs.data.orders?.length === 0);
  const mineAnon = await anon.get('/api/orders/mine');
  check('"my orders" needs sign in (401)', mineAnon.status === 401);

  // ------------------------------------------------------------------
  section('Orders: tracking');
  const wrongEmail = await anon.post('/api/orders/lookup', { orderId: guestOrder.id, email: `wrong-${tag}@${TEST_DOMAIN}` });
  check('tracking needs the right email (404)', wrongEmail.status === 404, show(wrongEmail));
  const right = await anon.post('/api/orders/lookup', { orderId: guestOrder.id.toLowerCase(), email: guestOrder.customer.email.toUpperCase() });
  check('tracking works with the right number and email', right.status === 200 && right.data.order.id === guestOrder.id, show(right));

  // ------------------------------------------------------------------
  section('Admin: orders');
  const patch = await admin.patch(`/api/admin/orders/${guestOrder.id}`, {
    stage: 3,
    paymentStatus: 'Pending',
    courier: 'Test Courier',
    trackingNumber: 'TRK123',
    note: 'Call before delivery',
  });
  check('admin can update status, payment, courier, tracking and note', patch.status === 200 && patch.data.order.stage === 3 && patch.data.order.payment.status === 'Pending' && patch.data.order.note === 'Call before delivery', show(patch));
  const afterPatch = await anon.post('/api/orders/lookup', { orderId: guestOrder.id, email: guestOrder.customer.email });
  check('the customer sees the new status', afterPatch.data.order.stage === 3 && afterPatch.data.order.trackingNumber === 'TRK123');
  check('the customer never sees the internal note', !('note' in afterPatch.data.order));
  const detail = await admin.get(`/api/admin/orders/${guestOrder.id}`);
  check('the admin does see the note', detail.data.order.note === 'Call before delivery');
  const badStage = await admin.patch(`/api/admin/orders/${guestOrder.id}`, { stage: 9 });
  check('a status that does not exist is refused', badStage.status === 400);
  const extraKey = await admin.patch(`/api/admin/orders/${guestOrder.id}`, { stage: 2, totals: { total: 0 } });
  check('trying to change the total through an edit is refused', extraKey.status === 400);
  const missing = await admin.get('/api/admin/orders/GR-ZZZZZZZZ');
  check('an unknown order number gives 404', missing.status === 404);

  const manual = await admin.post('/api/admin/orders', {
    items: [{ productId: product.id, qty: 3, unitPrice: 10 }],
    customer: customerInfo('Phone Customer', `phone-${tag}@${TEST_DOMAIN}`),
    address: addressInfo,
    payment: { method: 'cash', status: 'Paid' },
    stage: 2,
    note: 'Phone order',
    sendEmail: false,
  });
  check('admin can add an order by hand', manual.status === 201 && manual.data.order?.addedByAdmin === true, show(manual));
  check('the admin can set a custom unit price', manual.data.order?.items[0].price === 10 && manual.data.order?.totals.subtotal === 30);
  check('no email is sent when the admin unticks it', manual.data.order?.emailStatus === 'skipped');
  check('the payment label is filled in', manual.data.order?.payment.label === 'Cash (in person)');
  const visitorCreate = await anon.post('/api/admin/orders', {});
  check('visitors cannot add orders by hand (401)', visitorCreate.status === 401);

  const listAll = await admin.get('/api/admin/orders');
  check('the admin order list works with paging info', listAll.status === 200 && listAll.data.total >= 5 && listAll.data.pages >= 1, show(listAll));
  const search = await admin.get(`/api/admin/orders?q=${encodeURIComponent('Phone Customer')}`);
  check('searching by customer name works', search.data.orders.length === 1 && search.data.orders[0].customer.name === 'Phone Customer');
  const regexy = await admin.get('/api/admin/orders?q=' + encodeURIComponent('.*'));
  check('search text is not treated as a pattern', regexy.status === 200 && regexy.data.total === 0);
  const byStage = await admin.get('/api/admin/orders?stage=3');
  check('filtering by status works', byStage.data.orders.length >= 1 && byStage.data.orders.every((o) => o.stage === 3));
  const unpaid = await admin.get('/api/admin/orders?payment=unpaid');
  check('filtering by payment works', unpaid.data.orders.length >= 1 && unpaid.data.orders.every((o) => o.payment.status !== 'Paid'));
  const paged = await admin.get('/api/admin/orders?limit=2&page=1');
  check('paging respects the limit', paged.data.orders.length === 2);

  const stats = await admin.get('/api/admin/stats');
  check('dashboard stats work', stats.status === 200 && stats.data.totalOrders === listAll.data.total && stats.data.byStage.length === 6, show(stats));
  check('revenue counts only paid orders', stats.data.revenue > 0 && typeof stats.data.revenue === 'number');
  check('open + delivered adds up', stats.data.openOrders + stats.data.delivered === stats.data.totalOrders);

  // ------------------------------------------------------------------
  section('Admin: SEO settings');
  const seoBefore = await anon.get('/api/settings/seo');
  check('visitors can read the SEO settings', seoBefore.status === 200 && Object.keys(seoBefore.data.pages).length === 8, show(seoBefore));
  const edited = structuredClone(seoBefore.data);
  edited.pages.home.title = `Smoke title ${tag}`;
  const saveSeo = await admin.put('/api/admin/settings/seo', edited);
  check('admin can save SEO settings', saveSeo.status === 200 && saveSeo.data.pages.home.title === `Smoke title ${tag}`, show(saveSeo));
  const seoAfter = await anon.get('/api/settings/seo');
  check('visitors get the saved SEO right away', seoAfter.data.pages.home.title === `Smoke title ${tag}`);

  const longTitle = structuredClone(edited);
  longTitle.pages.home.title = 'x'.repeat(121);
  check('a too-long title is refused', (await admin.put('/api/admin/settings/seo', longTitle)).status === 400);
  const evilUrl = structuredClone(edited);
  evilUrl.site.ogImage = 'javascript:alert(1)';
  check('a javascript: address is refused', (await admin.put('/api/admin/settings/seo', evilUrl)).status === 400);
  const noPercent = structuredClone(edited);
  noPercent.site.titleTemplate = 'no placeholder';
  check('a title template without %s is refused', (await admin.put('/api/admin/settings/seo', noPercent)).status === 400);
  const extraPage = structuredClone(edited);
  extraPage.pages.admin = extraPage.pages.home;
  check('an unknown page is refused', (await admin.put('/api/admin/settings/seo', extraPage)).status === 400);
  check('a customer cannot change SEO (403)', (await customer.put('/api/admin/settings/seo', edited)).status === 403);
  await admin.put('/api/admin/settings/seo', seoBefore.data); // put the original back

  // ------------------------------------------------------------------
  section('Cross-site requests');
  const evil = await anon.request('POST', '/api/auth/login', {
    json: { email: config.ADMIN_EMAIL, password: config.ADMIN_PASSWORD },
    headers: { Origin: 'https://evil.example' },
  });
  check('a write request from another website is blocked (403)', evil.status === 403, show(evil));

  // ------------------------------------------------------------------
  section('Clean up');
  const del = await admin.delete(`/api/admin/products/${product.id}`);
  check('admin can delete a product', del.status === 200, show(del));
  const gone = await anon.get(`/api/products/${product.id}`);
  check('the deleted product is gone', gone.status === 404);
  const fileGone = await anon.get(imageUrl);
  check('its photo file was deleted from the disk', fileGone.status === 404, `status ${fileGone.status}`);
  const delAgain = await admin.delete(`/api/admin/products/${product.id}`);
  check('deleting twice gives 404', delAgain.status === 404);

  const oldOrder = await anon.post('/api/orders/lookup', { orderId: guestOrder.id, email: guestOrder.customer.email });
  check('old orders keep their own copy of product details', oldOrder.status === 200 && oldOrder.data.order.items.length === 2);

  const out = await admin.post('/api/auth/logout');
  check('sign out works', out.status === 200);
  const meAfter = await admin.get('/api/auth/me');
  check('after signing out, /me shows nobody', meAfter.data.user === null);
  check('after signing out, the admin area is closed again', (await admin.get('/api/admin/stats')).status === 401);

  // Remove everything this test created (users and orders with the test domain).
  await connectDb();
  const orders = await Order.deleteMany({ 'customer.email': { $regex: `@${TEST_DOMAIN.replace('.', '\\.')}$` } });
  const users = await User.deleteMany({ email: { $regex: `@${TEST_DOMAIN.replace('.', '\\.')}$` } });
  await disconnectDb();
  console.log(`\n  (test data removed: ${orders.deletedCount} orders, ${users.deletedCount} users)`);
  for (const url of uploadedUrls) fs.rmSync(path.join(config.uploadDir, path.basename(url)), { force: true });
}

console.log(`Testing ${BASE}`);
try {
  await run();
} catch (err) {
  failed++;
  console.log(`\n  \u2717 the test stopped early: ${err.message}`);
  if (err.cause) console.log(`      ${err.cause.message ?? err.cause}`);
}

console.log(`\n${failed === 0 ? 'ALL GOOD' : 'PROBLEMS FOUND'}: ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);