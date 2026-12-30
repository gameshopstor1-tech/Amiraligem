// تخفیف‌ها: شمارهٔ محصول : قیمت جدید (تومان). مثال: const SALES = {55: 99000, 23: 370000};
const SALES = {};

(() => {
  // دسته: [رنگ، شناسهٔ برنامه، نام برای جستجو]
  const CATS = {
    buyaccount:["#8b5cf6"], efootball:["#2563eb","jp.konami.pesam","eFootball"],
    cod:["#f59e0b","com.activision.callofduty.shooter","Call of Duty Mobile"],
    freefire:["#f97316","com.dts.freefireth","Free Fire"], pubg:["#eab308","com.tencent.ig","PUBG Mobile"],
    clash:["#22c55e","com.supercell.magic","Clash of Clans"], clashroyale:["#3b82f6","com.supercell.scroll","Clash Royale"],
    telegram:["#229ed9","ph.telegra.Telegraph","Telegram Messenger"], fcmobile:["#10b981","com.ea.ios.fifaultimate","FC Mobile"],
    roblox:["#335fff","com.roblox.robloxmobile","Roblox"], pesarkhande:["#ec4899"], giftcard:["#ef4444"],
    brawlstars:["#facc15","com.supercell.laser","Brawl Stars"], stumbleguys:["#d946ef","com.kitkagames.fallbuddies","Stumble Guys"],
    dls:["#06b6d4","com.firsttouchgames.story","Dream League Soccer"], plato:["#14b8a6","","Plato"],
    fcpoints:["#059669","com.ea.ios.fifaultimate","FC Mobile"], sitepremium:["#a855f7"],
    minecraft:["#65a30d","com.mojang.minecraftpe","Minecraft"]
  };
  const DRAW = {
    buyaccount:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',
    giftcard:'<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C4 9 7 1 12 9c5-8 8 0 0 0"/>',
    pesarkhande:'<path d="M6 4h12l4 6-10 11L2 10zM2 10h20"/>',
    sitepremium:'<path d="m12 3 3 6 6 1-4.500 4 1 7-5.500-3-5.500 3 1-7L3 10l6-1z"/>'
  };
  const icons = {};
  try { Object.assign(icons, JSON.parse(localStorage.getItem("gsIcons") || "{}")); } catch (e) {}

  const oldLogo = window.productLogoUrl;
  window.productLogoUrl = p => {
    const g = p.game === "buyaccount"
      ? (/eFootball/i.test(p.title) ? "efootball" : /COD|Call of/i.test(p.title) ? "cod" : /Free Fire/i.test(p.title) ? "freefire" : /PUBG/i.test(p.title) ? "pubg" : p.game)
      : p.game;
    return icons[g] || oldLogo(p);
  };

  const tiles = {};
  document.querySelectorAll(".categories button").forEach(b => {
    const g = (b.getAttribute("onclick").match(/'(\w+)'/) || [])[1];
    if (!CATS[g]) return;
    tiles[g] = b;
    b.style.setProperty("--c", CATS[g][0]);
  });
  function paint(g) {
    const b = tiles[g]; if (!b) return;
    const old = b.firstElementChild;
    if (icons[g]) old.outerHTML = `<img class="cat-ico" src="${icons[g]}" alt="">`;
    else old.outerHTML = `<svg class="cat-ico" viewBox="0 0 24 24" aria-hidden="true">${DRAW[g] || '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.500 12.500h5M16 11h.01M18 14h.01"/>'}</svg>`;
  }
  Object.keys(tiles).forEach(paint);

  // آیکون رسمی برنامه‌ها از فروشگاه اپل
  let n = 0;
  function itunes(url, done) {
    const name = "gsCb" + (n++), s = document.createElement("script");
    window[name] = d => { done(d.results || []); s.remove(); };
    s.onerror = () => done([]);
    s.src = url + "&callback=" + name;
    document.head.appendChild(s);
  }
  Object.entries(CATS).forEach(([g, [, id, term]]) => {
    if (!term || icons[g]) return;
    const use = r => {
      if (!r) return;
      icons[g] = r.artworkUrl512 || r.artworkUrl100;
      try { localStorage.setItem("gsIcons", JSON.stringify(icons)); } catch (e) {}
      paint(g); refresh();
    };
    const search = () => itunes("https://itunes.apple.com/search?entity=software&limit=5&term=" + encodeURIComponent(term),
      list => use(list.find(r => r.trackName.toLowerCase().includes(term.split(" ")[0].toLowerCase()))));
    if (id) itunes("https://itunes.apple.com/lookup?bundleId=" + id, list => list[0] ? use(list[0]) : search());
    else search();
  });

  // بخش‌های پرفروش و تخفیف‌دار
  const anchor = document.getElementById("categories");
  anchor.insertAdjacentHTML("beforebegin", ["best:پرفروش‌ترین‌ها", "sale:تخفیف‌دارها"].map(x => {
    const [id, title] = x.split(":");
    return `<section class="section shelf"><div class="container"><div class="section-head"><h2>${title}</h2></div><div class="rail" id="${id}Rail"></div></div></section>`;
  }).join(""));
  const card = p => `<article class="deal" style="--c:${(CATS[p.game] || ["#7c4dff"])[0]}">
    <img class="product-logo" src="${productLogoUrl(p)}" alt=""><b>${p.title}</b>
    ${p.oldPrice ? `<del>${money(p.oldPrice)}</del>` : ""}<strong>${money(p.price)}</strong>
    <button class="btn primary" onclick="addToCart(${p.id})">افزودن به سبد</button></article>`;
  function shelves() {
    const fill = (id, list, empty) => document.getElementById(id).innerHTML = list.length ? list.map(card).join("") : `<p class="empty">${empty}</p>`;
    fill("bestRail", products.filter(p => bestsellerIds.has(p.id)), "پرفروش‌ها به‌زودی معرفی می‌شوند.");
    fill("saleRail", products.filter(p => p.oldPrice), "فعلاً تخفیف فعالی نداریم.");
  }
  const render = window.renderProducts;
  window.renderProducts = () => {
    products.forEach(p => {
      if (p.oldPrice && p.price === p.salePrice) p.price = p.oldPrice;
      delete p.oldPrice; delete p.salePrice;
      const v = SALES[p.id];
      if (v > 0 && p.price > v) { p.oldPrice = p.price; p.price = p.salePrice = v; }
    });
    render(); noEmoji(document.getElementById("productGrid")); shelves();
  };
  function refresh() { window.renderProducts(); }

  const filter = window.filterProducts;
  window.filterProducts = g => {
    filter(g);
    document.getElementById("products").style.setProperty("--c", (CATS[g] || ["#7c4dff"])[0]);
  };

  function noEmoji(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) w.currentNode.nodeValue = w.currentNode.nodeValue.replace(/[\p{Extended_Pictographic}\uFE0F]\s?/gu, "");
  }
  [".header", ".hero", ".support-float"].forEach(s => noEmoji(document.querySelector(s)));
  refresh(); renderCart();
})();

