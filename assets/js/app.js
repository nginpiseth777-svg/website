/* ==========================================================
   SmartShop – app.js
   - menu bar តែមួយ (ដាក់ក្នុងគ្រប់ទំព័រដោយស្វ័យប្រវត្តិ)
   - កន្លែងទុកទិន្នន័យ (Store) ក្នុង browser
   - បង្ហាញផលិតផល / កន្ត្រក / ទំនាក់ទំនង / ទំព័រទិន្នន័យ
   ========================================================== */
(function () {
  "use strict";

  var DATA = window.SMARTSHOP_DATA || { site: {}, categories: [], products: [] };
  var SITE = DATA.site, CATS = DATA.categories, PRODUCTS = DATA.products;
  var PLACEHOLDER = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#eef0f3"/>' +
    '<text x="200" y="215" font-size="90" text-anchor="middle">🛍️</text></svg>');

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) { n = Number(n) || 0; return "$" + (Number.isInteger(n) ? n : n.toFixed(2)); }
  function byId(id) { return PRODUCTS.find(function (p) { return p.id === Number(id); }); }
  function catOf(id) { return CATS.find(function (c) { return c.id === id; }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function fmtDate(t) { try { return new Date(t).toLocaleString("km-KH"); } catch (e) { return new Date(t).toISOString(); } }
  var page = location.pathname.split("/").pop() || "index.html";

  var toastTimer;
  function toast(msg) {
    var t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  /* ==========================================================
     STORE – កន្លែងទុកទិន្នន័យ (localStorage)
     ទិន្នន័យទាំងអស់ទុកក្នុង browser របស់អ្នកប្រើ ហើយមើលបាននៅទំព័រ data.html
     ========================================================== */
  var PREFIX = "smartshop:";
  var Store = {
    keys: ["cart", "wishlist", "orders", "messages"],
    get: function (key, fallback) {
      try { var raw = localStorage.getItem(PREFIX + key); return raw ? JSON.parse(raw) : fallback; }
      catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
      catch (e) { toast("មិនអាចរក្សាទុកទិន្នន័យបានទេ (browser បិទ storage)"); return false; }
    },
    remove: function (key) { try { localStorage.removeItem(PREFIX + key); } catch (e) {} },
    exportAll: function () {
      var out = { exportedAt: new Date().toISOString() };
      Store.keys.forEach(function (k) { out[k] = Store.get(k, []); });
      return out;
    },
    importAll: function (obj) {
      Store.keys.forEach(function (k) { if (Array.isArray(obj[k])) Store.set(k, obj[k]); });
    }
  };
  window.SmartShopStore = Store;

  /* ---------- session (ពី auth.js) ---------- */
  function currentUser() {
    try { var s = JSON.parse(sessionStorage.getItem("smartshop-demo-session") || "null"); return s && s.username ? s.username : null; }
    catch (e) { return null; }
  }

  /* ---------- cart / wishlist ---------- */
  function cartCount() { return Store.get("cart", []).reduce(function (s, i) { return s + i.qty; }, 0); }
  function addToCart(id, qty) {
    var cart = Store.get("cart", []), it = cart.find(function (i) { return i.id === Number(id); });
    qty = qty || 1;
    if (it) it.qty += qty; else cart.push({ id: Number(id), qty: qty });
    if (Store.set("cart", cart)) { updateBadge(); toast("✔ បានបន្ថែមក្នុងកន្ត្រក"); }
  }
  function toggleWish(id) {
    var w = Store.get("wishlist", []), i = w.indexOf(Number(id));
    if (i >= 0) w.splice(i, 1); else w.push(Number(id));
    Store.set("wishlist", w);
    return i < 0;
  }
  function updateBadge() { $$(".cart-badge").forEach(function (b) { var n = cartCount(); b.textContent = n; b.dataset.count = n; }); }

  /* ==========================================================
     LAYOUT – header (menu bar) + footer
     ========================================================== */
  function link(href, text, extra) {
    var active = (page === href) || (page === "" && href === "index.html");
    return '<a href="' + href + '" class="' + (extra || "") + (active ? " active" : "") + '"' + (active ? ' aria-current="page"' : "") + ">" + text + "</a>";
  }
  function renderHeader() {
    var host = $("#site-header"); if (!host) return;
    var user = currentUser();
    var catLinks = CATS.map(function (c) { return "<li>" + link(c.slug, c.icon + " " + esc(c.name)) + "</li>"; }).join("");
    var catActive = CATS.some(function (c) { return c.slug === page; }) || page === "products.html" || page === "product.html";
    var infoPages = ["about.html", "services.html", "news.html"];
    var infoActive = infoPages.indexOf(page) >= 0;
    host.className = "site-header";
    host.innerHTML =
      '<div class="nav-bar">' +
        '<a class="brand" href="index.html">🛒 SmartShop</a>' +
        '<button class="nav-toggle" type="button" aria-label="បើក/បិទ menu" aria-expanded="false" aria-controls="nav-panel">☰</button>' +
        '<div class="nav-panel" id="nav-panel"><nav aria-label="Main Navigation" style="display:contents"><ul class="nav-menu">' +
          "<li>" + link("index.html", "🏠 ទំព័រដើម", "nav-link") + "</li>" +
          '<li class="dropdown' + (catActive ? " has-active" : "") + '"><button class="dropdown-toggle" type="button" aria-expanded="false">ផលិតផល <span aria-hidden="true">▾</span></button>' +
            '<ul class="dropdown-menu"><li>' + link("products.html", "🛍️ ផលិតផលទាំងអស់") + "</li>" + catLinks + "</ul></li>" +
          '<li class="dropdown' + (infoActive ? " has-active" : "") + '"><button class="dropdown-toggle" type="button" aria-expanded="false">អំពីយើង <span aria-hidden="true">▾</span></button>' +
            '<ul class="dropdown-menu"><li>' + link("about.html", "ℹ️ អំពីក្រុមហ៊ុន") + "</li><li>" + link("services.html", "🛠️ សេវាកម្មរបស់យើង") + "</li><li>" + link("news.html", "📰 ព្រឹត្តិការណ៍ថ្មីៗ") + "</li></ul></li>" +
          "<li>" + link("contact.html", "📞 ទំនាក់ទំនង", "nav-link") + "</li>" +
        "</ul></nav>" +
        '<div class="nav-tools">' +
          link("cart.html", '🛒 កន្ត្រក <span class="badge cart-badge" data-count="0">0</span>', "nav-link cart-link") +
          link("data.html", "🗄️ ទិន្នន័យ", "nav-link") +
          (user
            ? '<span class="user-chip">👤 ' + esc(user) + ' <button type="button" id="logout-btn">ចាកចេញ</button></span>'
            : link("login.html", "ចូលគណនី", "nav-link btn-login")) +
        "</div></div>" +
      "</div>";

    var header = host, toggle = $(".nav-toggle", host);
    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open)); toggle.textContent = open ? "✕" : "☰";
    });
    var drops = $$(".dropdown", host);
    function setOpen(d, v) { d.classList.toggle("is-open", v); $(".dropdown-toggle", d).setAttribute("aria-expanded", String(v)); }
    drops.forEach(function (d) {
      $(".dropdown-toggle", d).addEventListener("click", function (e) {
        e.stopPropagation(); var v = !d.classList.contains("is-open");
        drops.forEach(function (o) { if (o !== d) setOpen(o, false); }); setOpen(d, v);
      });
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".dropdown")) drops.forEach(function (d) { setOpen(d, false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { drops.forEach(function (d) { setOpen(d, false); }); header.classList.remove("nav-open"); } });
    var lo = $("#logout-btn");
    if (lo) lo.addEventListener("click", function () { sessionStorage.removeItem("smartshop-demo-session"); location.href = "index.html"; });
    updateBadge();
  }

  function renderFooter() {
    var host = $("#site-footer"); if (!host) return;
    host.className = "site-footer";
    host.innerHTML =
      '<div class="container"><div class="footer-grid">' +
        "<div><h4>🛒 SmartShop</h4><p>ហាងលក់ទំនិញអនឡាញ ងាយស្រួល និងទាន់សម័យ។</p></div>" +
        "<div><h4>ប្រភេទទំនិញ</h4><ul>" + CATS.slice(0, 5).map(function (c) { return '<li><a href="' + c.slug + '">' + esc(c.name) + "</a></li>"; }).join("") + "</ul></div>" +
        '<div><h4>ព័ត៌មាន</h4><ul><li><a href="about.html">អំពីក្រុមហ៊ុន</a></li><li><a href="services.html">សេវាកម្ម</a></li><li><a href="news.html">ព្រឹត្តិការណ៍</a></li><li><a href="data.html">ទិន្នន័យ</a></li></ul></div>' +
        "<div><h4>ទំនាក់ទំនង</h4><ul><li>📍 " + esc(SITE.address) + '</li><li>📞 <a href="tel:' + esc(SITE.phoneRaw) + '">' + esc(SITE.phone) + '</a></li><li>✉️ <a href="mailto:' + esc(SITE.email) + '">' + esc(SITE.email) + "</a></li></ul></div>" +
      '</div><p class="copyright">© ' + new Date().getFullYear() + " SmartShop. រក្សាសិទ្ធិគ្រប់យ៉ាង។</p></div>";
  }

  /* ==========================================================
     PRODUCT RENDERING
     ========================================================== */
  function productCard(p) {
    var wished = Store.get("wishlist", []).indexOf(p.id) >= 0;
    var c = catOf(p.cat);
    return '<article class="product">' +
      '<a class="thumb" href="product.html?id=' + p.id + '" aria-label="' + esc(p.name) + '"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy" referrerpolicy="no-referrer"></a>' +
      '<div class="product-info"><span class="product-cat">' + (c ? c.icon + " " + esc(c.name) : "") + "</span>" +
      '<h3><a href="product.html?id=' + p.id + '">' + esc(p.name) + "</a></h3>" +
      '<p class="price">' + money(p.price) + "</p>" +
      '<div class="product-actions"><button class="add-to-cart" type="button" data-add="' + p.id + '">🛒 បន្ថែមក្នុងកន្ត្រក</button>' +
      '<button class="wish' + (wished ? " on" : "") + '" type="button" data-wish="' + p.id + '" aria-label="ចូលចិត្ត" aria-pressed="' + wished + '">' + (wished ? "❤️" : "🤍") + "</button></div></div></article>";
  }
  function bindImgFallback(root) {
    $$("img", root || document).forEach(function (img) {
      if (img.dataset.fb) return; img.dataset.fb = "1";
      img.addEventListener("error", function () { img.src = PLACEHOLDER; }, { once: true });
    });
  }
  function bindProductActions(root) {
    (root || document).addEventListener("click", function (e) {
      var a = e.target.closest("[data-add]"); if (a) { addToCart(a.dataset.add); return; }
      var w = e.target.closest("[data-wish]");
      if (w) {
        var on = toggleWish(w.dataset.wish); w.classList.toggle("on", on); w.textContent = on ? "❤️" : "🤍"; w.setAttribute("aria-pressed", String(on));
        toast(on ? "❤️ បានបន្ថែមក្នុងបញ្ជីចូលចិត្ត" : "បានដកចេញពីបញ្ជីចូលចិត្ត");
      }
    });
  }
  function renderGrid(host, list) {
    host.innerHTML = list.length ? list.map(productCard).join("") : '<div class="empty" style="grid-column:1/-1">រកមិនឃើញផលិតផលទេ 🔍</div>';
    bindImgFallback(host);
  }

  /* ---------- pages ---------- */
  function pageHome() {
    var cats = $("#home-categories");
    if (cats) cats.innerHTML = CATS.map(function (c) {
      var n = PRODUCTS.filter(function (p) { return p.cat === c.id; }).length;
      return '<a class="category" href="' + c.slug + '"><span class="ico">' + c.icon + "</span><h3>" + esc(c.name) + "</h3><p>" + n + " ផលិតផល</p></a>";
    }).join("");
    var feat = $("#home-products");
    if (feat) {
      // យកផលិតផលមួយចំនួនពីគ្រប់ប្រភេទ
      var pick = [], per = {};
      PRODUCTS.slice().reverse().forEach(function (p) { per[p.cat] = per[p.cat] || 0; if (per[p.cat] < 2 && pick.length < 12) { per[p.cat]++; pick.push(p); } });
      renderGrid(feat, pick);
    }
  }

  function pageCategory(catId) {
    var c = catOf(catId), host = $("#product-grid"); if (!c || !host) return;
    var list = PRODUCTS.filter(function (p) { return p.cat === catId; });
    var q = $("#search"), sort = $("#sort"), count = $("#result-count");
    function draw() {
      var out = list.filter(function (p) { return !q.value || p.name.toLowerCase().indexOf(q.value.toLowerCase()) >= 0; });
      if (sort.value === "asc") out.sort(function (a, b) { return a.price - b.price; });
      if (sort.value === "desc") out.sort(function (a, b) { return b.price - a.price; });
      count.textContent = "បង្ហាញ " + out.length + " ផលិតផល"; renderGrid(host, out);
    }
    q.addEventListener("input", draw); sort.addEventListener("change", draw); draw();
  }

  function pageProducts() {
    var host = $("#product-grid"), chips = $("#chips"), q = $("#search"), sort = $("#sort"), count = $("#result-count");
    var params = new URLSearchParams(location.search), active = params.get("c") || "all";
    chips.innerHTML = '<button class="chip" data-c="all">ទាំងអស់</button>' + CATS.map(function (c) { return '<button class="chip" data-c="' + c.id + '">' + c.icon + " " + esc(c.name) + "</button>"; }).join("");
    q.value = params.get("q") || "";
    function draw() {
      $$(".chip", chips).forEach(function (b) { b.classList.toggle("active", b.dataset.c === active); });
      var out = PRODUCTS.filter(function (p) {
        return (active === "all" || p.cat === active) && (!q.value || p.name.toLowerCase().indexOf(q.value.toLowerCase()) >= 0);
      });
      if (sort.value === "asc") out.sort(function (a, b) { return a.price - b.price; });
      if (sort.value === "desc") out.sort(function (a, b) { return b.price - a.price; });
      count.textContent = "បង្ហាញ " + out.length + " ផលិតផល"; renderGrid(host, out);
    }
    chips.addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (b) { active = b.dataset.c; draw(); } });
    q.addEventListener("input", draw); sort.addEventListener("change", draw); draw();
  }

  function pageProduct() {
    var host = $("#detail"), p = byId(new URLSearchParams(location.search).get("id"));
    if (!p) { host.innerHTML = '<div class="empty">រកមិនឃើញផលិតផលនេះទេ។ <a class="btn small primary" href="products.html">ត្រឡប់ទៅផលិតផល</a></div>'; return; }
    var c = catOf(p.cat), qty = 1; document.title = p.name + " | SmartShop";
    var bc = $("#crumb"); if (bc) bc.innerHTML = '<a href="index.html">ទំព័រដើម</a> › <a href="' + c.slug + '">' + esc(c.name) + "</a> › " + esc(p.name);
    host.innerHTML = '<div class="big"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" referrerpolicy="no-referrer"></div><div><span class="product-cat">' + c.icon + " " + esc(c.name) +
      "</span><h1>" + esc(p.name) + '</h1><p class="price">' + money(p.price) + '</p><p style="color:var(--muted);margin-bottom:18px">ផលិតផលគុណភាពល្អ ដឹកជញ្ជូនរហ័ស។ ទំនាក់ទំនង ' + esc(SITE.phone) + ' ដើម្បីបញ្ជាទិញ។</p>' +
      '<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center"><div class="qty"><button type="button" id="q-minus" aria-label="ថយ">−</button><span id="q-val">1</span><button type="button" id="q-plus" aria-label="បន្ថែម">+</button></div>' +
      '<button class="btn primary" id="add-detail" type="button">🛒 បន្ថែមក្នុងកន្ត្រក</button><a class="btn ghost" href="cart.html">មើលកន្ត្រក</a></div></div>';
    bindImgFallback(host);
    var minus = $("#q-minus"), plus = $("#q-plus"), val = $("#q-val");
    minus.addEventListener("click", function () { qty = Math.max(1, qty - 1); val.textContent = qty; });
    plus.addEventListener("click", function () { qty = Math.min(99, qty + 1); val.textContent = qty; });
    $("#add-detail").addEventListener("click", function () { addToCart(p.id, qty); });
    var rel = $("#related");
    if (rel) renderGrid(rel, PRODUCTS.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 4));
  }

  function pageCart() {
    var host = $("#cart-body"), form = $("#checkout-form"), status = $("#checkout-status");
    function draw() {
      var cart = Store.get("cart", []).filter(function (i) { return byId(i.id); });
      if (!cart.length) { host.innerHTML = '<div class="empty">កន្ត្រករបស់អ្នកទទេ 🛒<br><br><a class="btn primary" href="products.html">ទៅមើលផលិតផល</a></div>'; form.hidden = true; updateBadge(); return; }
      form.hidden = false;
      var total = 0;
      var rows = cart.map(function (i) {
        var p = byId(i.id), sub = p.price * i.qty; total += sub;
        return '<tr><td><img src="' + esc(p.img) + '" alt="" referrerpolicy="no-referrer"></td><td><a href="product.html?id=' + p.id + '">' + esc(p.name) + "</a></td><td>" + money(p.price) +
          '</td><td><div class="qty"><button type="button" data-dec="' + p.id + '" aria-label="ថយ">−</button><span>' + i.qty + '</span><button type="button" data-inc="' + p.id + '" aria-label="បន្ថែម">+</button></div></td><td>' + money(sub) +
          '</td><td><button class="btn danger small" type="button" data-del="' + p.id + '">លុប</button></td></tr>';
      }).join("");
      host.innerHTML = '<div class="table-wrap"><table><thead><tr><th></th><th>ផលិតផល</th><th>តម្លៃ</th><th>ចំនួន</th><th>សរុបរង</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
        '<div class="cart-summary"><span>សរុប៖ <span style="color:var(--c2)">' + money(total) + '</span></span><button class="btn ghost small" type="button" id="clear-cart">សម្អាតកន្ត្រក</button></div>';
      bindImgFallback(host); updateBadge();
    }
    host.addEventListener("click", function (e) {
      var cart = Store.get("cart", []), t;
      if ((t = e.target.closest("[data-inc]"))) { cart.forEach(function (i) { if (i.id === +t.dataset.inc) i.qty = Math.min(99, i.qty + 1); }); }
      else if ((t = e.target.closest("[data-dec]"))) { cart.forEach(function (i) { if (i.id === +t.dataset.dec) i.qty = Math.max(1, i.qty - 1); }); }
      else if ((t = e.target.closest("[data-del]"))) { cart = cart.filter(function (i) { return i.id !== +t.dataset.del; }); }
      else if (e.target.closest("#clear-cart")) { cart = []; }
      else return;
      Store.set("cart", cart); draw();
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var cart = Store.get("cart", []).filter(function (i) { return byId(i.id); }); if (!cart.length) return;
      var items = cart.map(function (i) { var p = byId(i.id); return { id: p.id, name: p.name, price: p.price, qty: i.qty }; });
      var total = items.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
      var fd = new FormData(form), orders = Store.get("orders", []);
      orders.unshift({ id: "ORD-" + uid().toUpperCase(), date: Date.now(), user: currentUser() || "guest", name: fd.get("name").trim(), phone: fd.get("phone").trim(), address: fd.get("address").trim(), items: items, total: total });
      if (Store.set("orders", orders)) {
        Store.set("cart", []); form.reset(); draw();
        status.className = "form-status ok"; status.textContent = "✔ បានទទួលការបញ្ជាទិញ " + orders[0].id + " ។ អរគុណ! មើលនៅទំព័រ «ទិន្នន័យ»។";
      }
    });
    draw();
  }

  function pageContact() {
    var form = $("#contact-form"), status = $("#contact-status");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form), list = Store.get("messages", []);
      list.unshift({ id: "MSG-" + uid().toUpperCase(), date: Date.now(), name: fd.get("name").trim(), email: fd.get("email").trim(), message: fd.get("message").trim() });
      if (Store.set("messages", list)) { form.reset(); status.className = "form-status ok"; status.textContent = "✔ បានផ្ញើសារ និងរក្សាទុករួចរាល់។ អរគុណ!"; }
    });
  }

  function pageData() {
    var host = $("#data-root");
    function accounts() { try { return JSON.parse(localStorage.getItem("smartshop-demo-accounts-v1") || "[]"); } catch (e) { return []; } }
    function table(head, rows) {
      if (!rows.length) return '<div class="empty">មិនទាន់មានទិន្នន័យ</div>';
      return '<div class="table-wrap"><table><thead><tr>' + head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" + rows.join("") + "</tbody></table></div>";
    }
    function draw() {
      var orders = Store.get("orders", []), msgs = Store.get("messages", []), cart = Store.get("cart", []), wish = Store.get("wishlist", []), accs = accounts();
      host.innerHTML =
        '<div class="note">ℹ️ ទិន្នន័យទាំងនេះរក្សាទុកក្នុង <b>browser របស់អ្នក</b> (localStorage) ប៉ុណ្ណោះ – មិនត្រូវបានផ្ញើទៅ server ទេ។ សូមប្រើប៊ូតុង «ទាញយក» ដើម្បីរក្សាទុកឯកសារបម្រុង។</div>' +
        '<div class="stat-grid"><div class="stat"><b>' + orders.length + "</b><span>ការបញ្ជាទិញ</span></div><div class=\"stat\"><b>" + msgs.length + "</b><span>សារទំនាក់ទំនង</span></div><div class=\"stat\"><b>" + cartCount() + "</b><span>ក្នុងកន្ត្រក</span></div><div class=\"stat\"><b>" + wish.length + "</b><span>ចូលចិត្ត</span></div><div class=\"stat\"><b>" + accs.length + "</b><span>គណនី</span></div></div>" +
        '<div class="row-actions"><button class="btn primary small" id="d-export" type="button">⬇️ ទាញយក JSON</button><label class="btn ghost small" for="d-import" style="cursor:pointer">⬆️ នាំចូល JSON</label><input id="d-import" type="file" accept="application/json" hidden><button class="btn danger small" id="d-clear" type="button">🗑️ លុបទិន្នន័យទាំងអស់</button></div>' +
        '<section class="data-block"><h2>🧾 ការបញ្ជាទិញ</h2>' + table(["លេខ", "កាលបរិច្ឆេទ", "អតិថិជន", "ទូរស័ព្ទ", "ទំនិញ", "សរុប", ""], orders.map(function (o) {
          return "<tr><td>" + esc(o.id) + "</td><td>" + esc(fmtDate(o.date)) + "</td><td>" + esc(o.name) + "<br><small>" + esc(o.address) + "</small></td><td>" + esc(o.phone) + "</td><td>" + o.items.map(function (i) { return esc(i.name) + " ×" + i.qty; }).join("<br>") + "</td><td>" + money(o.total) + '</td><td><button class="btn danger small" data-del-order="' + esc(o.id) + '">លុប</button></td></tr>';
        })) + "</section>" +
        '<section class="data-block"><h2>✉️ សារទំនាក់ទំនង</h2>' + table(["កាលបរិច្ឆេទ", "ឈ្មោះ", "អ៊ីមែល", "សារ", ""], msgs.map(function (m) {
          return "<tr><td>" + esc(fmtDate(m.date)) + "</td><td>" + esc(m.name) + "</td><td>" + esc(m.email) + "</td><td>" + esc(m.message) + '</td><td><button class="btn danger small" data-del-msg="' + esc(m.id) + '">លុប</button></td></tr>';
        })) + "</section>" +
        '<section class="data-block"><h2>❤️ បញ្ជីចូលចិត្ត</h2>' + (wish.length ? '<div class="products">' + wish.map(byId).filter(Boolean).map(productCard).join("") + "</div>" : '<div class="empty">មិនទាន់មានទិន្នន័យ</div>') + "</section>" +
        '<section class="data-block"><h2>👤 គណនី (ឈ្មោះប៉ុណ្ណោះ)</h2>' + table(["ឈ្មោះអ្នកប្រើប្រាស់"], accs.map(function (a) { return "<tr><td>" + esc(a.username) + "</td></tr>"; })) + "</section>";
      bindImgFallback(host);
    }
    host.addEventListener("click", function (e) {
      var t;
      if ((t = e.target.closest("[data-del-order]"))) { Store.set("orders", Store.get("orders", []).filter(function (o) { return o.id !== t.dataset.delOrder; })); draw(); }
      else if ((t = e.target.closest("[data-del-msg]"))) { Store.set("messages", Store.get("messages", []).filter(function (m) { return m.id !== t.dataset.delMsg; })); draw(); }
      else if (e.target.closest("#d-export")) {
        var blob = new Blob([JSON.stringify(Store.exportAll(), null, 2)], { type: "application/json" });
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "smartshop-data.json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
      }
      else if (e.target.closest("#d-clear")) {
        if (confirm("លុបទិន្នន័យទាំងអស់ (កន្ត្រក ការបញ្ជាទិញ សារ ចូលចិត្ត)?")) { Store.keys.forEach(Store.remove); updateBadge(); draw(); toast("បានលុបរួចរាល់"); }
      }
    });
    host.addEventListener("change", function (e) {
      if (e.target.id !== "d-import" || !e.target.files[0]) return;
      var r = new FileReader();
      r.onload = function () { try { Store.importAll(JSON.parse(r.result)); updateBadge(); draw(); toast("✔ នាំចូលរួចរាល់"); } catch (err) { toast("ឯកសារ JSON មិនត្រឹមត្រូវ"); } };
      r.readAsText(e.target.files[0]);
    });
    draw();
  }

  /* ---------- start ---------- */
  function init() {
    renderHeader(); renderFooter(); bindProductActions(document); bindImgFallback(document);
    var type = document.body.dataset.page;
    if (type === "home") pageHome();
    else if (type === "category") pageCategory(document.body.dataset.category);
    else if (type === "products") pageProducts();
    else if (type === "product") pageProduct();
    else if (type === "cart") pageCart();
    else if (type === "contact") pageContact();
    else if (type === "data") pageData();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
