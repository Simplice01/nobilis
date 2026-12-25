/* NOBILIS ACADÉMIE — script commun (maquette v1) */
(function () {
  "use strict";

  /* ===== À CONFIGURER ===== */
  var WHATSAPP_NUMBER = "22941578979";   // format international, sans + ni espaces
  var PIXEL_ID = "1485829026780181";     // pixel Meta ("" pour désactiver)

  var MESSAGES = {
    redaction:      "Bonjour, je souhaite la rédaction complète de mon mémoire.",
    accompagnement: "Bonjour, je souhaite un accompagnement à la rédaction de mon mémoire.",
    correction:     "Bonjour, je souhaite la correction et l'amélioration de mon mémoire.",
    "mise-en-forme":"Bonjour, je souhaite la mise en forme académique de mon mémoire.",
    powerpoint:     "Bonjour, je souhaite un PowerPoint pour ma soutenance.",
    produits:       "Bonjour Nobilis, j'ai une question sur vos guides.",
    general:        "Bonjour Nobilis, je souhaite des informations sur vos services."
  };
  var QUESTIONS = "\n\nNiveau : \nThème : \nDate de dépôt : ";

  /* Pixel Meta */
  if (PIXEL_ID) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID); fbq('track', 'PageView');
  }
  function track(name, data) { if (window.fbq) fbq('track', name, data || {}); }

  function waUrl(text) { return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text); }

  /* Liens WhatsApp : chaque bouton porte data-wa="<service>" */
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    var key = a.getAttribute("data-wa");
    a.href = waUrl((MESSAGES[key] || MESSAGES.general) + (key === "produits" ? "" : QUESTIONS));
    a.target = "_blank"; a.rel = "noopener";
    a.addEventListener("click", function () { track("Contact", { content_name: key }); });
  });

  /* En-tête : ombre au défilement + menu mobile */
  var header = document.querySelector(".site-header");
  var burger = document.querySelector(".burger");
  addEventListener("scroll", function () { header && header.classList.toggle("scrolled", scrollY > 8); }, { passive: true });
  if (burger) {
    burger.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      burger.setAttribute("aria-expanded", String(open));
    });
    document.querySelectorAll(".menu a").forEach(function (a) {
      a.addEventListener("click", function () { document.body.classList.remove("nav-open"); });
    });
  }

  /* Apparition douce des blocs */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  /* Page services : puces + carte visée */
  var chips = document.querySelectorAll(".chip");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      var card = document.querySelector(c.getAttribute("href"));
      if (!card) return;
      card.classList.add("flash"); setTimeout(function () { card.classList.remove("flash"); }, 1500);
    });
  });
  if (chips.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        chips.forEach(function (c) { c.classList.toggle("active", c.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll(".svc").forEach(function (s) { spy.observe(s); });
  }
  var picker = document.querySelector(".picker");
  if (picker) addEventListener("scroll", function () { picker.classList.toggle("stuck", picker.getBoundingClientRect().top <= 77); }, { passive: true });

  /* Captures d'avis : défilement + agrandissement */
  document.querySelectorAll("[data-scroll]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var track_ = document.getElementById(btn.getAttribute("data-target"));
      if (track_) track_.scrollBy({ left: Number(btn.getAttribute("data-scroll")) * track_.clientWidth * 0.85, behavior: "smooth" });
    });
  });
  var lb = document.getElementById("lightbox");
  if (lb) {
    var lbImg = lb.querySelector("img");
    document.querySelectorAll(".shot").forEach(function (s) {
      s.addEventListener("click", function () {
        lbImg.src = s.getAttribute("data-full"); lbImg.alt = s.querySelector("img").alt;
        lb.showModal ? lb.showModal() : window.open(lbImg.src, "_blank");
      });
    });
    lb.querySelector(".close").addEventListener("click", function () { lb.close(); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
  }

  /* Formulaire de contact -> WhatsApp */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var d = new FormData(form);
      var text = [
        "Bonjour Nobilis,", "",
        "Nom : " + d.get("nom"),
        "Service souhaité : " + d.get("service"),
        "Niveau : " + d.get("niveau"),
        "Thème : " + d.get("theme"),
        "Date de dépôt : " + (d.get("depot") || "non précisée"),
        "Détails : " + (d.get("details") || "-")
      ].join("\n");
      track("Contact", { content_name: "formulaire-contact" });
      window.open(waUrl(text), "_blank", "noopener");
    });
  }

  var y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
})();