(() => {
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const date = new Intl.DateTimeFormat("fa-IR", {weekday:"long", day:"numeric", month:"long"}).format(new Date());
  document.getElementById("mainContent").insertAdjacentHTML("afterbegin",
    `<div class="notice"><span>تحویل سفارش پس از تأیید پرداخت</span><b>${date}</b></div>`);
  document.body.insertAdjacentHTML("beforeend", `
  <div class="help-box" id="helpBox"><b>پشتیبانی</b>
    <a class="btn primary" href="https://t.me/Amir_Ali_1_8" target="_blank" rel="noopener">گفت‌وگو در تلگرام</a>
    <a class="btn ghost" href="https://t.me/gameshopstoree" target="_blank" rel="noopener">کانال اطلاع‌رسانی</a></div>
  <button class="help" id="helpBtn">${svg('<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 13h3v6H5a1 1 0 0 1-1-1zM20 13h-3v6h2a1 1 0 0 0 1-1z"/>')}پشتیبانی</button>
  <nav class="dock">
    <button class="home" data-a="home">${svg('<path d="m3 11 9-8 9 8M5 10v10h14V10"/>')}خانه</button>
    <button data-a="account">${svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-6 15-6 16 0"/>')}حساب کاربری</button>
    <button class="mid" data-a="track"><i>${svg('<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>')}</i>پیگیری سفارش</button>
    <button data-a="games">${svg('<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10v5M4.500 12.500h5M17 12h.01"/>')}بازی‌ها</button>
    <button data-a="cart">${svg('<path d="M3 4h2l2.500 11h10L20 7H6M9 20h.01M17 20h.01"/>')}سبد خرید</button>
  </nav>`);
  const go = {
    home: () => { showMain(); scrollTo({top:0, behavior:"smooth"}); },
    account: () => openAuth(),
    track: () => showTrack(),
    games: () => { showMain(); document.getElementById("categories").scrollIntoView({behavior:"smooth"}); },
    cart: () => openCart()
  };
  document.querySelector(".dock").onclick = e => { const b = e.target.closest("button"); if (b) go[b.dataset.a](); };
  document.getElementById("helpBtn").onclick = () => document.getElementById("helpBox").classList.toggle("open");
  // دسته‌بندی‌ها بالاتر از پرفروش‌ها
  const cats = document.getElementById("categories");
  document.getElementById("home").after(cats);
})();

