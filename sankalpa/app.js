
(function () {
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Year
  document.getElementById("yr").textContent = new Date().getFullYear();

  // Header shadow on scroll
  var header = document.getElementById("header");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile nav
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
  });

  // Word-by-word hero heading is animated by CSS on load; nothing to do here.

  // Hero photo slideshow
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var dots = Array.prototype.slice.call(document.querySelectorAll(".slide-dots button"));
  var current = 0, timer = null;
  function show(n) {
    current = (n + slides.length) % slides.length;
    slides.forEach(function (s, i) { s.classList.toggle("active", i === current); });
    dots.forEach(function (d, i) { d.setAttribute("aria-current", i === current ? "true" : "false"); });
  }
  dots.forEach(function (d, i) {
    d.addEventListener("click", function () { show(i); restart(); });
  });
  function restart() { if (timer) clearInterval(timer); if (!reduce) timer = setInterval(function () { show(current + 1); }, 5200); }
  restart();

  // Pointer motion: spotlight, hero card parallax, card tilt, magnetic buttons
  var spot = document.getElementById("spotlight");
  var heroCard = document.getElementById("heroCard");
  if (finePointer && !reduce) {
    var raf = null, px = 0, py = 0;
    window.addEventListener("pointermove", function (e) {
      px = e.clientX; py = e.clientY;
      spot.classList.add("on");
      if (!raf) raf = requestAnimationFrame(function () {
        raf = null;
        spot.style.setProperty("--cx", px + "px");
        spot.style.setProperty("--cy", py + "px");
      });
      var hero = document.getElementById("top").getBoundingClientRect();
      if (py < hero.bottom && heroCard) {
        var nx = (px / window.innerWidth - 0.5), ny = (py / window.innerHeight - 0.5);
        heroCard.style.setProperty("--px", (nx * -14).toFixed(1) + "px");
        heroCard.style.setProperty("--py", (ny * -10).toFixed(1) + "px");
      }
    }, { passive: true });
    window.addEventListener("pointerleave", function () { spot.classList.remove("on"); });

    document.querySelectorAll(".tilt").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        card.style.setProperty("--ry", ((x - 0.5) * 8).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - y) * 6).toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg");
      });
    });

    document.querySelectorAll(".tilt-img").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--ry", ((x - 0.5) * 10).toFixed(2) + "deg");
        el.style.setProperty("--rx", ((0.5 - y) * 8).toFixed(2) + "deg");
      });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg");
      });
    });

    document.querySelectorAll(".magnetic").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left, y = e.clientY - r.top;
        btn.style.setProperty("--bx", x + "px");
        btn.style.setProperty("--by", y + "px");
        btn.style.transform = "translate(" + ((x - r.width / 2) * 0.18).toFixed(1) + "px," + ((y - r.height / 2) * 0.28).toFixed(1) + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });
  }

  // Scroll reveal (content is visible without JS; JS only adds motion)
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  // Count-up stats when they come into view
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (!target || reduce) return;
    var start = performance.now(), dur = 1400;
    function tick(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-IN");
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString("en-IN");
    }
    el.textContent = "0";
    requestAnimationFrame(tick);
  }
  if ("IntersectionObserver" in window && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    document.querySelectorAll("[data-count]").forEach(function (el) { cio.observe(el); });
  }

  // Lightbox for the gallery
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightbox-img");
  var lbCap = document.getElementById("lightbox-caption");
  document.querySelectorAll(".gallery button[data-src]").forEach(function (b) {
    b.addEventListener("click", function () {
      lbImg.src = b.getAttribute("data-src");
      lbImg.alt = b.querySelector("img").alt;
      lbCap.textContent = b.getAttribute("data-label");
      lb.showModal();
    });
  });
  lb.querySelector(".close").addEventListener("click", function () { lb.close(); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });

  // Enquiry form: saves to the admissions sheet (existing Apps Script endpoint)
  var SHEET_ENDPOINT = "REPLACE_WITH_SANKALPA_SHEET_ENDPOINT";
  var WA_NUMBER = "REPLACE_WITH_SANKALPA_WHATSAPP_NUMBER";
  var form = document.getElementById("enquiry-form");
  var status = document.getElementById("form-status");

  function field(id) { return document.getElementById(id).closest(".field"); }
  function check() {
    var ok = true;
    var mobile = form.mobile.value.replace(/[\s-]/g, "");
    function mark(id, bad) { field(id).setAttribute("data-invalid", String(bad)); if (bad) ok = false; }
    mark("f-name", !form.name.value.trim());
    mark("f-mobile", !/^(\+?91)?[6-9]\d{9}$/.test(mobile));
    mark("f-class", !form["class"].value);
    mark("f-program", !form.program.value);
    return ok;
  }
  function message() {
    var v = function (n) { return form[n].value.trim() || "-"; };
    return ["*Sankalpa Educational Institutions enquiry*", "Name: " + v("name"), "Mobile: " + v("mobile"), "School: " + v("school"),
      "Class: " + v("class"), "Program: " + v("program"), "District: " + v("district"),
      "Preferred contact: " + form.contact.value, "Message: " + v("message")].join("\n");
  }
  function openWhatsApp(text) {
    window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  }
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (form.website.value) return;
    if (!check()) {
      status.textContent = "Please fix the highlighted fields.";
      var first = form.querySelector('[data-invalid="true"] input, [data-invalid="true"] select');
      if (first) first.focus();
      return;
    }
    var payload = {
      timestamp: new Date().toISOString(),
      name: form.name.value.trim(),
      phone: form.mobile.value.trim(),
      studentClass: form["class"].value,
      school: form.school.value.trim(),
      program: form.program.value,
      district: form.district.value.trim(),
      preferredContact: form.contact.value,
      message: form.message.value.trim(),
      source: "Sankalpa Educational Institutions website"
    };
    status.textContent = "Submitting enquiry...";
    try {
      await fetch(SHEET_ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
      status.textContent = "Thank you. Your admission enquiry has been submitted.";
      form.reset();
    } catch (err) {
      status.textContent = "We could not submit the form right now. Please call one of the admission numbers.";
    }
  });
  document.getElementById("wa-direct").addEventListener("click", function () {
    openWhatsApp("Hello, I would like to enquire about admissions at Sankalpa Educational Institutions.");
  });
})();
