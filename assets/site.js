/* Portfolio interactions: mobile nav, scroll reveals, footer year. */
(function () {
  "use strict";

  // Mobile nav
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Scroll reveal
  var revealed = document.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealed.forEach(function (el) { el.classList.add("in"); });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealed.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i % 4, 3) * 60 + "ms";
      observer.observe(el);
    });
  }


  // Contact form — posts to FormSubmit (AJAX), shows inline status.
  // First-ever submission emails an activation link to the inbox owner;
  // after it is clicked once, every submission is delivered as mail.
  var form = document.getElementById("contact-form");
  if (form) {
    var statusEl = form.querySelector(".form-status");
    var submitBtn = form.querySelector("button[type=submit]");
    var set_status = function (text, ok) {
      statusEl.textContent = text;
      statusEl.classList.toggle("ok", Boolean(ok));
      statusEl.classList.toggle("err", !ok);
    };
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var botTrap = form.querySelector('[name="_honey"]');
      if (botTrap && botTrap.value) { return; }
      var fields = new FormData(form);
      var data = {};
      fields.forEach(function (value, key) { data[key] = String(value).trim(); });
      if (!data.name || !data.email || !data.message) {
        set_status("All three fields are needed — name, email and message.", false);
        return;
      }
      data._subject = "Portfolio: " + data.name;
      data._template = "table";
      data._captcha = "false";
      submitBtn.disabled = true;
      var original = submitBtn.textContent;
      submitBtn.textContent = "Sending\u2026";
      set_status("Sending\u2026", true);
      fetch("https://formsubmit.co/ajax/johnkoolleshan@gmail.com", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      }).then(function (response) { return response.json(); }).then(function (result) {
        if (result && (result.success === "true" || result.success === true)) {
          set_status("Message sent \u2014 I\u2019ll get back to you within a day.", true);
          form.reset();
        } else {
          throw new Error("rejected");
        }
      }).catch(function () {
        set_status("Couldn\u2019t send just now \u2014 email me directly at johnkoolleshan@gmail.com.", false);
      }).finally(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = original;
      });
    });
  }

  // Footer year
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
