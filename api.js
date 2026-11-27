// Arka plan servisi istemcisi. Web sitesi ve mobil uygulama AYNI servisi (aynı uç noktaları) kullanacak; sözleşme README'de.
// shortcut: sunum modu — servis tarayıcıda localStorage ile taklit ediliyor, şifreler düz metin tutuluyor.
// Backend hazır olunca her fonksiyonun gövdesi fetch(API_URL + uç nokta) olacak; app.js'e dokunmaya gerek kalmayacak.
window.API = (() => {
  const KEY = "demo-db";
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (!db || !Array.isArray(db.users)) db = { users: [], orders: [], subs: [], session: null };
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} };
  const fail = msg => Promise.reject(new Error(msg));
  const ok = v => Promise.resolve(structuredClone(v));
  const me = () => db.users.find(u => u.id === db.session) || null;
  const pub = u => u && (({ password, socialIds, ...rest }) => rest)(u);
  const id = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const nextMonth = () => { const d = new Date(); d.setMonth(d.getMonth() + 1); return d.toISOString().slice(0, 10); };
  // Mobil uygulamadaki normalizePhone ile aynı kural: TR cep numarası → +905XXXXXXXXX, değilse null.
  const normalizePhone = s => { let d = String(s || "").replace(/\D/g, ""); if (d.startsWith("90")) d = d.slice(2); if (d.startsWith("0")) d = d.slice(1); return /^5\d{9}$/.test(d) ? "+90" + d : null; };
  const phoneTaken = (phone, exceptId) => db.users.some(u => u.phone === phone && u.phoneVerified && u.id !== exceptId);
  const TAKEN = "Bu telefon numarası başka bir hesaba kayıtlı. O hesapla giriş yapabilirsin.";
  const BAD_PHONE = "Geçerli bir cep telefonu gir (05XX XXX XX XX).";
  const DEMO_SMS_CODE = "123456";

  return {
    DEMO_SMS_CODE,
    prettyPhone: p => p.replace(/^\+90(\d{3})(\d{3})(\d{2})(\d{2})$/, "0$1 $2 $3 $4"),
    // POST /auth/register — hesap, telefon SMS koduyla doğrulanana kadar eksik sayılır.
    register({ name, email, phone, password }) {
      email = String(email).trim().toLowerCase();
      phone = normalizePhone(phone);
      if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email)) return fail("Ad ve geçerli bir e-posta gerekli.");
      if (!phone) return fail(BAD_PHONE);
      if (String(password).length < 8) return fail("Şifre en az 8 karakter olmalı.");
      if (phoneTaken(phone)) return fail(TAKEN);
      if (db.users.some(u => u.email === email)) return fail("Bu e-posta ile zaten bir hesap var.");
      const u = { id: id("u_"), name: name.trim(), email, phone, phoneVerified: false, providers: ["password"], socialIds: [], password, address: null, createdAt: new Date().toISOString() };
      db.users.push(u); db.session = u.id; persist();
      return ok(pub(u));
    },
    // POST /auth/login — telefon numarası veya e-posta ile.
    login({ login, password }) {
      const phone = normalizePhone(login), email = String(login).trim().toLowerCase();
      const u = db.users.find(u => (phone && u.phone === phone) || u.email === email);
      if (!u || u.password !== password) return fail("Telefon/e-posta veya şifre hatalı.");
      db.session = u.id; persist();
      return ok(pub(u));
    },
    // POST /auth/google, POST /auth/apple — gerçekte sağlayıcının kimlik jetonu sunucuda doğrulanır.
    social(provider) {
      const demo = provider === "google"
        ? { sub: "google|demo", email: "deniz.aksoy@gmail.com", name: "Deniz Aksoy" }
        : { sub: "apple|demo", email: "x7k2demo@privaterelay.appleid.com", name: "Deniz Aksoy" };
      let u = db.users.find(u => u.socialIds?.includes(demo.sub)) || db.users.find(u => u.email === demo.email);
      if (u) { if (!u.socialIds.includes(demo.sub)) { u.socialIds.push(demo.sub); u.providers.push(provider); } }
      else { u = { id: id("u_"), name: demo.name, email: demo.email, phone: null, phoneVerified: false, providers: [provider], socialIds: [demo.sub], address: null, createdAt: new Date().toISOString() }; db.users.push(u); }
      db.session = u.id; persist();
      return ok(pub(u));
    },
    // POST /me/phone — SMS kodu gönderir (demo: gönderilmez). Numara başkasındaysa reddeder.
    requestPhoneCode(raw) {
      const u = me(), phone = normalizePhone(raw);
      if (!u) return fail("Oturum bulunamadı.");
      if (!phone) return fail(BAD_PHONE);
      if (phoneTaken(phone, u.id)) return fail(TAKEN);
      return ok(phone);
    },
    // POST /me/phone/verify
    verifyPhone(phone, code) {
      const u = me();
      if (!u) return fail("Oturum bulunamadı.");
      if (String(code).trim() !== DEMO_SMS_CODE) return fail("Kod hatalı. Tekrar dene.");
      if (phoneTaken(phone, u.id)) return fail(TAKEN);
      Object.assign(u, { phone, phoneVerified: true }); persist();
      return ok(pub(u));
    },
    // POST /auth/logout
    logout() { db.session = null; persist(); return ok(null); },
    // GET /me
    me() { return ok(pub(me())); },
    // POST /orders — tek seferlik ürünler ve/veya abonelik başlatma. Misafir siparişi sadece abonelik yoksa.
    placeOrder({ customer, items, subscription, total }) {
      const u = me();
      if (subscription && !u?.phoneVerified) return fail("Abonelik için telefonu doğrulanmış bir hesapla giriş yapmalısın.");
      const order = { no: "#K-" + (1000 + db.orders.length + Math.floor(Math.random() * 90)), userId: u?.id || null, date: new Date().toISOString(), customer, items, subscription: subscription || null, total };
      db.orders.push(order);
      if (subscription) db.subs.push({ id: id("s_"), userId: u.id, ...subscription, status: "active", nextCharge: nextMonth(), createdAt: order.date });
      if (u && customer?.address) Object.assign(u, { address: { address: customer.address, district: customer.district, city: customer.city } });
      persist();
      return ok(order);
    },
    // GET /me/orders
    myOrders() { const u = me(); return u ? ok(db.orders.filter(o => o.userId === u.id).reverse()) : fail("Giriş gerekli."); },
    // GET /me/subscriptions
    mySubscriptions() { const u = me(); return u ? ok(db.subs.filter(s => s.userId === u.id && s.status !== "cancelled")) : fail("Giriş gerekli."); },
    // PATCH /me/subscriptions/:id  { status: "active" | "paused" | "cancelled" }
    setSubscriptionStatus(subId, status) {
      const u = me(), s = db.subs.find(s => s.id === subId && s.userId === u?.id);
      if (!s || !["active", "paused", "cancelled"].includes(status)) return fail("Abonelik bulunamadı.");
      s.status = status; persist();
      return ok(s);
    },
  };
})();
