(() => {
  const $ = id => document.getElementById(id);
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {menu:'<path d="M4 6h16M4 12h16M4 18h16"/>', bell:'<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',
    cart:'<path d="M3 4h2l2.500 11h10L20 7H6M9 20h.01M17 20h.01"/>', home:'<path d="m3 11 9-8 9 8M5 10v10h14V10"/>',
    grid:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>', heart:'<path d="M12 20S3 15 3 8.500C3 4 9 3 12 7c3-4 9-3 9 1.500C21 15 12 20 12 20z"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-6 15-6 16 0"/>', bolt:'<path d="M13 2 5 14h6l-1 8 9-13h-6z"/>',
    shield:'<path d="M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM9 12l2 2 4-4"/>', chat:'<path d="M4 4h16v12H9l-5 4z"/>', off:'<circle cx="12" cy="12" r="9"/><path d="m9 15 6-6M9 9h.01M15 15h.01"/>'};
  const logo = g => productLogoUrl(products.find(p => p.game === g));
  const open = g => { filterProducts(g); $("products").scrollIntoView({behavior:"smooth"}); };
  const cats = () => $("categories").scrollIntoView({behavior:"smooth"});
  let favs = [], onlyFavs = false;
  try { favs = JSON.parse(localStorage.getItem("gsFavs") || "[]"); } catch (e) {}

  const actions = document.querySelector(".header-actions");
  actions.parentElement.insertAdjacentHTML("afterbegin", `<button class="am-ic" id="amMenuBtn" aria-label="منو">${svg(I.menu)}</button>
    <span class="am-logo">AMIR<b>GEM</b><small>Gaming Shop</small></span>
    <a class="am-ic" href="https://t.me/gameshopstoree" target="_blank" rel="noopener" aria-label="اطلاع‌رسانی">${svg(I.bell)}</a>`);
  actions.querySelector(".cart-btn").classList.add("hidden");
  actions.insertAdjacentHTML("beforebegin", `<button class="am-ic" id="amCart" aria-label="سبد خرید">${svg(I.cart)}<span class="badge" data-count></span></button>`);
  actions.parentElement.insertAdjacentHTML("beforeend", `<div class="am-menu" id="amMenu"><button class="btn ghost" data-m="track">پیگیری سفارش</button><button class="btn ghost" data-m="guide">راهنمای خرید</button></div>`);
  $("amMenuBtn").onclick = () => $("amMenu").classList.toggle("open");
  $("amMenu").onclick = e => { const m = e.target.dataset.m; if (!m) return; $("amMenu").classList.remove("open"); m === "track" ? showTrack() : $("guideBtn").click(); };
  $("amCart").onclick = () => openCart();

  const slides = [["cod","#0f7a4a","خرید سی پی کالاف دیوتی"],["pubg","#8a6d12","خرید یوسی پابجی"],["freefire","#9a3f12","خرید جم فری فایر"],["telegram","#14648f","استارز و پرمیوم تلگرام"]];
  const tiles = [["cod","CP کالاف"],["pubg","UC پابجی"],["freefire","جم فری فایر"],["telegram","تلگرام"],["giftcard","گیفت کارت"],["","همهٔ بازی‌ها"]];
  const head = t => `<h2>${t}<a href="#products">مشاهده همه</a></h2>`;
  $("home").insertAdjacentHTML("afterend", `<div class="am">
    <div class="slides">${slides.map(([g,c,t]) => `<div class="slide" style="--c:${c}"><div><span class="off">پیشنهاد ویژه</span><h3>${t}</h3><button class="btn primary" data-g="${g}">مشاهده و خرید</button></div><img data-logo="${g}" alt=""></div>`).join("")}</div>
    <div class="tiles">${tiles.map(([g,t]) => `<button data-g="${g}">${g && g !== "giftcard" ? `<img data-logo="${g}" alt="">` : `<i>${g ? "GIFT" : "ALL"}</i>`}${t}</button>`).join("")}</div>
    <section>${head("پرفروش‌ترین محصولات")}<div class="row" id="amBest"></div></section>
    <section>${head("تخفیف‌ها")}<div class="row" id="amSale"></div></section>
    <div class="trust">${[["off","تخفیف‌های ویژه"],["bolt","۱ دقیقه تا ۴۸ ساعت"],["shield","پیگیری سفارش"],["chat","پشتیبانی تلگرام"]].map(([i,t]) => `<span>${svg(I[i])}${t}</span>`).join("")}</div></div>`);
  document.querySelector(".am").onclick = e => {
    const h = e.target.closest(".heart");
    if (h) {
      const id = +h.dataset.id; favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
      try { localStorage.setItem("gsFavs", JSON.stringify(favs)); } catch (x) {}
      return paint();
    }
    const b = e.target.closest("[data-g]"); if (b) b.dataset.g ? open(b.dataset.g) : cats();
  };

  const card = (p, tag) => `<article class="pc"><span class="tg">${tag}</span><button class="heart${favs.includes(p.id) ? " on" : ""}" data-id="${p.id}" aria-label="علاقه‌مندی">♥</button>
    <img src="${productLogoUrl(p)}" alt=""><b>${p.title}</b>${p.oldPrice ? `<del>${money(p.oldPrice)}</del>` : ""}<strong>${money(p.price)}</strong><button class="btn" onclick="addToCart(${p.id})">خرید فوری</button></article>`;
  function paint() {
    const fill = (id, list, tag, empty) => $(id).innerHTML = list.length ? list.map(p => card(p, tag(p))).join("") : `<p class="empty">${empty}</p>`;
    fill("amBest", products.filter(p => bestsellerIds.has(p.id)), () => "پرفروش", "پرفروش‌ها به‌زودی معرفی می‌شوند.");
    fill("amSale", products.filter(p => p.oldPrice).sort((a,b) => b.oldPrice/b.price - a.oldPrice/a.price), p => Math.round((1 - p.price/p.oldPrice)*100).toLocaleString("fa-IR") + "٪ تخفیف", "فعلاً تخفیف فعالی نداریم.");
    document.querySelectorAll("[data-logo]").forEach(i => i.src = logo(i.dataset.logo));
  }
  const render = window.renderProducts;
  window.renderProducts = () => {
    render(); paint();
    if (onlyFavs) document.querySelectorAll("#productGrid .product").forEach(c => {
      const id = +c.querySelector('[onclick^="addToCart("]').getAttribute("onclick").match(/\d+/)[0];
      c.hidden = !favs.includes(id);
    });
  };

  const dock = document.querySelector(".dock");
  dock.innerHTML = [["home","خانه"],["grid","دسته‌بندی‌ها"],["cart","سبد خرید"],["heart","علاقه‌مندی‌ها"],["user","حساب کاربری"]]
    .map(([a,t]) => `<button class="${a === "home" ? "home" : ""}" data-a="${a}">${svg(I[a])}${a === "cart" ? '<span class="badge" data-count></span>' : ""}${t}</button>`).join("");
  dock.onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    const a = b.dataset.a;
    if (a === "cart") return openCart();
    if (a === "user") return openAuth();
    showMain(); onlyFavs = a === "heart";
    if (onlyFavs) { if (!favs.length) showToast("هنوز چیزی به علاقه‌مندی‌ها اضافه نکرده‌ای"); open("all"); }
    else { window.renderProducts(); a === "grid" ? cats() : scrollTo({top:0, behavior:"smooth"}); }
  };
  const count = () => document.querySelectorAll("[data-count]").forEach(x => x.textContent = $("cartCount").textContent);
  new MutationObserver(count).observe($("cartCount"), {childList:true, characterData:true, subtree:true});
  count(); window.renderProducts();
})();
