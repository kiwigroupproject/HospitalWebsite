/* Fills hospital details from config.js and runs the menu, text size, vision picture and appointment form. */
(function () {
  var H = window.HOSPITAL || {}, root = document.documentElement;
  root.classList.add("js");
  var all = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var langOf = function (el) { var p = el.closest("[data-lang]"); return p ? p.dataset.lang : "en"; };
  var isGap = function (v) { return v == null || v === "" || /\[[^\]]*\]/.test(v); };
  function get(path, lang) {
    var v = path.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, H);
    return v && typeof v === "object" && "en" in v ? (v[lang] || v.en) : v;
  }
  // Writes text safely and outlines anything still in [brackets].
  function put(el, v) {
    el.textContent = "";
    String(v == null ? "" : v).split(/(\[[^\]]*\])/).forEach(function (part) {
      if (!part) return;
      if (/^\[/.test(part)) {
        var s = document.createElement("span"); s.className = "gap"; s.textContent = part.slice(1, -1); el.appendChild(s);
      } else el.appendChild(document.createTextNode(part));
    });
  }
  var digits = function (v) { return String(v).replace(/[^\d]/g, ""); };
  function intl(v) { var d = digits(v); return d.length === 10 ? "91" + d : d.replace(/^0(?=\d{10}$)/, "91"); }

  var baseTitle = function (t) { return isGap(H.name && H.name.en) ? t : t.replace(/\[[^\]]*\]/, get("name", root.lang)); };
  document.title = baseTitle(document.title);
  all("[data-c]").forEach(function (el) { put(el, get(el.dataset.c, langOf(el))); });

  // Links work once the real number or address is in config.js. Until then they lead to the contact details.
  var makers = {
    tel: function () { return isGap(H.phone) ? "" : "tel:+" + intl(H.phone); },
    sos: function () { var p = H.emergency && H.emergency.phone; return isGap(p) ? "" : "tel:+" + intl(p); },
    wa: function () { return isGap(H.whatsapp) ? "" : "https://wa.me/" + intl(H.whatsapp); },
    mail: function () { return isGap(H.email) ? "" : "mailto:" + H.email; },
    map: function () { return /^https:\/\//.test(H.mapLink || "") ? H.mapLink : ""; }
  };
  all("[data-link]").forEach(function (a) {
    var u = makers[a.dataset.link](); if (!u) return;
    a.href = u;
    // WhatsApp opens beside the site, with a short greeting ready to send
    if (a.dataset.link === "wa") {
      a.href += "?text=" + encodeURIComponent(langOf(a) === "mr" ? "नमस्कार, मी तुमच्या वेबसाइटवरून संपर्क करत आहे." : "Hello, I am contacting you from your website.");
      a.target = "_blank"; a.rel = "noopener";
    }
  });

  all("[data-hours]").forEach(function (t) {
    var l = langOf(t);
    (H.hours || []).forEach(function (h) {
      var r = t.insertRow(), th = document.createElement("th"); th.scope = "row";
      th.textContent = h.days[l] || h.days.en; r.appendChild(th); put(r.insertCell(), h.time[l] || h.time.en);
    });
  });
  all("[data-emergency]").forEach(function (el) {
    var a = H.emergency ? H.emergency.available : null;
    el.hidden = el.dataset.emergency !== String(a);
  });
  all("[data-review]").forEach(function (el) { el.hidden = H.medicalTextApproved === true; });
  all("[data-photo]").forEach(function (el) {
    var d = H.doctors[el.dataset.photo]; if (!d.photo) return;
    var i = new Image(); i.alt = get("doctors." + el.dataset.photo + ".name", langOf(el));
    i.src = (el.dataset.base || "") + d.photo; el.textContent = ""; el.appendChild(i);
  });

  // Menu
  all(".menu").forEach(function (b) {
    var n = b.parentNode.querySelector(".nav"), bar = b.closest(".top");
    function set(o) { b.setAttribute("aria-expanded", o); bar.classList.toggle("open", o); }
    b.addEventListener("click", function () { set(b.getAttribute("aria-expanded") !== "true"); });
    n.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    b.parentNode.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); b.focus(); } });
  });

  // Text size: one button steps through three sizes, remembered on this device
  var SIZES = ["", "text-lg", "text-xl"], now = 0;
  function size(i) {
    now = i; root.classList.remove("text-lg", "text-xl"); if (SIZES[i]) root.classList.add(SIZES[i]);
    all(".size").forEach(function (b) { b.setAttribute("aria-label", b.dataset.names.split(",")[i]); b.dataset.level = i; });
    try { localStorage.setItem("textSize", SIZES[i]); } catch (e) {}
  }
  var saved = ""; try { saved = localStorage.getItem("textSize") || ""; } catch (e) {}
  size(Math.max(0, SIZES.indexOf(saved)));
  all(".size").forEach(function (b) { b.addEventListener("click", function () { size((now + 1) % 3); }); });

  // Clear and affected sight, side by side
  all(".sim").forEach(function (f) {
    var box = f.querySelector(".cmp"), range = f.querySelector("input");
    range.addEventListener("input", function () { box.style.setProperty("--x", range.value + "%"); });
    all("button", f).forEach(function (b) {
      b.addEventListener("click", function () {
        f.dataset.v = b.dataset.v;
        all("button", f).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        f.querySelector("figcaption span").textContent = b.dataset.text;
        f.querySelector(".tagr").textContent = b.textContent;
      });
    });
  });

  // Home page: switch the light model between body and eye
  all(".hero[data-mode]").forEach(function (h) {
    var box = h.querySelector(".scene3d"), touched = false;
    function show(k) {
      h.dataset.mode = k; box.dataset.shape = k; if (box.scene) box.scene.show(k);
      all("[data-show]", h).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.show === k); });
    }
    all("[data-show]", h).forEach(function (b) { b.addEventListener("click", function () { touched = true; show(b.dataset.show); }); });
    // One change on its own, to show that the model does both
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(function () { if (!touched && scrollY < 300) show("eye"); }, 4800);
  });
  all(".pause").forEach(function (b) {
    b.addEventListener("click", function () {
      var p = b.getAttribute("aria-pressed") !== "true", box = b.parentNode.querySelector(".scene3d");
      b.setAttribute("aria-pressed", p); b.textContent = p ? b.dataset.on : b.dataset.off; if (box.scene) box.scene.pause(p);
    });
  });

  // Cataract surgery, step by step
  all(".ops").forEach(function (o) {
    var bs = all("button", o);
    bs.forEach(function (b, i) { b.addEventListener("click", function () { o.dataset.step = i; bs.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }); });
  });

  // The stitch is drawn as the visit journey scrolls into view
  all(".jour").forEach(function (j) {
    var line = j.querySelector(".stitch");
    function go() { var r = j.getBoundingClientRect(); line.style.setProperty("--p", 100 * Math.max(0, Math.min(1, (innerHeight * .95 - r.top) / (innerHeight * .6))) + "%"); }
    addEventListener("scroll", go, { passive: true }); go();
  });

  // Carry the chosen doctor to the form
  function choose(d) { all('form.appt [name="doctor"]').forEach(function (r) { if (r.value === d) r.checked = true; }); }
  all("[data-doctor]").forEach(function (a) {
    a.addEventListener("click", function () {
      choose(a.dataset.doctor); try { sessionStorage.setItem("doctor", a.dataset.doctor); } catch (e) {}
    });
  });
  try { choose(sessionStorage.getItem("doctor")); sessionStorage.removeItem("doctor"); } catch (e) {}

  // Appointment form
  var T = {
    en: { name: "Enter the patient’s name.", phone: "Enter a 10-digit Indian mobile number, such as 98765 43210.", doctor: "Choose a doctor, or “Not sure”.",
      date: "Choose today or a later date.", time: "Choose a time of day.", consent: "Tick the box so the hospital can contact you.",
      title: "Appointment request", f: ["Name", "Phone", "Doctor", "Date", "Time", "Reason"] },
    mr: { name: "रुग्णाचे नाव लिहा.", phone: "10 अंकी भारतीय मोबाइल नंबर लिहा, जसे 98765 43210.", doctor: "डॉक्टर निवडा, किंवा “नक्की माहीत नाही” निवडा.",
      date: "आजची किंवा पुढची तारीख निवडा.", time: "दिवसातील वेळ निवडा.", consent: "रुग्णालयाला तुमच्याशी संपर्क करता यावा म्हणून चौकटीत टिक करा.",
      title: "अपॉइंटमेंटसाठी विनंती", f: ["नाव", "फोन", "डॉक्टर", "तारीख", "वेळ", "कारण"] }
  };
  function today() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  all("form.appt").forEach(function (form) {
    var t = T[langOf(form)], done = form.parentNode.querySelector(".done"), F = form.elements;
    F.date.min = today();
    var mobile = function () { return digits(F.phone.value).replace(/^(0|91)(?=\d{10}$)/, ""); };
    var ok = {
      name: function () { return F.name.value.trim().length > 1; },
      phone: function () { return /^[6-9]\d{9}$/.test(mobile()); },
      doctor: function () { return !!F.doctor.value; },
      date: function () { return F.date.value >= today(); },
      time: function () { return !!F.time.value; },
      consent: function () { return F.consent.checked; }
    };
    function check(k) {
      var good = ok[k](), els = F[k].length && !F[k].options ? Array.prototype.slice.call(F[k]) : [F[k]];
      form.querySelector('[data-err="' + k + '"]').textContent = good ? "" : t[k];
      els.forEach(function (e) { if (good) e.removeAttribute("aria-invalid"); else e.setAttribute("aria-invalid", "true"); });
      return good ? null : els[0];
    }
    form.addEventListener("change", function (e) { if (ok[e.target.name] && form.dataset.tried) check(e.target.name); });
    // Clear an error while the person types, so the page does not jump when they tap the next field
    form.addEventListener("input", function (e) { done.hidden = true; if (form.dataset.tried && ok[e.target.name] && ok[e.target.name]()) check(e.target.name); });
    form.addEventListener("submit", function (e) {
      e.preventDefault(); form.dataset.tried = "1";
      var bad = Object.keys(ok).map(check).filter(Boolean);
      if (bad.length) { bad[0].focus(); return; }
      var pick = form.querySelector('[name="doctor"]:checked').parentNode.textContent.trim();
      var vals = [F.name.value.trim(), "+91 " + mobile(), pick, F.date.value.split("-").reverse().join("/"),
        F.time.options[F.time.selectedIndex].text, F.reason.value.trim()];
      var msg = t.title + "\n" + vals.map(function (v, i) { return v ? t.f[i] + ": " + v : ""; }).filter(Boolean).join("\n");
      done.querySelector("pre").textContent = msg;
      var ready = !isGap(H.whatsapp), link = done.querySelector("[data-send]");
      link.hidden = !ready; done.querySelector("[data-nowa]").hidden = ready;
      done.hidden = false; done.focus();
      if (ready) {
        link.href = "https://wa.me/" + intl(H.whatsapp) + "?text=" + encodeURIComponent(msg);
        window.open(link.href, "_blank", "noopener");
      }
    });
  });

  // Details for Google search. Gaps are left out, so nothing false is published.
  if (!isGap(H.name && H.name.en)) {
    var real = function (v) { return isGap(v) ? undefined : v; }, site = real(H.website);
    var place = { "@context": "https://schema.org", "@type": "Hospital", name: H.name.en, url: site,
      telephone: real(H.phone), email: real(H.email), hasMap: makers.map() || undefined,
      address: isGap(H.address.en) ? undefined : { "@type": "PostalAddress", streetAddress: H.address.en, addressLocality: real(H.city.en), addressCountry: "IN" },
      department: ["surgeon", "eye"].map(function (x) {
        var d = H.doctors[x];
        return isGap(d.name.en) ? null : { "@type": "Physician", name: d.name.en, telephone: real(H.phone),
          description: x === "eye" ? "Ophthalmologist and eye surgeon" : "General surgeon" };
      }).filter(Boolean) };
    var s = document.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(place); document.head.appendChild(s);
    if (site && document.body.dataset.file) {
      [["en", ""], ["mr", "mr/"]].forEach(function (x) {
        var l = document.createElement("link"); l.rel = "alternate"; l.hreflang = x[0]; l.href = site.replace(/\/$/, "") + "/" + x[1] + document.body.dataset.file; document.head.appendChild(l);
      });
    }
  }
})();