// کادر دوتبی: پرفروش‌ترین‌ها و بیشترین تخفیف‌ها
(() => {
  const best = document.getElementById("bestRail").closest("section");
  const sale = document.getElementById("saleRail").closest("section");
  best.querySelector(".section-head").outerHTML = `<div class="tabs">
    <button class="on" data-t="best">پرفروش‌ترین‌ها</button><button data-t="sale">بیشترین تخفیف‌ها</button></div>`;
  const box = best.querySelector(".container");
  const saleRail = document.getElementById("saleRail");
  saleRail.hidden = true;
  box.appendChild(saleRail);
  sale.remove();
  box.querySelector(".tabs").onclick = e => {
    const t = e.target.dataset.t; if (!t) return;
    box.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("on", b.dataset.t === t));
    document.getElementById("bestRail").hidden = t !== "best";
    saleRail.hidden = t !== "sale";
  };
  // مرتب‌سازی تخفیف‌ها از بیشترین درصد و نمایش درصد
  const off = p => Math.round((1 - p.price / p.oldPrice) * 100);
  const render = window.renderProducts;
  window.renderProducts = () => {
    render();
    const list = products.filter(p => p.oldPrice).sort((a, b) => off(b) - off(a));
    if (!list.length) return;
    saleRail.innerHTML = list.map(p => `<article class="deal"><span class="off">${off(p).toLocaleString("fa-IR")}٪ تخفیف</span>
      <img class="product-logo" src="${productLogoUrl(p)}" alt=""><b>${p.title}</b><del>${money(p.oldPrice)}</del><strong>${money(p.price)}</strong>
      <button class="btn primary" onclick="addToCart(${p.id})">افزودن به سبد</button></article>`).join("");
  };
  window.renderProducts();
  document.getElementById("home").after(best);
})();

