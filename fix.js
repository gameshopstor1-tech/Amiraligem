(() => {
  const $ = id => document.getElementById(id);

  // اسلایدر: چهار اسلاید بیشتر و حرکت خودکار
  const slides = document.querySelector(".slides");
  slides.insertAdjacentHTML("beforeend", [["clash","#1f7a32","خرید آفر کلش آف کلنز"],["clashroyale","#1d4fa8","خرید جم کلش رویال"],["fcmobile","#0b7d62","آفرهای FC Mobile"],["roblox","#2b3fb5","خرید روباکس"]]
    .map(([g,c,t]) => `<div class="slide" style="--c:${c}"><div><span class="off">پیشنهاد ویژه</span><h3>${t}</h3><button class="btn primary" data-g="${g}">مشاهده و خرید</button></div><img data-logo="${g}" alt=""></div>`).join(""));
  let index = 0;
  setInterval(() => {
    if (document.hidden || !slides.offsetParent) return;
    index = (index + 1) % slides.children.length;
    const a = slides.children[index].getBoundingClientRect(), b = slides.getBoundingClientRect();
    slides.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, behavior: "smooth" });
  }, 5000);

  // ثبت‌نام و ورود
  const norm = v => String(v || "").trim().toLowerCase();
  const accounts = () => { try { return JSON.parse(localStorage.getItem("gsAccounts") || "[]"); } catch (e) { return []; } };
  const hide = id => $(id).classList.add("hidden");
  window.closeAuth = e => { if (!e || e.target.id === "authModal") hide("authModal"); };
  const openReg = window.openRegister;
  window.openRegister = () => { openReg(); hide("authModal"); };
  $("authModal").querySelector(".modal-card").insertAdjacentHTML("afterbegin", '<button class="close" type="button" onclick="closeAuth()">×</button>');
  const label = (id, text) => { document.querySelector(`label[for="${id}"]`).textContent = text; };
  const field = (id, ph, mode) => { const i = $(id); i.placeholder = ph; i.inputMode = mode; i.required = true; };
  label("loginName", "نام کاربری *"); field("loginName", "نام کاربری", "text");
  label("loginCode", "کد کاربری *"); $("loginCode").required = true;
  label("regFullName", "نام کاربری *"); field("regFullName", "حداقل ۳ حرف", "text");
  label("regContact", "شماره موبایل *"); field("regContact", "09xxxxxxxxx", "tel");
  ["notRobot", "regNotRobot"].forEach(id => $(id).closest("label").style.display = "none");

  const rpc = async (fn, body) => {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: "POST", headers: sbHeaders, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  };
  const done = user => {
    if (!accounts().some(a => a.userCode === user.userCode))
      localStorage.setItem("gsAccounts", JSON.stringify([...accounts(), user]));
    setCurrentUser(user);
  };
  $("regContact").insertAdjacentHTML("afterend", '<label for="regPass">رمز عبور *</label><input id="regPass" type="password" autocomplete="new-password" maxlength="60" placeholder="حداقل ۸ کاراکتر">');
  $("loginCode").type = "password"; $("loginCode").placeholder = "رمز عبور"; $("loginCode").autocomplete = "current-password";
  label("loginCode", "رمز عبور *");

  window.registerUser = async () => {
    const name = $("regFullName").value.trim(), pass = $("regPass").value, err = $("registerError");
    const phone = $("regContact").value.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/\s/g, "");
    if (name.length < 3) { err.textContent = "نام کاربری حداقل ۳ حرف باشد."; return; }
    if (!/^09\d{9}$/.test(phone)) { err.textContent = "شماره موبایل را درست وارد کن (مثل 09123456789)."; return; }
    if (pass.length < 8) { err.textContent = "رمز عبور حداقل ۸ کاراکتر باشد."; return; }
    err.textContent = "در حال ثبت‌نام...";
    try {
      const userCode = generateUserCode();
      const result = await rpc("register_user", { p_name: name, p_phone: phone, p_pass: pass, p_code: userCode });
      if (result === "taken") { err.textContent = "این نام کاربری قبلاً ثبت شده است. نام دیگری بنویس."; return; }
      done({ fullName: name, name, contact: phone, userCode, isRegistered: true });
      err.textContent = ""; $("regPass").value = ""; hide("registerModal"); showToast("ثبت‌نام انجام شد");
    } catch (e) { err.textContent = "ثبت‌نام انجام نشد. کمی بعد دوباره امتحان کن."; }
  };
  window.loginToShop = async () => {
    const name = $("loginName").value.trim(), pass = $("loginCode").value, err = $("loginError");
    if (!name || !pass) { err.textContent = "نام کاربری و رمز عبور هر دو اجباری‌اند."; return; }
    err.textContent = "در حال بررسی...";
    try {
      const [r] = await rpc("login_user", { p_name: name, p_pass: pass });
      if (!r) { err.textContent = "نام کاربری یا رمز اشتباه است، یا ثبت‌نام نکرده‌ای."; return; }
      done({ fullName: r.full_name, name: r.name, contact: r.contact, userCode: r.user_code, isRegistered: true });
      err.textContent = ""; $("loginCode").value = ""; hide("authModal"); showToast(`خوش آمدی ${r.name}`);
    } catch (e) { err.textContent = "ورود انجام نشد. کمی بعد دوباره امتحان کن."; }
  };

  // پنل مالک: تب قیمت‌ها روی تب‌های دیگر باقی نماند
  const tab = window.showOwnerTab;
  window.showOwnerTab = t => { tab(t); $("ownerPricingTab").classList.toggle("hidden", t !== "pricing"); if (t === "pricing") renderOwnerPrices(); };

  // دکمهٔ برداشتن تخفیف
  $("saleSave").insertAdjacentHTML("afterend", '<button class="btn ghost" type="button" id="saleRemove">برداشتن تخفیف این محصول</button>');
  $("saleRemove").onclick = () => {
    if (!SALES[$("saleId").value]) { $("saleMsg").textContent = "این محصول تخفیف ندارد."; return; }
    $("salePrice").value = ""; $("saleToken").value ||= $("githubPriceToken").value; $("saleSave").click();
  };

  // ویرایش قیمت روی کارت محصول هم برای همه منتشر شود
  let token = "";
  window.editProductPrice = async id => {
    if (!isOwnerLoggedIn()) return;
    const p = products.find(x => x.id === Number(id));
    const value = Number(prompt(`قیمت اصلی جدید ${p.title} (تومان):`, p.oldPrice || p.price));
    if (!(value > 0)) return;
    token ||= $("githubPriceToken").value.trim() || (prompt("توکن GitHub (ذخیره نمی‌شود):") || "").trim();
    if (!token) return;
    try {
      const api = `https://api.github.com/repos/${PRICE_REPO_OWNER}/${PRICE_REPO_NAME}/contents/prices.json`;
      const headers = { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" };
      const cur = await fetch(api + "?t=" + Date.now(), { headers, cache: "no-store" });
      if (!cur.ok) throw 0;
      const file = await cur.json(), data = JSON.parse(atob(file.content.replace(/\n/g, "")));
      data.prices[p.id] = Math.round(value); data.updated_at = new Date().toISOString();
      const res = await fetch(api, { method: "PUT", headers, body: JSON.stringify({ message: "Update storefront product prices", branch: PRICE_REPO_BRANCH, sha: file.sha, content: btoa(JSON.stringify(data, null, 2)) }) });
      if (!res.ok) throw 0;
      p.price = Math.round(value); delete p.oldPrice; delete p.salePrice;
      renderProducts(); renderCart();
      showToast("ثبت شد؛ در حال بررسی انتشار..."); confirmLive(Date.parse(data.updated_at));
    } catch (e) { token = ""; showToast("انتشار ناموفق بود؛ توکن را بررسی کن"); }
  };
  // تا وقتی قیمت جدید روی سایت دیده شود بررسی کن
  async function confirmLive(since) {
    for (let i = 0; i < 40; i++) {
      await new Promise(r => setTimeout(r, 15000));
      try {
        const d = await (await fetch("./prices.json?v=" + Date.now(), { cache: "no-store" })).json();
        if (Date.parse(d.updated_at) >= since) return alert("قیمت جدید روی سایت منتشر شد و مشتری‌ها آن را می‌بینند.");
      } catch (e) {}
    }
    alert("بعد از ۱۰ دقیقه هنوز منتشر نشده. تب Actions گیت‌هاب را بررسی کن.");
  }
  const publishAll = window.publishPricesToGitHub;
  window.publishPricesToGitHub = async () => {
    const since = Date.now() - 1000;
    await publishAll();
    if ($("pricePublishStatus").textContent.includes("منتشر شدند")) confirmLive(since);
  };
  // وقتی مشتری به صفحه برمی‌گردد قیمت‌ها تازه شوند
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !isOwnerLoggedIn()) loadSharedPrices(); });

  document.body.insertAdjacentHTML("beforeend", '<button class="fab-guide" type="button">راهنمای<br>خرید</button>');
  document.querySelector(".fab-guide").onclick = () => $("guideBtn").click();
  window.renderProducts();
})();
