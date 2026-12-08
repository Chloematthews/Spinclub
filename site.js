/* ==========================================================================
   SpinClub: shared site behaviour for every page
   Every feature checks its element exists, so one file works on all pages.
   ========================================================================== */
(() => {
  "use strict";

  document.documentElement.classList.remove("no-js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Safe storage (private windows can block it) ---------- */
  const store = {
    get(key) { try { return sessionStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { sessionStorage.setItem(key, value); } catch { /* ignore */ } }
  };

  /* ---------- Analytics: push events to Google Tag Manager ---------- */
  function track(event, params = {}) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...params });
  }

  // Any link or button with data-track="name" sends a cta_click event
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-track]");
    if (el) track("cta_click", { cta_name: el.dataset.track, page_path: location.pathname });
  });

  /* ---------- Mobile navigation ---------- */
  const menuButton = document.querySelector(".menu-toggle");
  const navLinks = document.getElementById("primary-nav");

  if (menuButton && navLinks) {
    const setMenu = (open) => {
      navLinks.classList.toggle("is-open", open);
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      menuButton.textContent = open ? "×" : "☰";
    };
    menuButton.addEventListener("click", () => setMenu(!navLinks.classList.contains("is-open")));
    navLinks.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navLinks.classList.contains("is-open")) { setMenu(false); menuButton.focus(); }
    });
    window.matchMedia("(max-width: 740px)").addEventListener("change", (e) => { if (!e.matches) setMenu(false); });
  }

  /* ---------- Spinning washer (home) ---------- */
  const washer = document.querySelector(".washer");
  const spinBtn = document.querySelector(".spin-btn");
  const display = document.querySelector(".washer-display");

  if (washer && spinBtn) {
    let timer;
    spinBtn.addEventListener("click", () => {
      const fast = !washer.classList.contains("is-fast");
      washer.classList.toggle("is-fast", fast);
      spinBtn.setAttribute("aria-pressed", String(fast));
      spinBtn.textContent = fast ? "Stop the spin" : "Start a spin cycle";
      if (display) display.textContent = fast ? "SPIN 1400" : "READY";
      track("washer_spin", { state: fast ? "start" : "stop" });

      clearTimeout(timer);
      if (fast) {
        timer = setTimeout(() => {         // finishes on its own after 6 seconds
          washer.classList.remove("is-fast");
          spinBtn.setAttribute("aria-pressed", "false");
          spinBtn.textContent = "Start a spin cycle";
          if (display) display.textContent = "DONE ✓";
        }, 6000);
      }
    });
  }

  /* ---------- Plan finder (home) ---------- */
  const finder = document.getElementById("plan-finder");
  if (finder) {
    const range = finder.querySelector("#loads");
    const output = finder.querySelector("#loads-output");
    const household = finder.querySelector("#opt-household");
    const fold = finder.querySelector("#opt-fold");
    const result = document.getElementById("finder-result");
    const planEl = result.querySelector(".finder-plan");
    const priceEl = result.querySelector(".finder-price");
    const whyEl = result.querySelector(".finder-why");
    const cta = result.querySelector(".btn");

    const PLANS = {
      Basic:    { price: "$19/month", credits: 4 },
      Standard: { price: "$39/month", credits: 10 },
      Premium:  { price: "$69/month", credits: 20 },
      Family:   { price: "$99/month", credits: 32 }
    };

    let lastPlan = "";
    const update = () => {
      const perWeek = Number(range.value);
      const perMonth = Math.round(perWeek * 4.3);
      output.textContent = perWeek;

      let plan;
      if (household.checked && perMonth > 10) plan = "Family";
      else if (perMonth <= 4) plan = "Basic";
      else if (perMonth <= 10) plan = "Standard";
      else if (perMonth <= 20) plan = "Premium";
      else plan = "Family";

      const { price, credits } = PLANS[plan];
      planEl.textContent = plan;
      priceEl.textContent = `${price} · ${credits} wash credits`;
      whyEl.textContent = `About ${perMonth} loads a month${household.checked ? " shared across your household" : ""}.` +
        (fold.checked ? " Members also save on wash & fold." : "");
      cta.href = `services.html?plan=${plan}#join`;
      cta.textContent = `Choose ${plan}`;

      if (plan !== lastPlan) {
        result.classList.remove("is-updated");
        void result.offsetWidth;            // restart the pop animation
        result.classList.add("is-updated");
        if (lastPlan) track("plan_finder_result", { plan });
        lastPlan = plan;
      }
    };

    [range, household, fold].forEach((el) => el.addEventListener("input", update));
    update();
  }

  /* ---------- Video (home) ---------- */
  document.querySelectorAll("[data-video]").forEach((wrap) => {
    const video = wrap.querySelector("video");
    const play = wrap.querySelector(".video-play");
    play.addEventListener("click", () => {
      play.hidden = true;
      video.controls = true;
      video.play().catch(() => {});
      track("video_play", { video_title: wrap.dataset.video });
    });
  });

  /* ---------- Store tabs (contact) ---------- */
  const tabs = document.querySelectorAll(".store-tab");
  if (tabs.length) {
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => { select(tab); track("store_select", { store: tab.dataset.store }); });
      tab.addEventListener("keydown", (e) => {
        const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!dir) return;
        const next = tabs[(i + dir + tabs.length) % tabs.length];
        select(next); next.focus();
      });
    });
    // Open a store directly, e.g. contact.html?store=glenelg
    const wanted = new URLSearchParams(location.search).get("store");
    const match = wanted && [...tabs].find((t) => t.dataset.store === wanted);
    if (match) select(match);
  }

  /* ---------- Open / closed badge (Adelaide time) ---------- */
  document.querySelectorAll("[data-open-status]").forEach((badge) => {
    const parts = new Intl.DateTimeFormat("en-AU", {
      timeZone: "Australia/Adelaide", weekday: "short", hour: "numeric", hour12: false
    }).formatToParts(new Date());
    const day = parts.find((p) => p.type === "weekday").value;
    const hour = Number(parts.find((p) => p.type === "hour").value) % 24;
    const [open, close] = day === "Sat" ? [8, 20] : day === "Sun" ? [8, 18] : [7, 21];
    const isOpen = hour >= open && hour < close;
    badge.textContent = isOpen ? "Open now" : "Closed now";
    badge.classList.toggle("is-closed", !isOpen);
  });

  /* ---------- Plan buttons and ?plan= pre-fill the join form ---------- */
  const planSelect = document.getElementById("plan-select");
  if (planSelect) {
    document.querySelectorAll("[data-plan]").forEach((btn) => {
      btn.addEventListener("click", () => {
        planSelect.value = btn.dataset.plan;
        track("select_plan", { plan: btn.dataset.plan });
      });
    });
    const fromUrl = new URLSearchParams(location.search).get("plan");
    if (fromUrl && [...planSelect.options].some((o) => o.value === fromUrl)) planSelect.value = fromUrl;
  }

  /* ---------- Forms (demo: no data leaves the page) ---------- */
  document.querySelectorAll("form[data-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const message = form.querySelector(".form-message");
      message.className = "form-message form-message--success";
      message.textContent = form.dataset.success || "Thanks! We'll be in touch soon.";
      track("generate_lead", { form_name: form.dataset.form });
      form.reset();
    });
  });

  /* ---------- Pop-up offer (home, once per visit) ---------- */
  const popup = document.getElementById("offer-popup");
  if (popup && !store.get("scPopupSeen")) {
    const closeBtn = popup.querySelector(".popup-close");
    let lastFocus;

    const open = () => {
      if (store.get("scPopupSeen") || document.querySelector(".scb-panel:not([hidden])")) return;
      store.set("scPopupSeen", "1");
      lastFocus = document.activeElement;
      popup.hidden = false;
      document.body.style.overflow = "hidden";
      closeBtn.focus();
      track("popup_view", { popup_name: "bonus_credits" });
    };
    const close = (reason) => {
      popup.hidden = true;
      document.body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
      track("popup_close", { popup_name: "bonus_credits", reason });
    };

    closeBtn.addEventListener("click", () => close("close_button"));
    popup.addEventListener("click", (e) => { if (e.target === popup) close("backdrop"); });
    popup.querySelectorAll("[data-popup-dismiss]").forEach((b) => b.addEventListener("click", () => close("no_thanks")));
    popup.querySelectorAll("[data-popup-cta]").forEach((b) => b.addEventListener("click", () => { store.set("scPopupSeen", "1"); }));
    popup.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close("escape");
      if (e.key === "Tab") {                   // keep keyboard focus inside the pop-up
        const items = popup.querySelectorAll("a, button");
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // Show after 12 seconds, or when someone scrolls past half the page
    const timer = setTimeout(open, 12000);
    const onScroll = () => {
      if (window.scrollY > document.body.scrollHeight * 0.5) {
        clearTimeout(timer); open(); window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Scroll reveal ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.15 });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
