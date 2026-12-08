/* ==========================================================================
   SpinClub Helper: general enquiry chatbot
   --------------------------------------------------------------------------
   - Rule-based: answers common questions from the content below.
   - Works on GitHub Pages (no server, no API key, no account).
   - Add to every page, just before </body>:
       <script src="chatbot.js" defer></script>
   - Sends anonymous events to Google Tag Manager / GA4 (see trackEvent).
     It never sends what the visitor types, only the topic matched.
   ========================================================================== */
(() => {
  "use strict";

  /* ---------- 1. Settings: update to match your site ---------- */
  const PAGES = {
    services: "services.html",
    about: "about.html",
    contact: "contact.html"
  };

  const EMAIL = "hello@spinclub.example";

  /* Fictional locations for this concept site */
  const STORES = [
    { name: "SpinClub Norwood",  address: "Shop 4, 27 Rosella Street, Norwood SA 5067" },
    { name: "SpinClub Glenelg",  address: "Shop 2, 8 Pelican Walk, Glenelg SA 5045" },
    { name: "SpinClub Prospect", address: "15 Wattle Grove, Prospect SA 5082" }
  ];

  /* ---------- 2. Answers ---------- */
  const link = (href, text) => `<a href="${href}">${text}</a>`;
  const storeList = STORES.map(s => `<li><strong>${s.name}</strong><br>${s.address}</li>`).join("");

  const TOPICS = [
    {
      id: "greeting",
      words: ["hi", "hello", "hey", "g'day", "gday", "good morning", "good afternoon"],
      answer: "Hi there! 👋 I can help with memberships, services, opening hours and locations. What would you like to know?"
    },
    {
      id: "memberships",
      words: ["price", "prices", "pricing", "cost", "costs", "how much", "membership", "memberships", "plan", "plans",
              "basic", "standard", "premium", "family", "subscription", "monthly", "cheap", "fee", "fees"],
      answer: `We have four memberships:
        <ul>
          <li><strong>Basic</strong>: $19/month, 4 wash credits</li>
          <li><strong>Standard</strong>: $39/month, 10 wash credits (most popular)</li>
          <li><strong>Premium</strong>: $69/month, 20 wash credits</li>
          <li><strong>Family</strong>: $99/month, 32 shared wash credits</li>
        </ul>
        ${link(PAGES.services, "Compare all plans →")}`
    },
    {
      id: "services",
      words: ["service", "services", "wash and fold", "wash & fold", "fold", "folding", "drop off", "drop-off",
              "pickup", "pick up", "pick-up", "delivery", "deliver", "self-service", "self service", "dryer", "dryers", "washer", "washers"],
      answer: `We offer three services:
        <ul>
          <li><strong>Self-service laundry</strong>: modern washers and dryers</li>
          <li><strong>Wash, dry &amp; fold</strong>: drop it off, pick it up folded</li>
          <li><strong>Pickup &amp; delivery</strong>: in eligible local areas</li>
        </ul>
        Wash &amp; fold and delivery are add-ons, and members get a discount. ${link(PAGES.services, "See services →")}`
    },
    {
      id: "hours",
      words: ["hour", "hours", "open", "opening", "close", "closing", "closed", "time", "times", "when",
              "weekend", "saturday", "sunday", "today", "tonight", "late"],
      answer: `Our opening hours are:
        <ul>
          <li>Monday – Friday: 7 am – 9 pm</li>
          <li>Saturday: 8 am – 8 pm</li>
          <li>Sunday: 8 am – 6 pm</li>
        </ul>
        Hours can vary by store, so check ${link(PAGES.contact, "our contact page")} before a public holiday.`
    },
    {
      id: "locations",
      words: ["where", "address", "location", "locations", "located", "store", "stores", "find you", "near me",
              "nearest", "directions", "parking", "norwood", "glenelg", "prospect", "adelaide"],
      answer: `You'll find us at three Adelaide stores:<ul>${storeList}</ul>${link(PAGES.contact, "Get directions →")}`
    },
    {
      id: "how_it_works",
      words: ["how does", "how do", "how it works", "sign up", "signup", "join", "joining", "register", "get started", "start", "account"],
      answer: `It's three easy steps:
        <ol>
          <li>Choose the plan that suits your routine.</li>
          <li>Join SpinClub and get your account details.</li>
          <li>Use your monthly credits in-store, or add wash &amp; fold or delivery.</li>
        </ol>
        ${link(PAGES.services + "#join", "Join SpinClub →")}`
    },
    {
      id: "credits",
      words: ["rollover", "roll over", "unused", "left over", "leftover", "expire", "expiry", "credit", "credits"],
      answer: `Each membership comes with monthly wash credits that refresh every month. For rollover rules, please ${link(PAGES.contact, "contact our team")} and we'll explain how it works for your plan.`
    },
    {
      id: "cancel",
      words: ["cancel", "cancellation", "pause", "change plan", "change my plan", "upgrade", "downgrade", "switch plan", "stop"],
      answer: `You can change or cancel your membership through your account or by ${link(PAGES.contact, "contacting us")}. We'll take you through any notice period for your plan.`
    },
    {
      id: "detergent",
      words: ["detergent", "soap", "powder", "softener", "fabric softener", "liquid", "bleach"],
      answer: `No need to bring your own. Every store has free fragrance-free detergent, and you're welcome to use your own if you prefer. ${link(PAGES.about, "Read about our promise →")}`
    },
    {
      id: "contact",
      words: ["contact", "email", "phone", "call", "ring", "talk", "speak", "human", "person", "staff", "help", "complaint", "enquiry", "enquire"],
      answer: `You can reach our team at ${link("mailto:" + EMAIL, EMAIL)}, or use the enquiry form on our ${link(PAGES.contact, "contact page")}.`
    },
    {
      id: "about",
      words: ["about", "who are you", "owner", "owners", "story", "local", "history"],
      answer: `SpinClub is a locally owned Adelaide laundromat with a simple goal: to give you a bit of your week back. ${link(PAGES.about, "Read our story →")}`
    },
    {
      id: "thanks",
      words: ["thanks", "thank you", "thank", "cheers", "ta", "great", "awesome", "perfect"],
      answer: "You're welcome! Anything else I can help with?"
    }
  ];

  const FALLBACK = `Sorry, I'm not sure about that one. Try one of the topics below, or ${link(PAGES.contact, "contact our team")} and we'll get back to you.`;

  const QUICK_REPLIES = [
    { label: "Memberships & prices", topic: "memberships" },
    { label: "Services",             topic: "services" },
    { label: "Opening hours",        topic: "hours" },
    { label: "Locations",            topic: "locations" },
    { label: "Contact us",           topic: "contact" }
  ];

  /* ---------- 3. Matching ---------- */
  const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  function findTopic(text) {
    const input = text.toLowerCase();
    let best = null;
    let bestScore = 0;

    TOPICS.forEach(topic => {
      let score = 0;
      topic.words.forEach(word => {
        const pattern = new RegExp(`(^|[^a-z])${escapeRegex(word)}([^a-z]|$)`);
        if (pattern.test(input)) score += word.includes(" ") ? 2 : 1; // phrases count more
      });
      // Greetings and thanks only win when nothing more specific matched
      if (["greeting", "thanks"].includes(topic.id)) score *= 0.5;
      if (score > bestScore) { best = topic; bestScore = score; }
    });

    return best;
  }

  /* ---------- 4. Analytics (GTM / GA4) ---------- */
  function trackEvent(action, topic) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: "chatbot_interaction",
      chatbot_action: action,          // open | close | question | quick_reply
      chatbot_topic: topic || "none"   // matched topic id, or "unmatched"
    });
  }

  /* ---------- 5. Styles ---------- */
  const css = `
    .scb-launcher {
      position: fixed; right: 20px; bottom: 20px; z-index: 1000;
      display: inline-flex; align-items: center; gap: 10px;
      min-height: 56px; padding: 0 20px 0 16px;
      border: 0; border-radius: 999px;
      background: var(--green, #17684f); color: #fff;
      font: 700 .95rem/1 Inter, system-ui, sans-serif;
      box-shadow: 0 14px 34px rgba(23, 54, 45, .28);
      cursor: pointer; transition: transform .18s ease, background-color .18s ease;
    }
    .scb-launcher:hover { background: var(--green-dark, #10513d); transform: translateY(-2px); }
    .scb-launcher-icon {
      display: grid; place-items: center; width: 32px; height: 32px;
      border-radius: 50%; background: var(--lime, #d6ef79); color: var(--ink, #17362d); font-size: 1.05rem;
    }
    .scb-launcher[aria-expanded="true"] { display: none; }

    .scb-panel {
      position: fixed; right: 20px; bottom: 20px; z-index: 1001;
      display: flex; flex-direction: column;
      width: min(380px, calc(100vw - 32px)); height: min(560px, calc(100vh - 40px));
      overflow: hidden; border-radius: 22px;
      background: #fff; color: var(--ink, #17362d);
      font-family: Inter, system-ui, sans-serif;
      box-shadow: 0 24px 70px rgba(23, 54, 45, .28);
      transform-origin: bottom right;
      animation: scb-pop .22s ease-out;
    }
    .scb-panel[hidden] { display: none; }
    @keyframes scb-pop { from { opacity: 0; transform: scale(.92) translateY(10px); } to { opacity: 1; transform: none; } }

    .scb-head {
      display: flex; align-items: center; gap: 12px; padding: 16px 18px;
      background: var(--green, #17684f); color: #fff;
    }
    .scb-avatar {
      display: grid; place-items: center; flex: none; width: 40px; height: 40px;
      border-radius: 50%; background: var(--lime, #d6ef79); color: var(--ink, #17362d); font-size: 1.2rem;
    }
    .scb-title { margin: 0; color: #fff; font-size: 1rem; font-weight: 800; letter-spacing: -.02em; }
    .scb-status { margin: 0; color: rgba(255,255,255,.78); font-size: .78rem; }
    .scb-status::before {
      content: ""; display: inline-block; width: 7px; height: 7px; margin-right: 6px;
      border-radius: 50%; background: var(--lime, #d6ef79); vertical-align: 1px;
    }
    .scb-close {
      margin-left: auto; width: 36px; height: 36px; border: 0; border-radius: 50%;
      background: rgba(255,255,255,.14); color: #fff; font-size: 1.3rem; cursor: pointer;
    }
    .scb-close:hover { background: rgba(255,255,255,.26); }

    .scb-log {
      flex: 1; overflow-y: auto; padding: 18px 16px 8px;
      background: var(--cream, #f6f7f1); scroll-behavior: smooth;
    }
    .scb-msg {
      max-width: 86%; margin: 0 0 10px; padding: 11px 14px;
      border-radius: 18px; font-size: .9rem; line-height: 1.5;
      animation: scb-in .2s ease-out;
    }
    @keyframes scb-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    .scb-msg--bot { border-bottom-left-radius: 6px; background: #fff; box-shadow: 0 4px 14px rgba(23,54,45,.06); }
    .scb-msg--user { margin-left: auto; border-bottom-right-radius: 6px; background: var(--green, #17684f); color: #fff; }
    .scb-msg ul, .scb-msg ol { margin: 8px 0; padding-left: 20px; }
    .scb-msg li { margin-bottom: 4px; }
    .scb-msg a { color: var(--green, #17684f); font-weight: 700; text-decoration: underline; }

    .scb-typing { display: inline-flex; gap: 4px; padding: 14px 16px; }
    .scb-typing span {
      width: 7px; height: 7px; border-radius: 50%; background: #9db0a6;
      animation: scb-dot 1s infinite ease-in-out;
    }
    .scb-typing span:nth-child(2) { animation-delay: .15s; }
    .scb-typing span:nth-child(3) { animation-delay: .3s; }
    @keyframes scb-dot { 0%, 80%, 100% { transform: translateY(0); opacity: .5; } 40% { transform: translateY(-4px); opacity: 1; } }

    .scb-chips { display: flex; flex-wrap: wrap; gap: 7px; padding: 4px 16px 12px; background: var(--cream, #f6f7f1); }
    .scb-chip {
      padding: 7px 12px; border: 1px solid var(--line, #e2e8df); border-radius: 999px;
      background: #fff; color: var(--green, #17684f); font: 700 .8rem/1.2 Inter, system-ui, sans-serif; cursor: pointer;
    }
    .scb-chip:hover { border-color: var(--green, #17684f); background: var(--mint, #dceee4); }

    .scb-form { display: flex; gap: 8px; padding: 12px; border-top: 1px solid var(--line, #e2e8df); background: #fff; }
    .scb-input {
      flex: 1; min-height: 44px; padding: 0 14px;
      border: 1px solid var(--line, #e2e8df); border-radius: 999px;
      background: var(--field, #fbfcf9); color: var(--ink, #17362d); font: .9rem Inter, system-ui, sans-serif;
    }
    .scb-send {
      width: 44px; height: 44px; border: 0; border-radius: 50%;
      background: var(--green, #17684f); color: #fff; font-size: 1.1rem; cursor: pointer;
    }
    .scb-send:hover { background: var(--green-dark, #10513d); }

    .scb-launcher:focus-visible, .scb-close:focus-visible, .scb-chip:focus-visible,
    .scb-input:focus-visible, .scb-send:focus-visible {
      outline: 3px solid var(--coral, #ff8369); outline-offset: 2px;
    }

    @media (max-width: 500px) {
      .scb-launcher { right: 14px; bottom: 14px; }
      .scb-launcher-text { display: none; }
      .scb-launcher { padding: 0 12px; }
      .scb-panel { right: 8px; bottom: 8px; width: calc(100vw - 16px); height: calc(100vh - 16px); }
    }

    @media (prefers-reduced-motion: reduce) {
      .scb-panel, .scb-msg, .scb-typing span { animation: none !important; }
    }
  `;

  /* ---------- 6. Build the widget ---------- */
  function init() {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    const launcher = document.createElement("button");
    launcher.type = "button";
    launcher.className = "scb-launcher";
    launcher.setAttribute("aria-controls", "scb-panel");
    launcher.setAttribute("aria-expanded", "false");
    launcher.innerHTML = `<span class="scb-launcher-icon" aria-hidden="true">💬</span><span class="scb-launcher-text">Questions? Ask us</span>`;
    launcher.setAttribute("aria-label", "Open SpinClub chat");

    const panel = document.createElement("section");
    panel.className = "scb-panel";
    panel.id = "scb-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "SpinClub Helper chat");
    panel.innerHTML = `
      <div class="scb-head">
        <span class="scb-avatar" aria-hidden="true">↻</span>
        <div>
          <p class="scb-title">SpinClub Helper</p>
          <p class="scb-status">Instant answers, any time</p>
        </div>
        <button type="button" class="scb-close" aria-label="Close chat">×</button>
      </div>
      <div class="scb-log" role="log" aria-live="polite" aria-relevant="additions"></div>
      <div class="scb-chips" aria-label="Suggested questions"></div>
      <form class="scb-form" autocomplete="off">
        <label for="scb-input" class="scb-sr" style="position:absolute;left:-9999px">Type your question</label>
        <input id="scb-input" class="scb-input" type="text" placeholder="Type your question…" maxlength="200" />
        <button type="submit" class="scb-send" aria-label="Send">➤</button>
      </form>
    `;

    document.body.append(launcher, panel);

    const log = panel.querySelector(".scb-log");
    const chips = panel.querySelector(".scb-chips");
    const form = panel.querySelector(".scb-form");
    const input = panel.querySelector(".scb-input");
    const closeBtn = panel.querySelector(".scb-close");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let started = false;

    /* Messages */
    function addMessage(html, who) {
      const msg = document.createElement("div");
      msg.className = `scb-msg scb-msg--${who}`;
      if (who === "user") msg.textContent = html; // visitor text is never treated as HTML
      else msg.innerHTML = html;
      log.appendChild(msg);
      log.scrollTop = log.scrollHeight;
    }

    function botReply(html) {
      const typing = document.createElement("div");
      typing.className = "scb-msg scb-msg--bot scb-typing";
      typing.setAttribute("aria-hidden", "true");
      typing.innerHTML = "<span></span><span></span><span></span>";
      log.appendChild(typing);
      log.scrollTop = log.scrollHeight;

      setTimeout(() => {
        typing.remove();
        addMessage(html, "bot");
      }, reduceMotion ? 0 : 650);
    }

    function renderChips() {
      chips.innerHTML = "";
      QUICK_REPLIES.forEach(({ label, topic }) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "scb-chip";
        chip.textContent = label;
        chip.addEventListener("click", () => {
          addMessage(label, "user");
          const match = TOPICS.find(t => t.id === topic);
          botReply(match.answer);
          trackEvent("quick_reply", topic);
        });
        chips.appendChild(chip);
      });
    }

    /* Open / close */
    function openChat() {
      panel.hidden = false;
      launcher.setAttribute("aria-expanded", "true");
      if (!started) {
        started = true;
        renderChips();
        botReply("Hi! I'm the SpinClub Helper 👋 Ask me about memberships, services, opening hours or our locations.");
      }
      input.focus();
      trackEvent("open");
    }

    function closeChat() {
      panel.hidden = true;
      launcher.setAttribute("aria-expanded", "false");
      launcher.focus();
      trackEvent("close");
    }

    launcher.addEventListener("click", openChat);
    closeBtn.addEventListener("click", closeChat);
    panel.addEventListener("keydown", e => { if (e.key === "Escape") closeChat(); });

    /* Let other parts of the site open the chat, e.g. <a href="#chat" data-open-chat> */
    document.addEventListener("click", e => {
      const trigger = e.target.closest("[data-open-chat]");
      if (trigger) { e.preventDefault(); openChat(); }
    });

    /* Questions */
    form.addEventListener("submit", e => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      addMessage(text, "user");
      input.value = "";

      const topic = findTopic(text);
      botReply(topic ? topic.answer : FALLBACK);
      trackEvent("question", topic ? topic.id : "unmatched");
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
