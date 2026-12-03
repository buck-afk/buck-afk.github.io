// Portfolio behavior for Suhit Dhungana.
// Everything here is an enhancement: the page reads and links correctly without it.
(function () {
  "use strict";

  // Lets the stylesheet collapse the navigation on small screens only when JavaScript is running.
  document.documentElement.classList.add("js");

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(!nav.classList.contains("open"));
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false); // close after choosing a section
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Highlight the current section in the navigation ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  function markCurrent(id) {
    navLinks.forEach(function (link) {
      if (link.getAttribute("href") === "#" + id) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) markCurrent(entry.target.id);
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    sections.forEach(function (section) { observer.observe(section); });
  }

  /* ---------- Enlarge a figure ---------- */
  var box = document.getElementById("lightbox");
  var boxImg = box ? box.querySelector("img") : null;
  var boxCaption = box ? box.querySelector(".lb-caption") : null;

  if (box && boxImg && typeof box.showModal === "function") {
    document.querySelectorAll(".zoom").forEach(function (button) {
      button.addEventListener("click", function () {
        var img = button.querySelector("img");
        var caption = button.closest("figure").querySelector("figcaption");
        boxImg.src = img.currentSrc || img.src;
        boxImg.alt = img.alt;
        boxCaption.textContent = caption ? caption.textContent : "";
        box.showModal();
      });
    });
    // Clicking the dark area outside the figure closes it
    box.addEventListener("click", function (event) {
      if (event.target === box) box.close();
    });
  } else {
    // Without <dialog> support the button does nothing, so make it look like plain content
    document.querySelectorAll(".zoom").forEach(function (button) {
      button.style.cursor = "default";
      button.disabled = true;
    });
  }

  /* ---------- Copy the email address ---------- */
  var copyButton = document.querySelector(".copy");
  var copyStatus = document.querySelector(".copy-status");

  function say(message) {
    if (!copyStatus) return;
    copyStatus.textContent = message;
    window.setTimeout(function () { copyStatus.textContent = ""; }, 2500);
  }

  function fallbackCopy(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (error) { ok = false; }
    document.body.removeChild(field);
    return ok;
  }

  if (copyButton) {
    copyButton.addEventListener("click", function () {
      var text = copyButton.getAttribute("data-copy");
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () { say("Copied"); },
          function () { say(fallbackCopy(text) ? "Copied" : "Copy failed. Select the address and copy it."); }
        );
      } else {
        say(fallbackCopy(text) ? "Copied" : "Copy failed. Select the address and copy it.");
      }
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Reminder about placeholders (visible only in the browser console) ---------- */
  var todos = document.querySelectorAll(".todo").length;
  var badLinks = Array.prototype.filter.call(document.querySelectorAll("a[href], button[data-copy]"), function (el) {
    return /YOUR-/.test(el.getAttribute("href") || el.getAttribute("data-copy") || "");
  }).length;
  if (todos || badLinks) {
    console.warn("Portfolio: " + todos + " highlighted placeholder(s) and " + badLinks +
      " link(s) containing YOUR- still need real values before publishing.");
  }
})();
