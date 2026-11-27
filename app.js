// Şablon mantığı. İşletmeye özel hiçbir şey burada yok; her şey config.js'deki window.SITE'tan gelir.
(() => {
const S = window.SITE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const tl = n => Math.round(n).toLocaleString("tr-TR") + " ₺";
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const round10 = n => Math.round(n / 10) * 10;
const bean = id => S.beans.find(b => b.id === id);
const size = id => S.sizes.find(s => s.id === id);
const beanPrice = (b, sz) => round10(b.price * size(sz).mult);
const sub = S.subscription;
const subMonthly = s => round10(sub.coffees.find(c => c.id === s.coffee).price * size(s.size).mult * (1 - sub.discount)) * sub.frequencies.find(f => f.id === s.freq).times;

// Tema ve marka
Object.entries(S.colors).forEach(([k, v]) => document.documentElement.style.setProperty("--" + k, v));
document.title = `${S.brand.name} · ${S.brand.tagline}`;
const fill = (sel, v) => $$(sel).forEach(el => el.textContent = v);
fill("[data-brand-name]", S.brand.name);
fill("[data-brand-upper]", S.brand.name.toLocaleUpperCase("tr-TR"));
fill("[data-brand-tagline]", `${S.brand.tagline} · ${S.brand.since}`);
fill("[data-brand-since]", S.brand.since);
fill("[data-brand-slogan]", S.brand.slogan);
fill("[data-brand-hero]", S.brand.heroText);
fill("[data-sub-discount]", Math.round(sub.discount * 100));
$("#year").textContent = new Date().getFullYear();

// Kraft paket illüstrasyonu (gerçek fotoğraf gelene kadar). shortcut: config'e image alanı eklenince <img> ile değiştirin.
function bagSVG(b) {
  const [l1, ...rest] = b.name.toLocaleUpperCase("tr-TR").split(" "), l2 = rest.join(" ");
  return `<svg class="bag" viewBox="0 0 120 150" aria-hidden="true">
    <path d="M14 22h92l6 120a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="#C9A57A"/>
    <path d="M14 22h92l6 120a6 6 0 0 1-6 6H86z" fill="#000" opacity=".07"/>
    <rect x="12" y="6" width="96" height="18" rx="2" fill="#B8925F"/>
    <path d="M12 12h96M12 18h96" stroke="#9E7A4B" stroke-width=".8" stroke-dasharray="2 2"/>
    <rect x="22" y="44" width="76" height="80" rx="4" fill="${b.label}"/>
    <rect x="25.5" y="47.5" width="69" height="73" rx="2.5" fill="none" stroke="#F4E8D8" stroke-opacity=".7" stroke-width=".8"/>
    <text x="60" y="62" text-anchor="middle" font-family="Big Shoulders Display" font-weight="900" font-size="9" letter-spacing="1.6" fill="#F4E8D8">${esc(S.brand.name.toLocaleUpperCase("tr-TR"))}</text>
    <path d="M38 68h44" stroke="#C48B3F" stroke-width=".8"/>
    <text x="60" y="86" text-anchor="middle" font-family="Big Shoulders Display" font-weight="800" font-size="${l1.length > 8 ? 12 : 14}" fill="#F4E8D8">${esc(l1)}</text>
    <text x="60" y="101" text-anchor="middle" font-family="Big Shoulders Display" font-weight="800" font-size="${l2.length > 8 ? 12 : 14}" fill="#F4E8D8">${esc(l2)}</text>
    <text x="60" y="115" text-anchor="middle" font-family="Manrope" font-weight="700" font-size="4.6" letter-spacing=".8" fill="#F4E8D8" opacity=".85">${esc(b.roast)} KAVRUM</text>
  </svg>`;
}

// Hero & avantajlar
$("#heroArt").innerHTML = S.beans.slice(0, 3).map(bagSVG).join("");
const ICONS = {
  roast: '<path d="M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-4 2-6 5-10z"/><path d="M12 9c1 2 2 3 2 5"/>',
  truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  repeat: '<path d="M4.5 11a7.5 7.5 0 0 1 13.2-4.6"/><path d="M18.5 3.5v3.2h-3.2"/><path d="M19.5 13a7.5 7.5 0 0 1-13.2 4.6"/><path d="M5.5 20.5v-3.2h3.2"/>',
  lock: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
};
$("#perks").innerHTML = [["roast", "Haftada 2 kez taze kavrum"], ["truck", `${tl(S.shipping.freeOver)} üzeri ücretsiz kargo`], ["repeat", "Aylık abonelik, otomatik ödeme"], ["lock", "3D Secure güvenli ödeme"]]
  .map(([i, t]) => `<div class="perk"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${ICONS[i]}</svg>${t}</div>`).join("");

// Çekirdekler
let roastFilter = "Tümü";
function renderBeans() {
  const roasts = ["Tümü", ...new Set(S.beans.map(b => b.roast))];
  $("#roastFilter").innerHTML = roasts.map(r => `<button class="chip ${r === roastFilter ? "on" : ""}" data-roast="${esc(r)}">${r === "Tümü" ? r : esc(r.charAt(0) + r.slice(1).toLocaleLowerCase("tr-TR"))}</button>`).join("");
  $("#beanGrid").innerHTML = S.beans.filter(b => roastFilter === "Tümü" || b.roast === roastFilter).map(b => `
    <button class="pcard" data-bean="${b.id}">
      <div class="pcard-img">${bagSVG(b)}<span class="roast">${esc(b.roast)}</span>${b.badge ? `<span class="ribbon">${esc(b.badge)}</span>` : ""}</div>
      <div class="pname">${esc(b.name)}</div>
      <div class="pnotes">${esc(b.notes.join(", "))}</div>
      <div class="pprice">${tl(b.price)} <small>/ 250 g</small></div>
    </button>`).join("");
}
$("#roastFilter").addEventListener("click", e => { const r = e.target.closest("[data-roast]"); if (r) { roastFilter = r.dataset.roast; renderBeans(); } });
$("#beanGrid").addEventListener("click", e => { const c = e.target.closest("[data-bean]"); if (c) openProduct(c.dataset.bean); });
renderBeans();

// Modal yardımcıları
let lastFocus;
function open(id) { lastFocus = document.activeElement; $(id).hidden = false; document.body.style.overflow = "hidden"; $(id).querySelector("[data-close]")?.focus(); }
function close(id) { $(id).hidden = true; if ($$(".overlay:not([hidden])").length === 0) document.body.style.overflow = ""; lastFocus?.focus?.(); }
$$(".overlay").forEach(o => o.addEventListener("click", e => { if (e.target === o || e.target.closest("[data-close]")) close("#" + o.id); }));
document.addEventListener("keydown", e => { if (e.key === "Escape") { const o = $$(".overlay:not([hidden])").pop(); if (o) close("#" + o.id); } });

// Ürün detayı
let pm;
function openProduct(id) { pm = { id, size: S.sizes[0].id, grind: S.grinds.includes("Filtre") ? "Filtre" : S.grinds[0], qty: 1 }; renderProduct(); open("#productModal"); }
function renderProduct() {
  const b = bean(pm.id);
  $("#pmBody").innerHTML = `<div class="pm">
    <div class="pm-img">${bagSVG(b)}<span class="roast">${esc(b.roast)}</span></div>
    <div class="pm-info">
      <div><div class="eyebrow gold">${esc(b.roast)} KAVRUM · ${esc(b.region.toLocaleUpperCase("tr-TR"))}</div><h2 class="pm-name" id="pmName">${esc(b.name)}</h2></div>
      <p class="pm-desc">${esc(b.desc)}</p>
      <div class="note-chips">${b.notes.map(n => `<span>${esc(n)}</span>`).join("")}</div>
      <div class="facts"><div><small>BÖLGE</small><b>${esc(b.region)}</b></div><div><small>RAKIM</small><b>${esc(b.altitude)}</b></div><div><small>İŞLEM</small><b>${esc(b.process)}</b></div></div>
      <div><div class="opt-label">AĞIRLIK</div><div class="seg" data-opt="size">${S.sizes.map(s => `<button class="${s.id === pm.size ? "on" : ""}" data-v="${s.id}">${s.label}</button>`).join("")}</div></div>
      <div><div class="opt-label">ÖĞÜTÜM</div><div class="seg" data-opt="grind">${S.grinds.map(g => `<button class="${g === pm.grind ? "on" : ""}" data-v="${esc(g)}">${esc(g)}</button>`).join("")}</div></div>
      <button class="sub-hint" data-act="tosub">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="1.3" stroke-linecap="round">${ICONS.repeat}</svg>
        <span style="flex:1"><b>Abone ol, %${Math.round(sub.discount * 100)} daha az öde</b><i>Her ay otomatik gelsin, kargo ücretsiz</i></span><span>→</span>
      </button>
      <div class="buy-row">
        <div class="qty"><button data-act="dec" aria-label="Azalt">−</button><span>${pm.qty}</span><button data-act="inc" aria-label="Arttır">+</button></div>
        <button class="btn" data-act="add">SEPETE EKLE · ${tl(beanPrice(b, pm.size) * pm.qty)}</button>
      </div>
    </div></div>`;
}
$("#pmBody").addEventListener("click", e => {
  const opt = e.target.closest("[data-opt] [data-v]"), act = e.target.closest("[data-act]")?.dataset.act;
  if (opt) { pm[opt.parentElement.dataset.opt] = opt.dataset.v; renderProduct(); }
  if (act === "dec") { pm.qty = Math.max(1, pm.qty - 1); renderProduct(); }
  if (act === "inc") { pm.qty = Math.min(20, pm.qty + 1); renderProduct(); }
  if (act === "add") { addBean(pm); close("#productModal"); toast(`${bean(pm.id).name} sepete eklendi`); }
  if (act === "tosub") {
    const c = sub.coffees.find(c => c.id === pm.id);
    Object.assign(wz, { step: c ? 1 : 0, size: pm.size, grind: pm.grind }, c ? { coffee: c.id } : {});
    renderWizard(); close("#productModal"); location.hash = "abonelik";
  }
});

// Sepet (localStorage sadece kolaylık; boş gelirse sorun değil)
let cart = { items: [], sub: null };
try { const s = JSON.parse(localStorage.getItem("cart")); if (s && Array.isArray(s.items)) cart = s; } catch {}
cart.items = cart.items.filter(i => bean(i.id) && size(i.size));
const save = () => { try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {} };
function addBean({ id, size: sz, grind, qty }) {
  const key = [id, sz, grind].join("|"), ex = cart.items.find(i => i.key === key);
  ex ? ex.qty = Math.min(20, ex.qty + qty) : cart.items.push({ key, id, size: sz, grind, qty });
  save(); renderCart();
}
function totals() {
  const items = cart.items.reduce((a, i) => a + beanPrice(bean(i.id), i.size) * i.qty, 0);
  const ship = !cart.items.length || cart.sub || items >= S.shipping.freeOver ? 0 : S.shipping.fee;
  const subM = cart.sub ? subMonthly(cart.sub) : 0;
  return { items, ship, subM, today: items + ship + subM };
}
function renderCart() {
  const n = cart.items.reduce((a, i) => a + i.qty, 0) + (cart.sub ? 1 : 0);
  $("#cartCount").hidden = !n; $("#cartCount").textContent = n;
  if (!n) {
    $("#cartBody").innerHTML = `<div class="empty"><p>Sepetin henüz boş.</p><a href="#cekirdekler" class="btn" data-close>ÇEKİRDEKLERE GÖZ AT</a></div>`;
    $("#cartFoot").innerHTML = ""; return;
  }
  const t = totals(), s = cart.sub;
  $("#cartBody").innerHTML = (s ? `<div class="line">
      <div class="line-img">${bagSVG(bean(s.coffee) || { name: sub.coffees.find(c => c.id === s.coffee).name, roast: "ÖZEL", label: S.colors.primary })}</div>
      <div class="line-info"><span class="sub-tag">ABONELİK · HER AY</span><b>${esc(sub.coffees.find(c => c.id === s.coffee).name)}</b><i>${size(s.size).label} · ${esc(s.grind)} · ${esc(sub.frequencies.find(f => f.id === s.freq).name)}</i><div class="pp">${tl(t.subM)} / ay</div></div>
      <div class="line-side"><button class="rm" data-rmsub>Kaldır</button></div></div>` : "") +
    cart.items.map(i => { const b = bean(i.id); return `<div class="line">
      <div class="line-img">${bagSVG(b)}</div>
      <div class="line-info"><b>${esc(b.name)}</b><i>${size(i.size).label} · ${esc(i.grind)}</i><div class="pp">${tl(beanPrice(b, i.size) * i.qty)}</div></div>
      <div class="line-side"><div class="qty sm"><button data-dec="${esc(i.key)}" aria-label="Azalt">−</button><span>${i.qty}</span><button data-inc="${esc(i.key)}" aria-label="Arttır">+</button></div><button class="rm" data-rm="${esc(i.key)}">Kaldır</button></div></div>`; }).join("");
  const left = S.shipping.freeOver - t.items;
  $("#cartFoot").innerHTML = `
    ${cart.items.length && !s && left > 0 ? `<div class="free-bar">Ücretsiz kargo için ${tl(left)} daha ekle</div>` : ""}
    ${cart.items.length ? `<div class="tot"><span>Paket kahveler</span><span>${tl(t.items)}</span></div><div class="tot"><span>Kargo</span><span>${t.ship ? tl(t.ship) : "Ücretsiz"}</span></div>` : ""}
    ${s ? `<div class="tot"><span>Abonelik (ilk ay)</span><span>${tl(t.subM)}</span></div>` : ""}
    <div class="tot big"><span>BUGÜN ÖDENECEK</span><span>${tl(t.today)}</span></div>
    ${s ? `<p class="fine" style="margin:0 0 12px">Sonraki aylarda her ay ${tl(t.subM)} kartından otomatik çekilir.</p>` : ""}
    <button class="btn block" id="toCheckout">ÖDEMEYE GEÇ</button>`;
}
$("#cartBody").addEventListener("click", e => {
  const d = e.target.dataset, it = k => cart.items.find(i => i.key === k);
  if (d.inc) it(d.inc).qty = Math.min(20, it(d.inc).qty + 1);
  else if (d.dec) { const i = it(d.dec); i.qty > 1 ? i.qty-- : cart.items.splice(cart.items.indexOf(i), 1); }
  else if (d.rm) cart.items = cart.items.filter(i => i.key !== d.rm);
  else if ("rmsub" in d) cart.sub = null;
  else return;
  save(); renderCart();
});
$("#cartFoot").addEventListener("click", e => { if (e.target.id === "toCheckout") { close("#cartDrawer"); openCheckout(); } });
$("#cartBtn").addEventListener("click", () => { renderCart(); open("#cartDrawer"); });
renderCart();

// Abonelik sihirbazı
const wz = { step: 0, coffee: sub.coffees[0].id, size: S.sizes[0].id, grind: S.grinds.includes("Filtre") ? "Filtre" : S.grinds[0], freq: sub.frequencies[0].id };
const STEPS = [
  { t: "KAHVENİ SEÇ", k: "coffee", list: () => sub.coffees.map(c => ({ v: c.id, l: c.name, d: c.desc, r: tl(round10(c.price * (1 - sub.discount))) })) },
  { t: "PAKET BOYU", k: "size", list: () => S.sizes.map(s => ({ v: s.id, l: s.label, d: `~${Math.round(parseInt(s.label) * (s.label.includes("kg") ? 1000 : 1) / 15)} fincan`, r: s.mult === 1 ? "" : `×${s.mult}` })) },
  { t: "ÖĞÜTÜM", k: "grind", cols: true, list: () => S.grinds.map(g => ({ v: g, l: g })) },
  { t: "TESLİMAT SIKLIĞI", k: "freq", list: () => sub.frequencies.map(f => ({ v: f.id, l: f.name, d: f.desc, r: `${f.times}×/ay` })) },
  { t: "ÖZET" },
];
function renderWizard() {
  const st = STEPS[wz.step], last = wz.step === STEPS.length - 1;
  const body = last ? `<div class="summary">
      <div class="row"><span>Kahve</span><span>${esc(sub.coffees.find(c => c.id === wz.coffee).name)}</span></div>
      <div class="row"><span>Paket</span><span>${size(wz.size).label}</span></div>
      <div class="row"><span>Öğütüm</span><span>${esc(wz.grind)}</span></div>
      <div class="row"><span>Sıklık</span><span>${esc(sub.frequencies.find(f => f.id === wz.freq).name)}</span></div>
      <div class="row"><span>Kargo</span><span>Ücretsiz</span></div>
      <div class="total-row"><span>AYLIK</span><span>${tl(subMonthly(wz))} <small>/ ay</small></span></div></div>
      <p class="fine">Ücret her ay aynı gün kartından otomatik çekilir. İstediğin an durdurabilir ya da iptal edebilirsin.</p>`
    : `<div class="choices ${st.cols ? "cols" : ""}">${st.list().map(c => `<button class="choice ${wz[st.k] === c.v ? "on" : ""}" data-v="${esc(c.v)}"><span class="dot"></span><span><b>${esc(c.l)}</b>${c.d ? `<i>${esc(c.d)}</i>` : ""}</span>${c.r ? `<span class="r">${c.r}</span>` : ""}</button>`).join("")}</div>`;
  $("#wizard").innerHTML = `<div class="bars">${STEPS.map((_, i) => `<span class="${i <= wz.step ? "on" : ""}"></span>`).join("")}</div>
    <div class="step-head"><span class="step-title">${st.t}</span><span class="step-no">${wz.step + 1} / ${STEPS.length}</span></div>
    ${body}
    <div class="wiz-nav">${wz.step ? `<button class="btn btn-ghost" data-w="back">GERİ</button>` : ""}<button class="btn" data-w="next">${last ? "ABONELİĞİ SEPETE EKLE" : "DEVAM"}</button></div>`;
}
$("#wizard").addEventListener("click", e => {
  const c = e.target.closest(".choice"), w = e.target.closest("[data-w]")?.dataset.w;
  if (c) wz[STEPS[wz.step].k] = c.dataset.v;
  if (w === "back") wz.step--;
  if (w === "next") {
    if (wz.step < STEPS.length - 1) wz.step++;
    else requireAuth("Aylık abonelik için hesabına giriş yapmalısın.", () => {
      const had = cart.sub; cart.sub = { coffee: wz.coffee, size: wz.size, grind: wz.grind, freq: wz.freq }; save(); renderCart();
      wz.step = 0; renderWizard(); open("#cartDrawer"); toast(had ? "Abonelik güncellendi" : "Abonelik sepete eklendi");
    });
  }
  if (c || w) renderWizard();
});
$("#subPerks").innerHTML = sub.perks.map(p => `<li>${esc(p)}</li>`).join("");
renderWizard();

// Kampanya, menü, hikaye, iletişim
$("#promo").innerHTML = `<div><div class="eyebrow">${esc(S.promo.tag)}</div><div class="promo-title">${esc(S.promo.title)}</div></div><div class="promo-text">${esc(S.promo.text)}</div>`;
$("#menuNote").textContent = S.menuNote;
$("#menuGrid").innerHTML = S.menu.map(c => `<div><div class="menu-cat">${esc(c.cat)}</div>${c.items.map(([n, d, p, sig]) => `
  <div class="mi"><div class="mi-top"><span class="mi-name">${esc(n)}</span>${sig ? '<span class="sig">İMZA</span>' : ""}<span class="mi-dots"></span><span class="mi-price">${tl(p)}</span></div><div class="mi-desc">${esc(d)}</div></div>`).join("")}</div>`).join("");
$("#menuExtras").textContent = S.menuExtras;
$("#storyTitle").textContent = S.story.title;
$("#storyText").innerHTML = S.story.paragraphs.map(p => `<p>${esc(p)}</p>`).join("");
$("#storyStats").innerHTML = S.story.stats.map(([b, s]) => `<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("");
const C = S.contact;
$("#cAddress").textContent = C.address; $("#cMap").href = C.mapUrl;
$("#cHours").innerHTML = C.hours.map(([d, h]) => `<div class="hours"><span>${esc(d)}</span><span>${esc(h)}</span></div>`).join("");
Object.assign($("#cPhone"), { textContent: C.phone, href: "tel:" + C.phone.replace(/\s/g, "") });
Object.assign($("#cEmail"), { textContent: C.email, href: "mailto:" + C.email });
Object.assign($("#cInsta"), { textContent: "@" + C.instagram, href: "https://instagram.com/" + C.instagram });

// Ödeme. shortcut: sunum modu — form sadece doğrulanır, ödeme alınmaz. iyzico/PayTR entegrasyonunda submit'i sunucuya bağlayın.
function openCheckout() {
  if (cart.sub && !user) return requireAuth("Abonelikli sipariş için hesabına giriş yapmalısın.", openCheckout);
  const t = totals(), s = cart.sub, a = user?.address || {}, v = x => `value="${esc(x || "")}"`;
  $("#coBody").innerHTML = `<form class="co" id="coForm" novalidate>
    <div>
      ${user ? "" : `<div class="auth-msg" style="margin:0 0 20px">Hesabın var mı? <a href="#" class="link" data-login>Giriş yap</a>, siparişlerini hesabından takip et.</div>`}
      <h3 class="h3">İLETİŞİM</h3>
      <div class="fields">
        <div class="field"><label for="f-name">AD SOYAD</label><input id="f-name" name="name" required autocomplete="name" ${v(user?.name)}></div>
        <div class="field"><label for="f-phone">TELEFON</label><input id="f-phone" name="phone" type="tel" required autocomplete="tel" pattern="[0-9 +()]{10,}" ${v(user?.phone)}></div>
        <div class="field full"><label for="f-mail">E-POSTA</label><input id="f-mail" name="email" type="email" required autocomplete="email" ${v(user?.email)}></div>
      </div>
      <h3 class="h3">TESLİMAT ADRESİ</h3>
      <div class="fields">
        <div class="field full"><label for="f-addr">ADRES</label><textarea id="f-addr" name="address" rows="2" required autocomplete="street-address">${esc(a.address || "")}</textarea></div>
        <div class="field"><label for="f-dist">İLÇE</label><input id="f-dist" name="district" required ${v(a.district)}></div>
        <div class="field"><label for="f-city">İL</label><input id="f-city" name="city" required autocomplete="address-level1" ${v(a.city)}></div>
      </div>
      <h3 class="h3">ÖDEME</h3>
      <div class="paybox">
        <div class="paybox-head"><span>KART BİLGİLERİ</span><span>iyzico · PayTR · 3D Secure</span></div>
        <div class="fields">
          <div class="field full"><label for="f-card">KART NUMARASI</label><input id="f-card" inputmode="numeric" placeholder="0000 0000 0000 0000" autocomplete="cc-number" required pattern="[0-9 ]{16,19}"></div>
          <div class="field"><label for="f-exp">SON KULLANMA</label><input id="f-exp" placeholder="AA/YY" autocomplete="cc-exp" required pattern="(0[1-9]|1[0-2])/[0-9]{2}"></div>
          <div class="field"><label for="f-cvc">CVC</label><input id="f-cvc" inputmode="numeric" placeholder="000" autocomplete="cc-csc" required pattern="[0-9]{3,4}"></div>
        </div>
      </div>
      <label class="check"><input type="checkbox" required> <span><a href="#" class="link">Mesafeli Satış Sözleşmesi</a>'ni ve <a href="#" class="link">Ön Bilgilendirme Formu</a>'nu okudum, onaylıyorum.</span></label>
      ${s ? `<label class="check"><input type="checkbox" required> <span>Aboneliğim için her ay ${tl(t.subM)} tutarın kartımdan otomatik çekilmesini onaylıyorum. İstediğim zaman iptal edebilirim.</span></label>` : ""}
    </div>
    <div class="co-sum">
      <h3 class="h3">SİPARİŞ ÖZETİ</h3>
      ${s ? `<div class="tot"><span>${esc(sub.coffees.find(c => c.id === s.coffee).name)} (abonelik)</span><span>${tl(t.subM)}</span></div>` : ""}
      ${cart.items.map(i => `<div class="tot"><span>${i.qty} × ${esc(bean(i.id).name)} ${size(i.size).label}</span><span>${tl(beanPrice(bean(i.id), i.size) * i.qty)}</span></div>`).join("")}
      ${cart.items.length ? `<div class="tot"><span>Kargo</span><span>${t.ship ? tl(t.ship) : "Ücretsiz"}</span></div>` : ""}
      <div class="tot big" style="border-top:1px solid var(--accent);margin-top:8px;padding-top:12px"><span>BUGÜN</span><span>${tl(t.today)}</span></div>
      ${s ? `<div class="tot"><span>Sonraki aylar</span><span>${tl(t.subM)} / ay</span></div>` : ""}
      <button class="btn block" style="margin-top:16px">${s ? "ÖDE VE ABONE OL" : "ÖDEMEYİ TAMAMLA"}</button>
      <div class="demo-note">Sunum modu: gerçek ödeme alınmaz.</div>
      <p class="fine">${esc(S.shipping.note)}</p>
    </div></form>`;
  open("#checkoutModal");
  $("#f-name").focus();
}
$("#coBody").addEventListener("click", e => { if (e.target.closest("[data-login]")) { e.preventDefault(); requireAuth("", openCheckout); } });
$("#coBody").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target;
  if (!f.checkValidity()) { f.reportValidity(); return; }
  const el = f.elements, hadSub = !!cart.sub, name = el.name.value.trim().split(" ")[0];
  const customer = Object.fromEntries(["name", "phone", "email", "address", "district", "city"].map(k => [k, el[k].value.trim()]));
  let order;
  try {
    order = await API.placeOrder({
      customer, total: totals().today,
      items: cart.items.map(i => ({ id: i.id, name: bean(i.id).name, size: i.size, grind: i.grind, qty: i.qty, price: beanPrice(bean(i.id), i.size) })),
      subscription: cart.sub && { ...cart.sub, monthly: subMonthly(cart.sub) },
    });
  } catch (err) { toast(err.message); return; }
  if (user) user = await API.me(); // kaydedilen adres sonraki siparişte dolu gelsin
  cart = { items: [], sub: null }; save(); renderCart();
  $("#coBody").innerHTML = `<div class="done">
    <div class="done-ring"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
    <div class="eyebrow gold">SİPARİŞ ${esc(order.no)}</div>
    <h2 class="h2">TEŞEKKÜRLER, ${esc(name.toLocaleUpperCase("tr-TR"))}</h2>
    <p class="sub" style="max-width:460px">${hadSub ? "Aboneliğin başladı. İlk paketin bir sonraki kavrumdan çıkacak; ödemen her ay otomatik alınacak." : "Siparişin alındı. Kahven bir sonraki kavrumdan sonra kargoya verilecek."}</p>
    <button class="btn" data-close>ALIŞVERİŞE DÖN</button></div>`;
});
// Kart alanı otomatik biçim
$("#coBody").addEventListener("input", e => {
  if (e.target.id === "f-card") e.target.value = e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})(?=.)/g, "$1 ");
  if (e.target.id === "f-exp") e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4).replace(/^(\d{2})(?=\d)/, "$1/");
});

// Hesap: giriş / üye ol / hesabım
// Her hesap doğrulanmış bir cep numarasına bağlı olmak zorunda (1 numara = 1 hesap, mobil uygulamayla ortak kural).
// Telefonu doğrulanmamış oturum (ör. Google/Apple ile yeni giren) giriş yapmış sayılmaz; önce telefon adımı tamamlanır.
let user = null, afterAuth = null, authTab = "login", authMsg = "", codeSentTo = null;
const renderAcctBtn = () => $("#acctLabel").textContent = user ? user.name.split(" ")[0] : "Giriş Yap";
API.me().then(u => { user = u?.phoneVerified ? u : null; renderAcctBtn(); });
function requireAuth(msg, then) { if (user) return then(); afterAuth = then; openAuth("login", msg); }
function openAuth(tab = "login", msg = "") { authTab = tab; authMsg = msg; codeSentTo = null; renderAuth(); open("#authModal"); }
const fld = (id, label, attrs) => `<div class="field"><label for="a-${id}">${label}</label><input id="a-${id}" name="${id}" required ${attrs}></div>`;
function renderAuth() {
  if (authTab === "phone") return renderPhoneStep();
  const reg = authTab === "register";
  $("#authBody").innerHTML = `<h2 class="h2 sm">${reg ? "ÜYE OL" : "GİRİŞ YAP"}</h2>
    ${authMsg ? `<div class="auth-msg">${esc(authMsg)}</div>` : ""}
    <div class="tabs"><button type="button" class="${reg ? "" : "on"}" data-tab="login">Giriş Yap</button><button type="button" class="${reg ? "on" : ""}" data-tab="register">Üye Ol</button></div>
    <div class="stack" style="margin-bottom:16px">
      <button type="button" class="social apple" data-social="apple">Apple ile devam et</button>
      <button type="button" class="social google" data-social="google">Google ile devam et</button>
      <div class="or"><span>veya</span></div>
    </div>
    <form id="authForm" class="stack" novalidate>
      ${reg ? fld("name", "AD SOYAD", 'autocomplete="name"') + fld("phone", "CEP TELEFONU", 'type="tel" autocomplete="tel" placeholder="05XX XXX XX XX"') + fld("email", "E-POSTA", 'type="email" autocomplete="email"')
            : fld("login", "TELEFON VEYA E-POSTA", 'autocomplete="username" placeholder="05XX XXX XX XX"')}
      ${fld("password", "ŞİFRE", reg ? 'type="password" minlength="8" autocomplete="new-password" placeholder="En az 8 karakter"' : 'type="password" autocomplete="current-password"')}
      ${reg ? `<label class="check"><input type="checkbox" required> <span><a href="#" class="link">KVKK Aydınlatma Metni</a>'ni okudum, <a href="#" class="link">Üyelik Sözleşmesi</a>'ni onaylıyorum.</span></label>` : ""}
      <p class="form-err" id="authErr" role="alert"></p>
      <button class="btn block">${reg ? "DEVAM ET" : "GİRİŞ YAP"}</button>
      <p class="fine" style="margin:0">${reg ? "Bir numarayla yalnızca bir hesap açılabilir. " : ""}Aynı hesapla ${esc(S.brand.name)} mobil uygulamasına da giriş yapabilirsin.</p>
    </form>`;
}
async function renderPhoneStep() {
  const me = await API.me();
  $("#authBody").innerHTML = `<h2 class="h2 sm">TELEFONUN</h2>
    <div class="auth-msg">Her numarayla yalnızca bir hesap açılabilir. Google ya da Apple ile girsen bile numaran hesabını tanımamızı sağlar.</div>
    <p class="muted" style="margin:12px 0 0">${esc(me?.name || "")} · ${esc(me?.email || "")}</p>
    <form id="phoneForm" class="stack" novalidate style="margin-top:14px">
      ${codeSentTo
        ? `${fld("code", "DOĞRULAMA KODU", 'inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="••••••"')}
           <div class="demo-note" style="margin:0">Sunum modu: SMS gönderilmez, kod ${API.DEMO_SMS_CODE}</div>`
        : fld("phone", "CEP TELEFONU", `type="tel" autocomplete="tel" placeholder="05XX XXX XX XX" value="${esc(me?.phone ? API.prettyPhone(me.phone) : "")}"`)}
      <p class="form-err" id="authErr" role="alert"></p>
      <button class="btn block">${codeSentTo ? "DOĞRULA" : "KOD GÖNDER"}</button>
      <button type="button" class="link" data-other style="background:none;border:0;justify-self:center;font-size:14px">Farklı bir hesapla giriş yap</button>
    </form>`;
  $("#authBody input")?.focus();
}
function finishAuth(u) {
  user = u; renderAcctBtn(); close("#authModal"); toast(`Hoş geldin, ${user.name.split(" ")[0]}`);
  const next = afterAuth; afterAuth = null; next?.();
}
const afterIdentity = u => u.phoneVerified ? finishAuth(u) : (authTab = "phone", codeSentTo = null, renderAuth());
$("#authBody").addEventListener("click", async e => {
  const t = e.target.closest("[data-tab]"), s = e.target.closest("[data-social]");
  if (t) { authTab = t.dataset.tab; renderAuth(); $("#authBody input")?.focus(); }
  if (s) { try { afterIdentity(await API.social(s.dataset.social)); } catch (err) { $("#authErr").textContent = err.message; } }
  if (e.target.closest("[data-other]")) { await API.logout(); authTab = "login"; renderAuth(); }
});
$("#authBody").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target;
  if (!f.checkValidity()) { f.reportValidity(); return; }
  const data = Object.fromEntries(new FormData(f));
  try {
    if (f.id === "phoneForm") {
      if (!codeSentTo) { codeSentTo = await API.requestPhoneCode(data.phone); return renderAuth(); }
      return finishAuth(await API.verifyPhone(codeSentTo, data.code));
    }
    afterIdentity(await (authTab === "register" ? API.register(data) : API.login(data)));
  } catch (err) { $("#authErr").textContent = err.message; }
});
$("#acctBtn").addEventListener("click", () => { if (user) openAccount(); else { afterAuth = null; openAuth(); } });

const fmtDate = d => new Date(d).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
async function renderAccount() {
  const [me, subs, orders] = await Promise.all([API.me(), API.mySubscriptions(), API.myOrders()]);
  user = me;
  const a = user.address, ini = user.name.split(" ").map(w => w[0]).slice(0, 2).join("").toLocaleUpperCase("tr-TR");
  $("#accountBody").innerHTML = `<div class="acct-head"><div class="avatar">${esc(ini)}</div><div><h2 class="h2 sm">${esc(user.name.toLocaleUpperCase("tr-TR"))}</h2><div class="muted">${fmtDate(user.createdAt)}'den beri üye</div></div></div>
  <div class="acct">
    <div>
      <h3 class="h3">BİLGİLERİM</h3>
      <div class="row"><span>E-posta</span><span>${esc(user.email)}</span></div>
      <div class="row"><span>Telefon</span><span>${esc(user.phone || "—")}</span></div>
      <div class="row"><span>Adres</span><span>${a ? esc(`${a.address}, ${a.district} / ${a.city}`) : "İlk siparişte kaydedilir"}</span></div>
      <button class="btn btn-ghost block" style="margin-top:20px" data-logout>ÇIKIŞ YAP</button>
    </div>
    <div>
      <h3 class="h3">ABONELİKLERİM</h3>
      ${subs.length ? subs.map(s => `<div class="sub-card">
          <div class="st"><span>${s.status === "active" ? "AKTİF" : "DURAKLATILDI"}</span><span>${esc(sub.frequencies.find(f => f.id === s.freq)?.name.toLocaleUpperCase("tr-TR") || "")}</span></div>
          <b>${esc(sub.coffees.find(c => c.id === s.coffee)?.name || s.coffee)}</b>
          <i>${esc(size(s.size)?.label || s.size)} · ${esc(s.grind)} · ${tl(s.monthly)} / ay</i>
          <div class="nx"><span>${s.status === "active" ? "Sonraki ödeme ve teslimat" : "Duraklatıldı, ödeme alınmıyor"}</span><span>${s.status === "active" ? fmtDate(s.nextCharge) : "—"}</span></div></div>
        <div class="sub-acts"><button class="btn btn-ghost" data-sub="${s.id}" data-st="${s.status === "active" ? "paused" : "active"}">${s.status === "active" ? "DURAKLAT" : "DEVAM ET"}</button><button class="btn btn-ghost" data-sub="${s.id}" data-st="cancelled">İPTAL ET</button></div>`).join("")
      : `<p class="muted">Henüz aboneliğin yok.</p><a href="#abonelik" class="btn" data-close style="margin-bottom:20px">ABONELİK BAŞLAT</a>`}
      <h3 class="h3" style="margin-top:12px">SİPARİŞLERİM</h3>
      ${orders.length ? orders.map(o => `<div class="ord"><span><b>${esc(o.no)}</b><i>${fmtDate(o.date)} · ${esc([...(o.subscription ? ["Abonelik başlangıcı"] : []), ...o.items.map(i => `${i.qty}× ${i.name}`)].join(", "))}</i></span><span>${tl(o.total)}</span></div>`).join("") : `<p class="muted">Henüz siparişin yok.</p>`}
    </div>
  </div>`;
}
async function openAccount() { await renderAccount(); open("#accountModal"); }
$("#accountBody").addEventListener("click", async e => {
  if (e.target.closest("[data-logout]")) { await API.logout(); user = null; renderAcctBtn(); close("#accountModal"); toast("Çıkış yapıldı"); return; }
  const b = e.target.closest("[data-sub]");
  if (!b) return;
  if (b.dataset.st === "cancelled" && !confirm("Aboneliğin iptal edilsin mi? Sonraki aylarda ödeme alınmayacak.")) return;
  await API.setSubscriptionStatus(b.dataset.sub, b.dataset.st);
  toast({ paused: "Abonelik duraklatıldı", active: "Abonelik devam ediyor", cancelled: "Abonelik iptal edildi" }[b.dataset.st]);
  renderAccount();
});

// Mobil menü
$("#menuToggle").addEventListener("click", () => { const o = $("#nav").classList.toggle("open"); $("#menuToggle").setAttribute("aria-expanded", o); });
$("#nav").addEventListener("click", e => { if (e.target.tagName === "A") { $("#nav").classList.remove("open"); $("#menuToggle").setAttribute("aria-expanded", "false"); } });

let tt;
function toast(t) { const el = $("#toast"); el.textContent = t; el.hidden = false; clearTimeout(tt); tt = setTimeout(() => el.hidden = true, 2200); }

// Fiyat yuvarlama kendini-kontrolü (konsolda görünür)
console.assert(round10(324) === 320 && round10(1512) === 1510 && round10(345) === 350, "round10");
})();
