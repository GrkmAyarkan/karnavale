// Yönetim paneli (sunum modu). İşletmeye özel veri config.js'den gelir.
// shortcut: şifre ve veriler tarayıcıda; gerçek panel ortak servisin /admin uç noktalarına ve sunucu tarafı yetkiye bağlanacak (BACKEND-NOTLARI.md §8).
const S = window.SITE;
const $ = s => document.querySelector(s);
const tl = n => Math.round(n).toLocaleString("tr-TR") + " ₺";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = iso => new Date(iso).toLocaleString("tr-TR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
const day = iso => new Date(iso).toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric" });
const phone = p => p ? API.prettyPhone(p) : "—";
Object.entries(S.colors).forEach(([k, v]) => document.documentElement.style.setProperty("--" + k, v));
document.querySelectorAll("[data-brand-name]").forEach(el => el.textContent = S.brand.name);
document.title = S.brand.name + " · Yönetim Paneli";

const PASSWORD = "karnavale";
const KEY = "admin-demo-v1";
const CARGO = ["yeni", "hazırlanıyor", "kargoda", "teslim edildi", "iptal"];
const TAKE = ["alındı", "hazırlanıyor", "hazır", "teslim edildi"];
const SUB = { active: "aktif", paused: "duraklatıldı", cancelled: "iptal" };

// ---------- Örnek veri ----------
function seed() {
  const ago = h => new Date(Date.now() - h * 3600e3).toISOString();
  const people = [["Elif Yılmaz", "+905321112233", "mobil"], ["Mert Kaya", "+905334445566", "web"], ["Zeynep Demir", "+905427778899", "mobil"], ["Can Öztürk", "+905051234567", "mobil"],
    ["Selin Arslan", "+905369876543", "web"], ["Burak Şahin", "+905442223344", "mobil"], ["Ayşe Koç", "+905553334455", "web"], ["Emre Çelik", "+905306667788", "mobil"]];
  const customers = people.map(([name, ph, channel], i) => ({ id: "c" + i, name, phone: ph, channel, stamps: (i * 4) % 9, createdAt: ago(24 * (20 + i * 11)) }));
  const drinks = S.menu.flatMap(c => c.items);
  const orders = [];
  for (let i = 0; i < 12; i++) {
    const a = S.beans[i % S.beans.length], b = S.beans[(i * 5 + 2) % S.beans.length], sz = S.sizes[i % S.sizes.length];
    const items = [{ name: a.name, size: sz.label, qty: 1 + (i % 2), price: Math.round(a.price * sz.mult) }];
    if (i % 3 === 0) items.push({ name: b.name, size: S.sizes[0].label, qty: 1, price: b.price });
    const sum = items.reduce((t, x) => t + x.qty * x.price, 0);
    orders.push({ no: "#K-" + (1240 - i), kind: "kargo", userId: "c" + (i % 8), channel: customers[i % 8].channel, date: ago(i * 9 + 2), items,
      total: sum + (sum > S.shipping.freeOver ? 0 : S.shipping.fee), status: i < 2 ? "yeni" : i < 4 ? "hazırlanıyor" : i < 6 ? "kargoda" : i === 9 ? "iptal" : "teslim edildi" });
  }
  const opts = ["", "Yulaf süt", "Büyük boy", "Ekstra shot", "Şekersiz"];
  for (let i = 0; i < 6; i++) orders.push(takeaway(drinks, opts, i, ago(i * 0.25 + 0.05), TAKE[Math.min(i, 3)], "c" + ((i * 3) % 8)));
  const subs = [0, 2, 3, 5, 6].map((c, i) => {
    const cof = S.subscription.coffees[i % S.subscription.coffees.length], fr = S.subscription.frequencies[i % 2];
    const d = new Date(); d.setDate(d.getDate() + 3 + i * 5);
    return { id: "s" + i, userId: "c" + c, coffeeName: cof.name, freqName: fr.name, monthly: Math.round(cof.price * fr.times * (1 - S.subscription.discount)), status: i === 3 ? "paused" : "active", nextCharge: d.toISOString().slice(0, 10), createdAt: ago(24 * (15 + i * 20)) };
  });
  const campaigns = [
    { id: "k0", title: S.promo.title, text: S.promo.text, target: "Menü", from: "", to: "", active: true },
    { id: "k1", title: "İlk Ay %25", text: "Yeni abonelere ilk teslimatta %25 indirim.", target: "Abonelik", from: "", to: "", active: true },
    { id: "k2", title: "Hafta Sonu Çift Damga", text: "Cumartesi ve pazar her içecek 2 damga.", target: "Sadakat", from: "", to: "", active: false },
  ];
  return { customers, orders, subs, campaigns, prices: {}, soldOut: {}, webStatus: {}, nextT: 320 };
}
function takeaway(drinks, opts, i, date, status, userId) {
  const d = drinks[(i * 7 + 3) % drinks.length], d2 = drinks[(i * 3 + 1) % drinks.length];
  const items = [{ name: d[0], qty: 1, note: opts[i % opts.length] }];
  if (i % 2) items.push({ name: d2[0], qty: 1, note: "" });
  return { no: "#T-" + (310 - i), kind: "takeaway", userId, channel: "mobil", date, items, pickup: ["Hemen", "15 dk sonra", "30 dk sonra"][i % 3],
    total: items.reduce((t, x) => t + (drinks.find(m => m[0] === x.name)[2] + (x.note ? 20 : 0)) * x.qty, 0), // ekstra seçenek ≈ +20 ₺
    pay: i % 2 ? "Dükkanda" : "Kart", status };
}

let st;
try { st = JSON.parse(localStorage.getItem(KEY)); } catch {}
if (!st || !Array.isArray(st.orders)) st = seed();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };

