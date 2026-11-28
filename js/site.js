/*
 * ormsjo.com – litet skript för alla sidor. Sidan fungerar även utan det.
 *  - "Meny"-knappen på smala skärmar (fäller ut och ihop menyn)
 *  - "Tillbaka upp"-knappen (visas när man har skrollat ner)
 *  - Smiley-knapparna i gästboken
 *  - Markeringen av sidan man står på i menyn
 *  - "Visa kartan" på Var ligger (Google-kartan laddas först vid klick)
 * Varje del är en egen funktion; en ny del läggs till på samma sätt.
 *
 * Skriptet laddas i <head> utan defer, så att klassen "js" hinner sättas
 * innan sidan ritas: annars syns hela menyn en kort stund på mobilen innan
 * den fälls ihop. Resten väntar tills sidan är inläst (ready).
 */
(function () {
  "use strict";

  // Talar om för css/main.css att skriptet körs (se 10. Mobil).
  document.documentElement.classList.add("js");

  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  // Meny-knappen: syns bara på smala skärmar (styrs i css/main.css).
  // Menyn öppnas under knappen. Den stängs med knappen, med Esc (fokus
  // går då tillbaka till knappen) eller med ett tryck utanför menyn.
  function initMenuToggle() {
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;
    toggle.hidden = false;
    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }
    function isOpen() {
      return nav.classList.contains("is-open");
    }
    toggle.addEventListener("click", function () {
      setOpen(!isOpen());
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !isOpen()) return;
      setOpen(false);
      toggle.focus();
    });
    document.addEventListener("click", function (e) {
      if (isOpen() && !nav.contains(e.target) && !toggle.contains(e.target))
        setOpen(false);
    });
  }

  // Tillbaka upp: visas när sidan är skrollad mer än 200 px. Ett klick
  // skrollar upp och flyttar fokus till hopplänken överst (id="top"), så
  // att nästa Tab börjar från sidans början.
  function initBackToTop() {
    var link = document.querySelector(".back-to-top");
    var top = document.getElementById("top");
    if (!link) return;
    function update() {
      link.classList.toggle("is-visible", window.pageYOffset > 200);
    }
    window.addEventListener("scroll", update, { passive: true });
    link.addEventListener("click", function (e) {
      if (!top) return;
      e.preventDefault();
      window.scrollTo(0, 0);
      top.focus({ preventScroll: true });
      link.classList.remove("is-visible");
    });
    update();
  }

  // Gästboken: ett klick på en smiley (data-emoji="🙂") lägger till den
  // sist i meddelandet.
  function initEmoji() {
    var text = document.getElementById("gb_text_area");
    if (!text) return;
    document.querySelectorAll("[data-emoji]").forEach(function (button) {
      button.addEventListener("click", function () {
        text.value += button.getAttribute("data-emoji");
        text.focus();
      });
    });
  }

  // Var ligger: Google-kartan laddas först när besökaren klickar på
  // "Visa kartan". Rutan byts då mot kartan (adressen står i data-map-src).
  function initMap() {
    document.querySelectorAll(".map-consent").forEach(function (box) {
      box.querySelector(".map-load").addEventListener("click", function () {
        var map = document.createElement("iframe");
        map.title = "Karta över Västra Ormsjö";
        map.width = 640;
        map.height = 480;
        map.src = box.getAttribute("data-map-src");
        box.replaceWith(map);
      });
    });
  }

  // Markerar sidan man står på i menyn (och i ordlistans bokstavsrad):
  // länken får aria-current="page", och css/main.css ger den en egen stil.
  // Menyn är likadan på alla sidor, så markeringen räknas ut här genom att
  // jämföra adressen (location.pathname) med länkarnas href.
  //  - Adresserna är kodade (%C3%B6 = ö), så båda sidor avkodas först.
  //  - "/historia/nybyggarna", "/historia/nybyggarna/" och
  //    "/historia/nybyggarna.html" räknas som samma sida; stora/små
  //    bokstäver spelar ingen roll (…/dialektord/B = …/dialektord/b).
  //  - Finns ingen exakt träff markeras närmaste överordnade länk med
  //    aria-current="true", t.ex. "Dialektord" på …/dialektord/B och
  //    "Gästbok" på /gästbok/sida/2.
  //  - Länkar i undermenyer som är dolda på sidan räknas inte (Båtolyckan
  //    finns i två undermenyer). Står samma adress både i huvudmenyn och
  //    i undermenyn (t.ex. Förord) markeras undermenyns länk som sidan.
  //  - Har sidan egna sidnummer (gästboken) är det sidnumret som är
  //    "page"; menyns "Gästbok" får då aria-current="true" på alla sidor.
  function initCurrentPage() {
    function norm(p) {
      try {
        p = decodeURIComponent(p);
      } catch (e) {
        /* felkodad adress: jämför som den är */
      }
      p = p.split(/[?#]/)[0].replace(/\/index\.html$/, "/");
      p = p.replace(/\.html$/, "").replace(/\/+$/, "");
      return (p || "/").toLowerCase();
    }
    var here = norm(location.pathname);
    var paged = document.querySelector(".pagination [aria-current='page']");
    // Menyn och bokstavsraden markeras var för sig.
    ["#site-nav", ".letter-index"].forEach(function (selector) {
      var box = document.querySelector(selector);
      if (!box) return;
      var exact = [];
      var parent = null;
      var parentLength = 0;
      box.querySelectorAll("a[href^='/']").forEach(function (a) {
        var sub = a.closest(".submenu");
        if (sub && getComputedStyle(sub).display === "none") return;
        var p = norm(a.getAttribute("href"));
        if (p === here) exact.push(a);
        else if (
          p !== "/" &&
          here.indexOf(p + "/") === 0 &&
          p.length > parentLength
        ) {
          parent = a;
          parentLength = p.length;
        }
      });
      var inSub = exact.filter(function (a) {
        return a.closest(".submenu");
      });
      exact.forEach(function (a) {
        var best = !inSub.length || inSub.indexOf(a) !== -1;
        if (paged && selector === "#site-nav") best = false;
        a.setAttribute("aria-current", best ? "page" : "true");
      });
      if (!exact.length && parent) parent.setAttribute("aria-current", "true");
    });
  }

  ready(function () {
    initCurrentPage();
    initMenuToggle();
    initBackToTop();
    initEmoji();
    initMap();
  });
})();
