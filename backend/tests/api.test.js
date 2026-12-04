const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const net = require('node:net');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret';

const app = require('../src/app');
const Product = require('../src/models/Product');
const User = require('../src/models/User');
const Order = require('../src/models/Order');
const PromoCode = require('../src/models/PromoCode');
const Newsletter = require('../src/models/Newsletter');
const { buildProducts } = require('../src/seed/productsData');
const { fetchUser, requireAdmin } = require('../src/middleware/auth');
const cartController = require('../src/controllers/cartController');
const promoController = require('../src/controllers/promoController');
const newsletterController = require('../src/controllers/newsletterController');

const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

const startTestServer = () =>
  new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });

const isMongoReachable = (host = '127.0.0.1', port = 27017, timeoutMs = 800) =>
  new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, host);
  });

test('Auth middleware supports auth-token and Bearer tokens and guards admin routes', () => {
  const token = jwt.sign(
    { user: { id: '507f1f77bcf86cd799439011', role: 'user' } },
    process.env.JWT_SECRET
  );

  // Missing token -> 401
  const resMissing = createMockRes();
  let nextCalled = false;
  fetchUser({ header: () => null }, resMissing, () => {
    nextCalled = true;
  });
  assert.equal(resMissing.statusCode, 401);
  assert.equal(nextCalled, false);

  // auth-token header -> passes
  const reqAuthToken = { header: (name) => (name === 'auth-token' ? token : null) };
  const resAuthToken = createMockRes();
  nextCalled = false;
  fetchUser(reqAuthToken, resAuthToken, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(reqAuthToken.user.id, '507f1f77bcf86cd799439011');

  // Bearer token -> passes
  const reqBearer = {
    header: (name) => (name === 'authorization' ? `Bearer ${token}` : null),
  };
  nextCalled = false;
  fetchUser(reqBearer, createMockRes(), () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);

  // requireAdmin rejects normal user
  const resAdmin = createMockRes();
  nextCalled = false;
  requireAdmin(reqBearer, resAdmin, () => {
    nextCalled = true;
  });
  assert.equal(resAdmin.statusCode, 403);
  assert.equal(nextCalled, false);
});

test('Mongoose schemas validate fields and User password comparison works', async () => {
  const products = buildProducts('http://localhost:4000');
  assert.equal(products.length, 36);

  const invalidProduct = new Product({ name: 'Incomplete' });
  const prodErr = invalidProduct.validateSync();
  assert.ok(prodErr.errors.id);
  assert.ok(prodErr.errors.image);
  assert.ok(prodErr.errors.category);

  const invalidCategory = new Product({
    id: 999,
    name: 'Bad Category',
    image: 'http://localhost:4000/images/product_1.png',
    category: 'invalid',
    new_price: 10,
    old_price: 20,
  });
  const catErr = invalidCategory.validateSync();
  assert.ok(catErr.errors.category);

  const hashedPassword = await bcrypt.hash('password123', 10);
  const user = new User({
    name: 'Test User',
    email: 'Test@Example.com',
    password: hashedPassword,
  });
  assert.equal(user.email, 'test@example.com');
  assert.equal(user.role, 'user');
  assert.equal(user.validateSync(), undefined);
  assert.equal(await user.comparePassword('password123'), true);
  assert.equal(await user.comparePassword('wrongpass'), false);

  const emptyOrder = new Order({
    billingDetails: {
      fullName: 'Jane Doe',
      phone: '1234567890',
      email: 'jane@example.com',
      address: '123 Main St',
      cityState: 'NY',
      zipCode: '10001',
    },
    orderItems: [],
    subtotal: 0,
    totalAmount: 0,
  });
  assert.ok(emptyOrder.validateSync().errors.orderItems);

  const promo = new PromoCode({ code: 'save10', discountValue: 10 });
  assert.equal(promo.code, 'SAVE10');

  const sub = new Newsletter({ email: 'User@Shopper.com' });
  assert.equal(sub.email, 'user@shopper.com');
});

test('Cart, Promo, and Newsletter controllers handle business logic cleanly', async (t) => {
  const origFindById = User.findById;
  const origPromoFindOne = PromoCode.findOne;
  const origNewsFindOne = Newsletter.findOne;
  const origNewsCreate = Newsletter.create;

  t.after(() => {
    User.findById = origFindById;
    PromoCode.findOne = origPromoFindOne;
    Newsletter.findOne = origNewsFindOne;
    Newsletter.create = origNewsCreate;
  });

  // Cart add & remove
  const fakeUser = {
    _id: 'u1',
    cartData: {},
    markModified() {},
    async save() {
      return this;
    },
  };
  User.findById = async () => fakeUser;

  const addRes = createMockRes();
  await cartController.addToCart(
    { user: { id: 'u1' }, body: { itemId: 12, quantity: 2 } },
    addRes,
    (err) => {
      throw err;
    }
  );
  assert.equal(addRes.body.cartData['12'], 2);

  const remRes = createMockRes();
  await cartController.removeFromCart(
    { user: { id: 'u1' }, body: { itemId: 12, quantity: 2 } },
    remRes,
    (err) => {
      throw err;
    }
  );
  assert.deepEqual(remRes.body.cartData, {});

  // Promo calculation
  PromoCode.findOne = async () => ({
    code: 'SHOPPER10',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 50,
    isActive: true,
    expiresAt: null,
  });
  const promoRes = createMockRes();
  await promoController.applyPromoCode(
    { body: { code: 'shopper10', subtotal: 200 } },
    promoRes,
    (err) => {
      throw err;
    }
  );
  assert.equal(promoRes.body.discount, 20);
  assert.equal(promoRes.body.finalTotal, 180);

  // Newsletter subscription
  Newsletter.findOne = async () => null;
  Newsletter.create = async ({ email }) => ({ email });
  const subRes = createMockRes();
  await newsletterController.subscribe(
    { body: { email: 'Shopper@Example.com' } },
    subRes,
    (err) => {
      throw err;
    }
  );
  assert.equal(subRes.statusCode, 201);
  assert.equal(subRes.body.subscriber.email, 'shopper@example.com');
});

test('HTTP endpoints: health, static images, upload, and auth guards', async (t) => {
  const { server, baseUrl } = await startTestServer();
  t.after(() => new Promise((r) => server.close(r)));

  const rootRes = await fetch(`${baseUrl}/`);
  assert.equal(rootRes.status, 200);

  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const healthJson = await healthRes.json();
  assert.equal(healthJson.status, 'ok');

  const notFoundRes = await fetch(`${baseUrl}/api/nonexistent-route`);
  assert.equal(notFoundRes.status, 404);

  const imgRes = await fetch(`${baseUrl}/images/product_1.png`);
  assert.equal(imgRes.status, 200);
  assert.ok((await imgRes.arrayBuffer()).byteLength > 0);

  const cartNoAuth = await fetch(`${baseUrl}/getcart`, { method: 'POST' });
  assert.equal(cartNoAuth.status, 401);

  const emptyRemoveRes = await fetch(`${baseUrl}/removeproduct`, { method: 'POST' });
  assert.equal(emptyRemoveRes.status, 400);

  const badJsonRes = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad json',
  });
  assert.equal(badJsonRes.status, 400);

  const form = new FormData();
  const samplePng = fs.readFileSync(
    path.join(__dirname, '../upload/images/product_1.png')
  );
  form.append('product', new Blob([samplePng], { type: 'image/png' }), 'test.png');

  const uploadRes = await fetch(`${baseUrl}/upload`, {
    method: 'POST',
    body: form,
  });
  assert.equal(uploadRes.status, 200);
  const uploadJson = await uploadRes.json();
  assert.equal(uploadJson.success, 1);
  assert.match(uploadJson.image_url, /\/images\/product_\d+\.png$/);

  const uploadedFilename = path.basename(uploadJson.image_url);
  const uploadedPath = path.join(__dirname, '../upload/images', uploadedFilename);
  assert.ok(fs.existsSync(uploadedPath));
  fs.unlinkSync(uploadedPath);
});