// Web sitesinde (aynı tarayıcıda) verilen demo siparişleri/üyeler de panele düşer.
function webDb() { try { return JSON.parse(localStorage.getItem("demo-db")) || null; } catch { return null; } }
function data() {
  const w = webDb() || { users: [], orders: [], subs: [] };
  const customers = [...st.customers, ...w.users.map(u => ({ id: u.id, name: u.name, phone: u.phoneVerified ? u.phone : null, channel: "web", stamps: 0, createdAt: u.createdAt, web: true }))];
  const orders = [...st.orders, ...w.orders.map(o => ({ no: o.no, kind: "kargo", userId: o.userId, guest: o.customer?.name, channel: "web", date: o.date, total: o.total, web: true,
    items: [...o.items.map(i => ({ name: i.name, size: (S.sizes.find(s => s.id === i.size) || {}).label || i.size, qty: i.qty, price: i.price })),
      ...(o.subscription ? [{ name: "Abonelik başlatma", qty: 1, price: o.subscription.monthly || 0 }] : [])],
    status: st.webStatus[o.no] || "yeni" }))].sort((a, b) => b.date.localeCompare(a.date));
  const subs = [...st.subs, ...w.subs.map(s => ({ id: s.id, userId: s.userId, coffeeName: (S.subscription.coffees.find(c => c.id === s.coffee) || {}).name || s.coffee,
    freqName: (S.subscription.frequencies.find(f => f.id === s.freq) || {}).name || "", monthly: s.monthly || 0, status: s.status, nextCharge: s.nextCharge, createdAt: s.createdAt, web: true }))];
  return { customers, orders, subs };
}
const who = (d, o) => d.customers.find(c => c.id === o.userId)?.name || o.guest || "Misafir";

// ---------- Görünümler ----------
const TABS = [["ozet", "Özet"], ["siparis", "Siparişler"], ["takeaway", "Take-away"], ["abonelik", "Abonelikler"], ["musteri", "Müşteriler"], ["urun", "Ürünler"], ["kampanya", "Kampanyalar"]];
let tab = "ozet", orderFilter = "hepsi", q = "";
const pill = s => `<span class="pill p-${esc(s).replace(/\s/g, "-")}">${esc(SUB[s] || s)}</span>`;
const itemsText = o => o.items.map(i => `${i.qty}× ${esc(i.name)}${i.size ? " · " + esc(i.size) : ""}${i.note ? " · " + esc(i.note) : ""}`).join("<br>");

