// İşletmeye özel TÜM içerik burada. Yeni bir kahve dükkanı için sadece bu dosyayı kopyalayıp düzenleyin.
window.SITE = {
  brand: {
    name: "Karnavale",
    tagline: "kavurucu & kahve evi",
    since: "2019",
    slogan: "Küçük partilerle, haftada iki kez kavruluyor.",
    heroText: "Moda'daki küçük kavurmahanemizden taze çekirdekler kapına gelsin. Tek seferlik al ya da abone ol, her ay otomatik gelsin.",
  },
  // Renkler CSS değişkenlerine aktarılır (bkz. app.js).
  colors: {
    bg: "#F4E8D8",      // parşömen
    surface: "#F8EEDF",
    surface2: "#EFE1CC",
    primary: "#4D1614", // kavrulmuş bordo
    primaryDark: "#3D100F",
    accent: "#C48B3F",  // tarçın
    text: "#2A1A14",
    muted: "#7A5E4E",
  },
  contact: {
    address: "Caferağa Mah. Moda Cad. No: 12, Kadıköy / İstanbul",
    phone: "+90 216 000 00 00",
    email: "merhaba@karnavale.com",
    instagram: "karnavalekahve",
    hours: [["Hafta içi", "07:30 – 20:00"], ["Cumartesi", "08:30 – 21:00"], ["Pazar", "09:00 – 19:00"]],
    mapUrl: "https://maps.google.com/?q=Moda+Kadıköy",
  },
  shipping: { freeOver: 750, fee: 59, note: "Siparişler kavrumdan sonraki 48 saat içinde kargoda." },

  // Web üzerinden satılan paket kahveler. price = 250 g fiyatı (TL).
  beans: [
    { id: "guji", name: "Etiyopya Guji", roast: "AÇIK", region: "Guji", altitude: "2.100 m", process: "Yıkanmış", notes: ["bergamot", "şeftali", "yasemin"], price: 420, label: "#C9A15C", desc: "Çay gibi hafif gövde, çiçeksi bir koku. Filtre demlemeler için ilk tercihimiz." },
    { id: "huila", name: "Kolombiya Huila", roast: "ORTA", region: "Huila", altitude: "1.700 m", process: "Yıkanmış", notes: ["karamel", "kırmızı elma", "portakal"], price: 380, label: "#B5523B", desc: "Tatlı, dengeli ve sulu. Hem espresso hem filtre için." },
    { id: "house", name: "Ev Harmanı", roast: "ORTA", region: "Brezilya + Etiyopya", altitude: "1.200–2.000 m", process: "Natürel", notes: ["kakao", "tarçın", "kuru üzüm"], price: 360, label: "#4D1614", desc: "Bardan çıkan her espresso bu harmanla. Sütle çok iyi anlaşır.", badge: "EN ÇOK SATAN" },
    { id: "cerrado", name: "Brezilya Cerrado", roast: "ORTA-KOYU", region: "Cerrado", altitude: "1.100 m", process: "Natürel", notes: ["fındık", "sütlü çikolata"], price: 340, label: "#6B4A2E", desc: "Yoğun gövde, düşük asidite. Türk kahvesi ve moka pot için." },
    { id: "nyeri", name: "Kenya Nyeri", roast: "AÇIK", region: "Nyeri", altitude: "1.800 m", process: "Yıkanmış", notes: ["frenk üzümü", "greyfurt"], price: 460, label: "#7E2F45", desc: "Parlak, canlı asidite ve uzun bir bitiş.", badge: "YENİ" },
    { id: "antigua", name: "Guatemala Antigua", roast: "ORTA", region: "Antigua", altitude: "1.600 m", process: "Yıkanmış", notes: ["esmer şeker", "badem"], price: 400, label: "#3F5A44", desc: "Volkanik topraktan yumuşak, tatlı bir fincan." },
  ],
  sizes: [{ id: "250", label: "250 g", mult: 1 }, { id: "500", label: "500 g", mult: 1.9 }, { id: "1000", label: "1 kg", mult: 3.6 }],
  grinds: ["Çekirdek", "Espresso", "Filtre", "French Press", "Moka Pot", "Türk"],

  subscription: {
    discount: 0.10,
    perks: ["Her pakette %10 indirim", "Kargo her zaman ücretsiz", "Her ay kartından otomatik çekim", "İstediğin an durdur, atla ya da iptal et"],
    coffees: [
      { id: "house", name: "Ev Harmanı", desc: "Her güne, dengeli ve tatlı", price: 360 },
      { id: "pick", name: "Kavurucunun Seçimi", desc: "Her ay farklı bir tek köken", price: 420 },
      { id: "duo", name: "İkili Keşif", desc: "İki köken, yan yana tadım (2 paket)", price: 760 },
    ],
    // times = ayda kaç teslimat; aylık ücret bununla çarpılır.
    frequencies: [{ id: "1", name: "Ayda 1 teslimat", desc: "Ayın ilk haftası kapında", times: 1 }, { id: "2", name: "Ayda 2 teslimat", desc: "Günde 1–2 fincan içenlere", times: 2 }],
  },

  // Take-away menüsü: SADECE fiyat listesi, online satış yok.
  menuNote: "Take-away siparişler yalnızca dükkanda. Hazır olma süresi ~8 dk.",
  menu: [
    { cat: "Espresso Bazlı", items: [["Espresso", "Ev harmanı · kakao, tarçın", 85], ["Cortado", "Eşit oranda espresso ve süt", 110], ["Flat White", "Çift ristretto, ipeksi süt", 120], ["Latte", "Yumuşak, sütlü bir sabah", 125], ["Karnavale Mocha", "Bitter çikolata, tarçın, espresso", 140, true]] },
    { cat: "Demleme", items: [["V60", "Günün tek kökeni, elde demleme", 135], ["Chemex", "İki kişilik, berrak ve temiz", 210], ["Türk Kahvesi", "Bakır cezvede, közde", 90, true]] },
    { cat: "Soğuk", items: [["Cold Brew", "18 saat soğuk demleme", 130], ["Buzlu Latte", "Espresso, soğuk süt, buz", 135], ["Espresso Tonik", "Tonik, portakal kabuğu", 140]] },
    { cat: "Fırından", items: [["Tarçınlı Rulo", "Her sabah fırından", 95], ["Bademli Kurabiye", "Tereyağlı, tuz çiçekli", 60], ["Muzlu Ekmek", "Ceviz ve esmer şekerle", 85]] },
  ],
  menuExtras: "Büyük boy +30 ₺ · Yulaf / badem süt +20 ₺ · Ekstra shot +20 ₺ · Şurup +15 ₺",
  promo: { tag: "KAMPANYA · HER SALI", title: "Filtre Günü", text: "Dükkanda tüm demleme kahvelerde %20 indirim." },

  story: {
    title: "Kavurmahaneden fincana",
    paragraphs: [
      "Karnavale 2019'da Moda'da, bir kavurma makinesi ve dört masayla açıldı. Bugün hâlâ aynı sokaktayız ve hâlâ her çekirdeği kendimiz kavuruyoruz.",
      "Çiftliğini bildiğimiz, hasadını takip ettiğimiz kahveleri küçük partilerle, haftada iki kez kavuruyoruz. Böylece paketin kapına ulaştığında kahve tam kıvamında oluyor.",
    ],
    stats: [["6", "köken"], ["2×", "haftalık kavrum"], ["48 sa", "içinde kargoda"]],
  },
};