// ورود امن‌تر، مدیریت تخفیف و پرفروش‌های خودکار
(() => {
  const $ = id => document.getElementById(id);
  const norm = v => String(v || "").replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[\s@]/g, "").toLowerCase();
  const accounts = () => { try { return JSON.parse(localStorage.getItem("gsAccounts") || "[]"); } catch (e) { return []; } };

  // ورود: فقط با شماره/آیدی ثبت‌نام‌شده و کد کاربری
  $("loginName").placeholder = "شماره تلفن یا آیدی تلگرام";
  document.querySelector('label[for="loginName"]').textContent = "شماره تلفن یا آیدی ثبت‌نام‌شده";
  $("loginName").insertAdjacentHTML("afterend", '<label for="loginCode">کد کاربری</label><input id="loginCode" type="text" dir="ltr" autocomplete="off" placeholder="USR-XXXXX-XXXX">');
  window.loginToShop = async () => {
    const contact = norm($("loginName").value), code = $("loginCode").value.trim().toUpperCase(), err = $("loginError");
    if (!contact || !code) { err.textContent = "شماره/آیدی و کد کاربری را وارد کن. اگر حساب نداری ثبت‌نام کن."; return; }
    if (!$("notRobot").checked) { err.textContent = "لطفاً تیک «من ربات نیستم» را بزن."; return; }
    err.textContent = "در حال بررسی...";
    let user = accounts().find(u => u.userCode === code && norm(u.contact) === contact);
    if (!user) {
      const r = (await sbGet("users", "select=*&user_code=eq." + encodeURIComponent(code))).find(r => norm(r.contact) === contact);
      if (r) user = { fullName: r.full_name, name: r.name || r.full_name, contact: r.contact, userCode: r.user_code, isRegistered: true };
    }
    if (!user) { err.textContent = "حسابی با این مشخصات پیدا نشد."; return; }
    setCurrentUser(user); closeAuth(); showToast(`خوش آمدی ${user.name}`);
  };
  const set = window.setCurrentUser;
  window.setCurrentUser = u => {
    set(u);
    if (u && u.isRegistered && !accounts().some(a => a.userCode === u.userCode)) {
      localStorage.setItem("gsAccounts", JSON.stringify([...accounts(), u]));
      setTimeout(() => alert("کد کاربری تو برای ورود بعدی. حتماً ذخیره‌اش کن:\n" + u.userCode), 300);
    }
  };

  // پرفروش‌ها: انتخاب دستی مالک، ذخیره در bestsellers.json
  let top = null;
  const render = window.renderProducts;
  window.renderProducts = () => {
    if (top) bestsellerIds = new Set(top);
    render();
    document.querySelectorAll('#productGrid [onclick^="toggleBestseller"]').forEach(b => b.remove());
    document.querySelectorAll("#productGrid .product").forEach(card => {
      const m = card.querySelector('[onclick^="addToCart("]').getAttribute("onclick").match(/\d+/);
      const p = products.find(x => x.id === +m[0]);
      if (p.oldPrice) card.querySelector(".price").insertAdjacentHTML("beforebegin",
        `<span class="off">تخفیف</span> <del>${money(p.oldPrice)}</del>`);
    });
  };
  // تخفیف‌ها در discounts.json
  $("ownerPriceList").insertAdjacentHTML("beforebegin", `<div class="sale-box"><b>تخفیف و پرفروش</b>
    <select id="saleId">${products.map(p => `<option value="${p.id}">${p.title}</option>`).join("")}</select>
    <input id="salePrice" type="number" inputmode="numeric" placeholder="قیمت با تخفیف (تومان)؛ خالی = حذف تخفیف">
    <input id="saleToken" type="password" autocomplete="off" placeholder="توکن GitHub">
    <button class="btn primary" type="button" id="saleSave">ثبت و انتشار تخفیف</button><button class="btn ghost" type="button" id="bestSave">افزودن / برداشتن برچسب پرفروش</button><small id="saleMsg"></small></div>`);
  $("saleSave").onclick = async () => {
    if (!isOwnerLoggedIn()) return;
    const msg = $("saleMsg"), token = $("saleToken").value.trim(), value = Number($("salePrice").value), id = +$("saleId").value;
    const p = products.find(x => x.id === id), base = p.oldPrice || p.price;
    if (!token) { msg.textContent = "توکن را وارد کن."; return; }
    if (value && (value < 0 || value >= base)) { msg.textContent = `قیمت باید کمتر از ${money(base)} باشد.`; return; }
    const next = { ...SALES };
    if (value) next[id] = Math.round(value); else delete next[id];
    msg.textContent = "در حال انتشار...";
    try {
      const api = `https://api.github.com/repos/${PRICE_REPO_OWNER}/${PRICE_REPO_NAME}/contents/discounts.json`;
      const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" };
      const cur = await fetch(api + "?t=" + Date.now(), { headers });
      if (!cur.ok && cur.status !== 404) throw 0;
      const sha = cur.ok ? (await cur.json()).sha : undefined;
      const res = await fetch(api, { method: "PUT", headers, body: JSON.stringify({ message: "Update discounts", branch: PRICE_REPO_BRANCH, sha, content: btoa(JSON.stringify(next)) }) });
      if (!res.ok) throw 0;
      delete SALES[id]; Object.assign(SALES, next);
      window.renderProducts(); renderCart();
      msg.textContent = "ثبت شد. چند دقیقه دیگر همه مشتریان می‌بینند.";
    } catch (e) { msg.textContent = "انتشار ناموفق بود. توکن و دسترسی Contents را بررسی کن."; }
  };
  $("bestSave").onclick = async () => {
    if (!isOwnerLoggedIn()) return;
    const msg = $("saleMsg"), token = $("saleToken").value.trim(), id = +$("saleId").value;
    if (!token) { msg.textContent = "توکن را وارد کن."; return; }
    const next = new Set(top || bestsellerIds);
    const added = !next.delete(id);
    if (added) next.add(id);
    msg.textContent = "در حال انتشار...";
    try {
      const api = `https://api.github.com/repos/${PRICE_REPO_OWNER}/${PRICE_REPO_NAME}/contents/bestsellers.json`;
      const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" };
      const cur = await fetch(api + "?t=" + Date.now(), { headers });
      if (!cur.ok && cur.status !== 404) throw 0;
      const sha = cur.ok ? (await cur.json()).sha : undefined;
      const res = await fetch(api, { method: "PUT", headers, body: JSON.stringify({ message: "Update bestsellers", branch: PRICE_REPO_BRANCH, sha, content: btoa(JSON.stringify([...next])) }) });
      if (!res.ok) throw 0;
      top = [...next];
      window.renderProducts();
      msg.textContent = added ? "برچسب پرفروش اضافه شد." : "برچسب پرفروش برداشته شد.";
    } catch (e) { msg.textContent = "انتشار ناموفق بود. توکن و دسترسی Contents را بررسی کن."; }
  };
  fetch("./bestsellers.json?v=" + Date.now(), { cache: "no-store" })
    .then(r => r.ok ? r.json() : null).then(d => { if (d) { top = d; window.renderProducts(); } }).catch(() => {});
  // ویرایشگر قیمت باید قیمت اصلی را ببیند، نه قیمت تخفیفی
  ["renderOwnerPrices", "editProductPrice"].forEach(name => {
    const fn = window[name];
    window[name] = (...args) => {
      products.forEach(p => { if (p.oldPrice && p.price === p.salePrice) p.price = p.oldPrice; delete p.oldPrice; });
      fn(...args);
      window.renderProducts();
    };
  });
  fetch("./discounts.json?v=" + Date.now(), { cache: "no-store" })
    .then(r => r.ok ? r.json() : {}).then(d => { Object.assign(SALES, d); window.renderProducts(); renderCart(); }).catch(() => {});
})();