const VIEWS = {
  ozet() {
    const d = data(), today = Date.now() - 24 * 3600e3;
    const live = d.orders.filter(o => o.status !== "iptal");
    const ciro = live.filter(o => new Date(o.date) > today).reduce((t, o) => t + o.total, 0);
    const open = d.orders.filter(o => !["teslim edildi", "iptal"].includes(o.status));
    const act = d.subs.filter(s => s.status === "active");
    const sold = {};
    live.forEach(o => o.kind === "kargo" && o.items.forEach(i => sold[i.name] = (sold[i.name] || 0) + i.qty));
    const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return `<div class="kpis">
      ${[["Son 24 saat ciro", tl(ciro)], ["Açık sipariş", open.length], ["Aktif abonelik", act.length], ["Aylık abonelik geliri", tl(act.reduce((t, s) => t + s.monthly, 0))], ["Müşteri", d.customers.length]]
        .map(([k, v]) => `<div class="kpi"><div class="kpi-k">${k}</div><div class="kpi-v">${v}</div></div>`).join("")}
    </div>
    <div class="adm-grid2">
      <section class="panel"><h2 class="h3">SON SİPARİŞLER</h2>
        <ul class="rows">${d.orders.slice(0, 6).map(o => `<li><b>${esc(o.no)}</b><span>${esc(who(d, o))} · ${o.kind === "takeaway" ? "take-away" : "kargo"}</span><span class="r">${tl(o.total)} ${pill(o.status)}</span></li>`).join("")}</ul>
        <button class="link" data-go="siparis">Tüm siparişler →</button></section>
      <section class="panel"><h2 class="h3">EN ÇOK SATAN ÇEKİRDEKLER</h2>
        <ul class="rows">${top.map(([n, c]) => `<li><span>${esc(n)}</span><span class="r"><b>${c}</b> paket</span></li>`).join("") || "<li>Henüz satış yok.</li>"}</ul>
        <p class="adm-hint">Take-away kuyruğunda <b>${d.orders.filter(o => o.kind === "takeaway" && o.status !== "teslim edildi").length}</b> sipariş bekliyor. <button class="link" data-go="takeaway">Barista ekranı →</button></p></section>
    </div>`;
  },
  siparis() {
    const d = data(), list = d.orders.filter(o => o.kind === "kargo" && (orderFilter === "hepsi" || o.status === orderFilter));
    return `<p class="adm-hint">Kargo siparişleri (web + mobil). Web sitesinde bu tarayıcıdan verilen demo siparişler de burada görünür.</p>
    <div class="chips">${["hepsi", ...CARGO].map(s => `<button class="chip ${orderFilter === s ? "on" : ""}" data-filter="${s}">${s}</button>`).join("")}</div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>No</th><th>Tarih</th><th>Müşteri</th><th>Kanal</th><th>Ürünler</th><th>Tutar</th><th>Durum</th></tr></thead><tbody>
    ${list.map(o => `<tr><td><b>${esc(o.no)}</b></td><td>${fmt(o.date)}</td><td>${esc(who(d, o))}</td><td>${o.channel}</td><td>${itemsText(o)}</td><td>${tl(o.total)}</td>
      <td><select data-status="${esc(o.no)}" aria-label="Durum">${CARGO.map(s => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`).join("") || `<tr><td colspan="7">Bu durumda sipariş yok.</td></tr>`}
    </tbody></table></div>`;
  },
  takeaway() {
    const d = data(), list = d.orders.filter(o => o.kind === "takeaway");
    const col = s => `<section class="kcol"><h2 class="h3">${s.toUpperCase()} <span class="cnt">${list.filter(o => o.status === s).length}</span></h2>
      ${list.filter(o => o.status === s).map(o => `<article class="kcard"><div class="kcard-h"><b>${esc(o.no)}</b><span>${fmt(o.date).split(" ").pop()}</span></div>
        <div class="kcard-who">${esc(who(d, o))} · ${esc(o.pickup)} · ${esc(o.pay)}</div><div class="kcard-items">${itemsText(o)}</div>
        <button class="btn ${s === "hazır" ? "btn-gold" : ""} block sm" data-next="${esc(o.no)}">${s === "alındı" ? "HAZIRLAMAYA BAŞLA" : s === "hazırlanıyor" ? "HAZIR" : "TESLİM EDİLDİ"}</button></article>`).join("") || `<p class="adm-hint">Boş.</p>`}</section>`;
    return `<p class="adm-hint">Mobil uygulamadan gelen take-away siparişleri. Durum değişince müşteriye bildirim gider (servis gelince).</p>
      <button class="btn btn-ghost sm" id="fakeT">+ ÖRNEK SİPARİŞ DÜŞÜR</button>
      <div class="kanban">${TAKE.slice(0, 3).map(col).join("")}</div>`;
  },
  abonelik() {
    const d = data();
    return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Müşteri</th><th>Kahve</th><th>Sıklık</th><th>Aylık</th><th>Sonraki çekim</th><th>Durum</th><th></th></tr></thead><tbody>
    ${d.subs.map(s => `<tr><td>${esc(who(d, s))}${s.web ? ' <span class="pill">web</span>' : ""}</td><td>${esc(s.coffeeName)}</td><td>${esc(s.freqName)}</td><td>${tl(s.monthly)}</td>
      <td>${s.status === "active" ? day(s.nextCharge) : "—"}</td><td>${pill(s.status)}</td><td class="acts">
      ${s.status === "active" ? `<button class="chip" data-sub="${esc(s.id)}" data-to="paused">Duraklat</button>` : s.status === "paused" ? `<button class="chip" data-sub="${esc(s.id)}" data-to="active">Devam ettir</button>` : ""}
      ${s.status !== "cancelled" ? `<button class="chip" data-sub="${esc(s.id)}" data-to="cancelled">İptal</button>` : ""}</td></tr>`).join("")}
    </tbody></table></div><p class="adm-hint">Aylık çekim iyzico/PayTR ile otomatik yapılacak; duraklatılan abonelikten çekim yapılmaz.</p>`;
  },
  musteri() {
    return `<div class="field adm-search"><label for="q">ARA (AD VEYA TELEFON)</label><input id="q" value="${esc(q)}" placeholder="ör. Elif ya da 0532"></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ad</th><th>Telefon</th><th>Kanal</th><th>Üyelik</th><th>Sipariş</th><th>Harcama</th><th>Sadakat</th></tr></thead><tbody id="custRows">${custRows()}</tbody></table></div>`;
  },
  urun() {
    const bean = b => { const p = st.prices[b.id] ?? b.price, off = st.soldOut[b.id];
      return `<tr><td><b>${esc(b.name)}</b><br><small>${esc(b.roast)} · ${esc(b.notes.join(", "))}</small></td>
        <td><input class="adm-price" type="number" min="1" value="${p}" data-price="${esc(b.id)}" aria-label="${esc(b.name)} fiyatı"> ₺</td>
        <td><button class="chip ${off ? "" : "on"}" data-stock="${esc(b.id)}">${off ? "Tükendi" : "Satışta"}</button></td></tr>`; };
    const menu = S.menu.map(c => `<tr class="grp"><td colspan="3">${esc(c.cat)}</td></tr>` + c.items.map(([n, , p]) => { const k = "m:" + n, off = st.soldOut[k];
      return `<tr><td>${esc(n)}</td><td>${tl(p)}</td><td><button class="chip ${off ? "" : "on"}" data-stock="${esc(k)}">${off ? "Tükendi" : "Satışta"}</button></td></tr>`; }).join("")).join("");
    return `<div class="adm-grid2">
      <section class="panel"><h2 class="h3">PAKET KAHVELER (250 G FİYATI)</h2><div class="tbl-wrap"><table class="tbl"><tbody>${S.beans.map(bean).join("")}</tbody></table></div></section>
      <section class="panel"><h2 class="h3">TAKE-AWAY MENÜ</h2><div class="tbl-wrap"><table class="tbl"><tbody>${menu}</tbody></table></div></section>
    </div><p class="adm-hint">Sunumda değişiklikler sadece bu panelde saklanır; servis gelince web ve mobil katalogu buradan (GET /catalog) okuyacak.</p>`;
  },
  kampanya() {
    return `<div class="adm-grid2"><div>${st.campaigns.map(k => `<article class="panel camp ${k.active ? "" : "off"}">
        <div class="eyebrow gold">${esc(k.target).toUpperCase()}${k.from || k.to ? " · " + esc(k.from) + " – " + esc(k.to) : ""}</div>
        <h3 class="h3">${esc(k.title)}</h3><p>${esc(k.text)}</p>
        <div class="acts"><button class="chip ${k.active ? "on" : ""}" data-camp="${esc(k.id)}">${k.active ? "Yayında" : "Kapalı"}</button><button class="chip" data-del="${esc(k.id)}">Sil</button></div></article>`).join("")}</div>
      <form class="panel" id="campForm"><h2 class="h3">YENİ KAMPANYA</h2><div class="fields">
        <div class="field full"><label for="ct">BAŞLIK</label><input id="ct" required maxlength="60"></div>
        <div class="field full"><label for="cx">METİN</label><textarea id="cx" rows="3" required maxlength="200"></textarea></div>
        <div class="field full"><label for="cg">HEDEF</label><select id="cg"><option>Menü</option><option>Abonelik</option><option>Sadakat</option><option>Paket kahve</option></select></div>
        <div class="field"><label for="cf">BAŞLANGIÇ</label><input id="cf" type="date"></div>
        <div class="field"><label for="cu">BİTİŞ</label><input id="cu" type="date"></div>
      </div><button class="btn block" style="margin-top:16px">KAMPANYAYI YAYINLA</button></form></div>`;
  },
};
function custRows() {
  const d = data(), s = q.trim().toLocaleLowerCase("tr"), digits = s.replace(/\D/g, "").replace(/^0/, "");
  const list = d.customers.filter(c => !s || c.name.toLocaleLowerCase("tr").includes(s) || (digits && (c.phone || "").includes(digits)));
  return list.map(c => { const os = d.orders.filter(o => o.userId === c.id && o.status !== "iptal");
    return `<tr><td><b>${esc(c.name)}</b></td><td>${phone(c.phone)}</td><td>${c.channel}</td><td>${day(c.createdAt)}</td><td>${os.length}</td><td>${tl(os.reduce((t, o) => t + o.total, 0))}</td>
      <td><span class="stamps" aria-label="${c.stamps} / 9 damga">${"●".repeat(c.stamps)}${"○".repeat(9 - c.stamps)}</span></td></tr>`; }).join("") || `<tr><td colspan="7">Sonuç yok.</td></tr>`;
}

function render() {
  $("#nav").innerHTML = TABS.map(([k, n]) => `<button class="${k === tab ? "on" : ""}" data-go="${k}">${n}</button>`).join("");
  $("#title").textContent = TABS.find(t => t[0] === tab)[1];
  $("#view").innerHTML = VIEWS[tab]();
}
let tt;
const toast = t => { const el = $("#toast"); el.textContent = t; el.hidden = false; clearTimeout(tt); tt = setTimeout(() => el.hidden = true, 2200); };

// ---------- Etkileşimler ----------
function setOrderStatus(no, status) {
  const o = st.orders.find(o => o.no === no);
  if (o) o.status = status; else st.webStatus[no] = status;
  save();
}
function setSub(id, status) {
  const s = st.subs.find(s => s.id === id);
  if (s) { s.status = status; save(); return; }
  // Web sitesinde açılan abonelik: değişiklik sitenin "Hesabım" ekranına da yansısın.
  const w = webDb(), ws = w?.subs.find(s => s.id === id);
  if (ws) { ws.status = status; try { localStorage.setItem("demo-db", JSON.stringify(w)); } catch {} }
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const ds = b.dataset;
  if (ds.go) { tab = ds.go; render(); window.scrollTo(0, 0); }
  else if (ds.filter) { orderFilter = ds.filter; render(); }
  else if (ds.next) { const o = data().orders.find(o => o.no === ds.next); setOrderStatus(ds.next, TAKE[TAKE.indexOf(o.status) + 1]); render(); toast(`${ds.next} → ${TAKE[TAKE.indexOf(o.status) + 1]} (müşteriye bildirim)`); }
  else if (ds.sub) { setSub(ds.sub, ds.to); render(); toast("Abonelik: " + SUB[ds.to]); }
  else if (ds.stock) { st.soldOut[ds.stock] = !st.soldOut[ds.stock]; save(); render(); }
  else if (ds.camp) { const k = st.campaigns.find(k => k.id === ds.camp); k.active = !k.active; save(); render(); }
  else if (ds.del) { if (confirm("Kampanya silinsin mi?")) { st.campaigns = st.campaigns.filter(k => k.id !== ds.del); save(); render(); } }
  else if (b.id === "fakeT") {
    const drinks = S.menu.flatMap(c => c.items), i = st.nextT++;
    st.orders.push(takeaway(drinks, ["", "Yulaf süt", "Büyük boy", "Ekstra shot"], i, new Date().toISOString(), "alındı", "c" + (i % st.customers.length)));
    st.orders.at(-1).no = "#T-" + i; save(); render(); toast("Yeni take-away siparişi geldi");
  }
  else if (b.id === "resetBtn") { if (confirm("Panel örnek verisi baştan oluşturulsun mu?")) { st = seed(); save(); render(); toast("Demo verisi sıfırlandı"); } }
  else if (b.id === "logoutBtn") { try { sessionStorage.removeItem("admin-ok"); } catch {} location.reload(); }
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.status) { setOrderStatus(t.dataset.status, t.value); toast(`${t.dataset.status} → ${t.value}`); }
  else if (t.dataset.price) { const v = Math.round(+t.value); if (v > 0) { st.prices[t.dataset.price] = v; save(); toast("Fiyat güncellendi"); } else t.value = st.prices[t.dataset.price] ?? S.beans.find(b => b.id === t.dataset.price).price; }
});
document.addEventListener("input", e => { if (e.target.id === "q") { q = e.target.value; $("#custRows").innerHTML = custRows(); } });
document.addEventListener("submit", e => {
  e.preventDefault();
  if (e.target.id === "campForm") {
    st.campaigns.unshift({ id: "k" + Date.now().toString(36), title: $("#ct").value.trim(), text: $("#cx").value.trim(), target: $("#cg").value, from: $("#cf").value, to: $("#cu").value, active: true });
    save(); render(); toast("Kampanya yayında (sunum)");
  } else if (e.target.id === "loginForm") {
    if ($("#pw").value === PASSWORD) { try { sessionStorage.setItem("admin-ok", "1"); } catch {} start(); }
    else $("#loginErr").hidden = false;
  }
});
// Başka sekmede web sitesinden sipariş verilince panel kendini yeniler.
window.addEventListener("storage", e => { if (e.key === "demo-db" && !$("#app").hidden && tab !== "musteri") render(); });

function start() { $("#login").hidden = true; $("#app").hidden = false; render(); }
let ok = false; try { ok = sessionStorage.getItem("admin-ok") === "1"; } catch {}
if (ok) start(); else { $("#login").hidden = false; $("#pw").focus(); }
