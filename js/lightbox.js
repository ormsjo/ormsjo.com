/*
 * Bildvisaren: visar stora bilder ovanpå sidan när man klickar på en
 * liten bild.
 *
 * Så här används den i sidorna:
 *   <a href="stor.jpg" data-lb="grupp" title="Bildtext"
 *     ><img src="miniatyr.jpg"
 *   /></a>
 *   - Samma data-lb-värde  = bilderna bläddras som ett galleri
 *                            (pilar + räknare).
 *   - Tomt data-lb=""       = enskild bild, inga pilar.
 *
 * Bildvisaren är en modal dialog: fokus flyttas till Stäng-knappen när den
 * öppnas, Tab stannar inne i den, och när den stängs (Esc, Stäng eller
 * klick på den mörka bakgrunden) går fokus tillbaka till bilden man
 * klickade på.
 *
 * Skriptet behöver inga andra filer än css/lightbox.css. Redigera fritt.
 */
(function () {
  "use strict";

  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    var links = Array.prototype.slice.call(
      document.querySelectorAll("a[data-lb]"),
    );
    if (!links.length) return;

    // Gruppera länkarna. Tomt data-lb blir en egen ensam grupp.
    var groups = {};
    var singletonSeq = 0;
    links.forEach(function (a) {
      var name = a.getAttribute("data-lb");
      if (!name) name = "__single_" + singletonSeq++;
      (groups[name] = groups[name] || []).push(a);
      a._lbGroup = name;
    });

    // Bildvisarens ruta skapas en gång.
    var overlay = document.createElement("div");
    overlay.className = "olb-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Bildvisare");
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML =
      '<button class="olb-close" type="button" aria-label="Stäng">' +
      "&times;</button>" +
      '<button class="olb-prev" type="button" aria-label="Föregående">' +
      "&#8249;</button>" +
      '<button class="olb-next" type="button" aria-label="Nästa">' +
      "&#8250;</button>" +
      '<figure class="olb-figure">' +
      '<img class="olb-img" alt="" />' +
      '<figcaption class="olb-caption"></figcaption>' +
      "</figure>";
    document.body.appendChild(overlay);

    var imgEl = overlay.querySelector(".olb-img");
    var capEl = overlay.querySelector(".olb-caption");
    var prevBtn = overlay.querySelector(".olb-prev");
    var nextBtn = overlay.querySelector(".olb-next");
    var closeBtn = overlay.querySelector(".olb-close");

    var current = []; // aktuell grupp
    var index = 0;
    var opener = null; // länken som öppnade bildvisaren

    function show(i) {
      index = (i + current.length) % current.length;
      var a = current[index];
      imgEl.src = a.getAttribute("href");
      var title = a.getAttribute("title") || "";
      var counter =
        current.length > 1 ? index + 1 + " / " + current.length : "";
      capEl.textContent =
        counter && title ? counter + " — " + title : counter || title;
      capEl.style.display = capEl.textContent ? "" : "none";
      var multi = current.length > 1;
      prevBtn.style.display = multi ? "" : "none";
      nextBtn.style.display = multi ? "" : "none";
      // Förladda grannbilderna för snabbare bläddring.
      if (multi) {
        [1, -1].forEach(function (d) {
          var n = new Image();
          n.src =
            current[(index + d + current.length) % current.length].getAttribute(
              "href",
            );
        });
      }
    }

    function open(a) {
      opener = a;
      current = groups[a._lbGroup];
      overlay.classList.add("olb-open");
      overlay.setAttribute("aria-hidden", "false");
      document.documentElement.style.overflow = "hidden";
      show(current.indexOf(a));
      closeBtn.focus();
    }

    function close() {
      overlay.classList.remove("olb-open");
      overlay.setAttribute("aria-hidden", "true");
      document.documentElement.style.overflow = "";
      imgEl.src = "";
      if (opener) opener.focus();
      opener = null;
    }

    // Tab och Skift+Tab går runt bland knapparna som syns.
    function trapTab(e) {
      var buttons = [closeBtn, prevBtn, nextBtn].filter(function (b) {
        return b.style.display !== "none";
      });
      var i = buttons.indexOf(document.activeElement);
      var step = e.shiftKey ? -1 : 1;
      e.preventDefault();
      buttons[(i + step + buttons.length) % buttons.length].focus();
    }

    function next() {
      show(index + 1);
    }
    function prev() {
      show(index - 1);
    }

    links.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        open(a);
      });
    });

    closeBtn.addEventListener("click", close);
    nextBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      next();
    });
    prevBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      prev();
    });
    // Klick på mörk bakgrund (inte på själva bilden) stänger.
    overlay.addEventListener("click", function (e) {
      if (
        e.target === overlay ||
        e.target === overlay.querySelector(".olb-figure")
      )
        close();
    });

    document.addEventListener("keydown", function (e) {
      if (!overlay.classList.contains("olb-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "Tab") trapTab(e);
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    });
  });
})();