// پرداخت: برچسب پیشنهادی، فیلدهای اجباری و راهنمای خرید
(() => {
  const $ = id => document.getElementById(id);
  document.querySelector('input[name="payMethod"][value="telegram"]').parentElement.querySelector("span")
    .insertAdjacentHTML("afterend", ' <em class="off">پیشنهادی</em>');
  const email = $("orderEmail");
  document.querySelector('label[for="orderEmail"]').textContent = "ایمیل بازی (اجباری)";
  email.insertAdjacentHTML("afterend", '<label for="orderTg">آیدی تلگرام جهت ارتباط (اجباری)</label><input id="orderTg" type="text" dir="ltr" maxlength="33" placeholder="@username">');

  const confirm = window.confirmOrder;
  window.confirmOrder = () => {
    const mail = email.value.trim(), tg = $("orderTg").value.trim();
    if (!mail) { showToast("ایمیل بازی را وارد کن"); email.focus(); return; }
    if (!/^@?\w{5,32}$/.test(tg)) { showToast("آیدی تلگرام را درست وارد کن"); $("orderTg").focus(); return; }
    return confirm();
  };
  const save = window.saveOrderToCloud;
  window.saveOrderToCloud = order => save({ ...order, contact: [order.contact, "تلگرام: @" + $("orderTg").value.trim().replace("@", "")].filter(Boolean).join(" | ") });

  $("contact").insertAdjacentHTML("beforebegin", `<section class="section" id="guide"><div class="container">
  <details class="guide"><summary>راهنمای خرید</summary>
  <p>درود دوست عزیز<br>به راهنمای ثبت سفارش خوش آمدید<br>مراحل ثبت سفارش را با دقت بخوانید</p>
  <ol><li>ابتدا در سایت ثبت‌نام کنید</li>
  <li>در صفحه پرداخت، پرداخت از طریق تلگرام رو بزنید</li>
  <li>فیلدهای اجباری از جمله ایمیل و آیدی تلگرامتون رو وارد کنید</li>
  <li>مبلغ سفارشتون رو با هماهنگی به شماره کارت در صفحه پرداخت واریز کنید</li>
  <li>شناسه رسید رو وارد کنید و سفارشتون رو ثبت کنید و رسید خود را در تلگرام به آیدی پشتیبان (<a href="https://t.me/Amir_Ali_1_8" target="_blank" rel="noopener">@Amir_Ali_1_8</a>) ارسال کنید</li>
  <li>در نهایت شماره سفارشتون رو تحویل پشتیبانی بدهید تا سفارشتون انجام شود</li></ol>
  <p><b>توجه:</b> زمان سفارشات از ۱ دقیقه تا ۴۸ ساعت هست، لطفاً صبور باشید</p></details></div></section>`);
  $("helpBox").querySelector("b").insertAdjacentHTML("afterend", '<button class="btn ghost" type="button" id="guideBtn">راهنمای خرید</button>');
  $("guideBtn").onclick = () => {
    showMain(); $("helpBox").classList.remove("open");
    const d = document.querySelector(".guide"); d.open = true; d.scrollIntoView({behavior:"smooth", block:"center"});
  };
})();