test('Live MongoDB integration: auth, products, cart, promo, order, newsletter', async (t) => {
  const mongoUp = await isMongoReachable();
  if (!mongoUp) {
    t.skip('Local MongoDB (127.0.0.1:27017) is not running in this environment');
    return;
  }

  await mongoose.connect('mongodb://127.0.0.1:27017/shopper_test_db');
  await Promise.all([
    Product.deleteMany({}),
    User.deleteMany({}),
    Order.deleteMany({}),
    PromoCode.deleteMany({}),
    Newsletter.deleteMany({}),
  ]);

  const { server, baseUrl } = await startTestServer();
  t.after(async () => {
    await new Promise((r) => server.close(r));
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  const seedList = buildProducts(baseUrl).slice(0, 5);
  await Product.insertMany(seedList);
  await PromoCode.create({
    code: 'SHOPPER10',
    discountType: 'percentage',
    discountValue: 10,
    minOrderAmount: 20,
  });

  const signupRes = await fetch(`${baseUrl}/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'Priya',
      email: 'priya@example.com',
      password: 'password123',
    }),
  });
  assert.equal(signupRes.status, 201);

  const loginRes = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'priya@example.com',
      password: 'password123',
    }),
  });
  assert.equal(loginRes.status, 200);
  const { token } = await loginRes.json();

  const allRes = await fetch(`${baseUrl}/allproducts`);
  assert.equal((await allRes.json()).length, 5);

  const popRes = await fetch(`${baseUrl}/popularinwomen`);
  assert.equal((await popRes.json()).length, 4);

  const addRes = await fetch(`${baseUrl}/addtocart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'auth-token': token },
    body: JSON.stringify({ itemId: 1 }),
  });
  assert.equal(addRes.status, 200);

  const getCartRes = await fetch(`${baseUrl}/getcart`, {
    method: 'POST',
    headers: { 'auth-token': token },
  });
  assert.equal((await getCartRes.json())['1'], 1);

  const orderRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      billingDetails: {
        fullName: 'Priya',
        phone: '9999999999',
        email: 'priya@example.com',
        address: '42 Market St',
        cityState: 'Bengaluru, KA',
        zipCode: '560001',
      },
      orderItems: [{ productId: 1, quantity: 2, size: 'M' }],
      promoCode: 'SHOPPER10',
    }),
  });
  assert.equal(orderRes.status, 201);
  const orderJson = await orderRes.json();
  assert.equal(orderJson.order.totalAmount, 90);

  const updatedProduct = await Product.findOne({ id: 1 });
  assert.equal(updatedProduct.stock, 48);

  // Duplicate productId items exceeding remaining stock (48) should be rejected cleanly
  const oversellRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      billingDetails: {
        fullName: 'Guest',
        phone: '8888888888',
        email: 'guest@example.com',
        address: '10 Oak Ave',
        cityState: 'Mumbai, MH',
        zipCode: '400001',
      },
      orderItems: [
        { productId: 1, quantity: 30, size: 'M' },
        { productId: 1, quantity: 20, size: 'L' },
      ],
    }),
  });
  assert.equal(oversellRes.status, 400);

  // Guest order cannot be viewed by another authenticated non-admin user
  const guestOrderRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      billingDetails: {
        fullName: 'Guest',
        phone: '8888888888',
        email: 'guest@example.com',
        address: '10 Oak Ave',
        cityState: 'Mumbai, MH',
        zipCode: '400001',
      },
      orderItems: [{ productId: 1, quantity: 1, size: 'S' }],
    }),
  });
  assert.equal(guestOrderRes.status, 201);
  const guestOrderJson = await guestOrderRes.json();

  const forbiddenGuestView = await fetch(
    `${baseUrl}/api/orders/${guestOrderJson.order._id}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  assert.equal(forbiddenGuestView.status, 403);

  const subRes = await fetch(`${baseUrl}/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'priya@example.com' }),
  });
  assert.equal(subRes.status, 201);
});
