const checkedIds = new Set();
let selectedText = "ค่ะ";
let includePrice = true;
let includeTime = true;

function buildLinkMessage(link, price, endsAt) {
  let message = `${link} โดนนำ${selectedText}`;

  if (includePrice) {
    message += `\nราคาปัจจุบัน ¥${price.toLocaleString()}`;
  }

  if (includeTime) {
    const secs = Math.max(0, (endsAt - Date.now()) / 1000);
    message += `\nเหลือเวลา ${Math.floor(secs / 3600)}ชม. ${Math.floor((secs % 3600) / 60)}น.`;
  }

  return message;
}

function createFloatingMenu() {
  const host = document.createElement("div");
  const root = host.attachShadow({ mode: "open" }); // keeps site CSS out
  root.innerHTML = `
    <style>
      .wrap { position: fixed; right: 24px; bottom: 24px; z-index: 2147483647;
              display: flex; flex-direction: column-reverse; align-items: flex-end;
              gap: 12px; font-family: system-ui, sans-serif; }
      button { border: none; cursor: pointer; color: white; background: #2563eb;
               box-shadow: 0 4px 12px rgba(0,0,0,.25); }
      #main { width: 56px; height: 56px; border-radius: 50%; font-size: 28px;
              transition: transform .2s; }
      .open #main { transform: rotate(45deg); }
      .menu { display: flex; flex-direction: column; align-items: flex-end; gap: 8px;
              opacity: 0; visibility: hidden; transform: translateY(12px);
              transition: .2s; }
      .open .menu { opacity: 1; visibility: visible; transform: none; }
      .menu button { padding: 10px 16px; border-radius: 20px; font-size: 14px; }

      .panel { position: fixed; right: 300px; bottom: 24px; z-index: 2147483647;
               width: 320px; padding: 48px 12px 56px; border-radius: 16px;
               background: #2563eb; box-shadow: 0 8px 24px rgba(0,0,0,.25);
               font-family: system-ui, sans-serif;
               opacity: 0; visibility: hidden; transform: translateY(20px) scale(.95);
               transform-origin: bottom right;
               transition: opacity .25s, transform .25s, visibility .25s; }
      .panel.show { opacity: 1; visibility: visible; transform: none; }
      .panel-content { height: 300px; overflow: auto; background: white;
                       color: #222; border-radius: 10px; padding: 12px; }

      #colorToggle { position: absolute; right: 12px; bottom: 12px;
                     display: flex; padding: 0; overflow: hidden;
                     background: white; border: 2px solid white; border-radius: 20px; }
      #colorToggle span { width: 56px; padding: 6px 0; font-size: 13px;
                          background: white; }
      #colorToggle .blue { color: #2563eb; }
      #colorToggle .pink { color: #ec4899; }
      #colorToggle:not(.is-pink) .blue { background: #2563eb; color: white; }
      #colorToggle.is-pink .pink { background: #ec4899; color: white; }
      /* hover and press */
      button { transition: scale .15s, filter .15s; }
      button:hover { scale: 1.05; filter: brightness(1.1); }
      button:active { scale: .95; }
      #main { transition: transform .2s, scale .15s, filter .15s; }

      /* color switch */
      #colorToggle span { transition: background-color .25s, color .25s; }

      /* close button */
      #closePanel { position: absolute; top: 10px; right: 12px;
                    width: 28px; height: 28px; padding: 0; border-radius: 50%;
                    background: white; color: #2563eb; font-size: 18px;
                    transition: rotate .2s, scale .15s; }
      #closePanel:hover { rotate: 90deg; }
      .panel-content { display: flex; flex-direction: column; gap: 8px; box-sizing: content-box; }
      .card { flex-shrink: 0; border: 1px solid #ddd; border-radius: 8px; padding: 8px;
              font-size: 13px; transition: background-color .25s, border-color .25s; }
      .card.done { background: #bbf7d0; border-color: #16a34a; }
      .row { display: flex; align-items: center; justify-content: space-between;
             gap: 8px; min-height: 30px; }
      .row span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .card button { flex-shrink: 0; padding: 4px 10px; border-radius: 6px;
                     font-size: 12px; box-shadow: none; }
      .card .check { background: #e5e7eb; color: #6b7280; }
      .card.done .check { background: #16a34a; color: white; }
      .card button { width: 32px; height: 26px; padding: 0; overflow: hidden;
                     white-space: nowrap;
                     transition: width .2s, background-color .25s, scale .15s, filter .15s; }
      .card button.copied { width: 62px; }
      .card button svg { vertical-align: middle; }
      .card.soon:not(.done)   { background: #fef08a; border-color: #eab308; }
      .card.urgent:not(.done) { background: #fdba74; border-color: #ea580c; }
      .card.critical:not(.done) { background: #f87171; border-color: #b91c1c; }
      .options { position: absolute; left: 12px; bottom: 12px; display: flex; gap: 10px; }
      .options button { position: relative; width: 32px; height: 32px; padding: 0;
                        border-radius: 50%; border: 2px solid white; display: flex;
                        align-items: center; justify-content: center;
                        font-size: 16px; font-weight: bold;
                        transition: background-color .25s, color .25s, scale .15s; }

      /* off: blue with white icon and a slash */
      .options button:not(.on) { background: #2563eb; color: white; }
      .options button:not(.on)::after { content: ""; position: absolute; width: 30px;
                                        height: 2px; background: white;
                                        transform: rotate(-45deg); }

      /* on: solid white with blue icon */
      .options button.on { background: white; color: #2563eb; }
      .options { flex-wrap: wrap; width: 110px; row-gap: 6px; }
      .options-label { width: 100%; color: white; font-size: 12px; font-weight: bold; }
      .panel { padding-bottom: 76px; }
    </style>

    <div class="wrap">
      <button id="main">+</button>
      <div class="menu">
        <button id="generateAuctionEndMessage">Generate auction ends message</button>
        <button id="generateLosingAuctions">Generate losing auctions</button>
      </div>
    </div>

    <div class="panel">
      <button id="closePanel" title="Close">×</button>
      <div class="panel-content"></div>
      <div class="options">
        <span class="options-label">Message option</span>
        <button id="includePrice" class="on" title="ใส่ราคา">¥</button>
        <button id="includeTime" class="on" title="ใส่เวลา">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="9"/>
            <path d="M12 7v5l3 2"/>
          </svg>
        </button>
      </div>
      <button id="colorToggle" class="is-pink">
        <span class="blue">ครับ</span>
        <span class="pink">ค่ะ</span>
      </button>
    </div>`;

  const wrap = root.querySelector(".wrap");
  const panel = root.querySelector(".panel");
  const colorToggle = root.getElementById("colorToggle");
  setInterval(() => root.querySelectorAll(".card").forEach(updateCard), 1000);

  root.getElementById("main").onclick = () => wrap.classList.toggle("open");

  root.getElementById("generateAuctionEndMessage").onclick = e =>
    onClickGenerateAuctionEndMessageButton(e.target);

  root.getElementById("generateLosingAuctions").onclick = e => {
    panel.classList.add("show");
    renderItems(panel.querySelector(".panel-content"), getLosingItems());
    onClickGenerateLosingAuctionButton(e.target);
  };

  root.getElementById("closePanel").onclick = () => panel.classList.remove("show");

  const priceButton = root.getElementById("includePrice");
  const timeButton = root.getElementById("includeTime");

  priceButton.onclick = () => (includePrice = priceButton.classList.toggle("on"));
  timeButton.onclick = () => (includeTime = timeButton.classList.toggle("on"));

  colorToggle.onclick = () => {
    const isPink = colorToggle.classList.toggle("is-pink");
    selectedText = colorToggle.querySelector(isPink ? ".pink" : ".blue").textContent;
  };

  document.body.appendChild(host);
}

function makeRow(text, button) {
  const row = document.createElement("div");
  row.className = "row";
  const label = document.createElement("span");
  label.textContent = text;
  label.title = text;
  row.append(label, button);
  return row;
}

function makeButton(text, onClick) {
  const button = document.createElement("button");
  button.textContent = text;
  button.onclick = () => onClick(button);
  return button;
}

const CLIPBOARD_ICON = `
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="8" y="2" width="8" height="4" rx="1"/>
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
  </svg>`;

function makeCopyButton(value) {
  let timer;
  const button = makeButton("", async () => {
    await navigator.clipboard.writeText(typeof value === "function" ? value() : value);
    button.textContent = "Copied";
    button.classList.add("copied");
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.classList.remove("copied");
      button.innerHTML = CLIPBOARD_ICON;
    }, 1500);
  });
  button.innerHTML = CLIPBOARD_ICON;
  button.title = "Copy";
  return button;
}

function renderItems(content, list) {
  content.replaceChildren();

  for (const { id, link, timeLeft, price, endsAt } of list) {
    const card = document.createElement("div");
    card.className = "card";
    card.classList.toggle("done", checkedIds.has(id));

    const check = makeButton("✓", () => {
      const done = card.classList.toggle("done");
      done ? checkedIds.add(id) : checkedIds.delete(id);
    });
    check.className = "check";

    card.append(
      makeRow(id, makeCopyButton(id)),
      makeRow(link, makeCopyButton(() => buildLinkMessage(link, price, endsAt))),
      makeRow(`${timeLeft} left · ¥${price.toLocaleString()}`, check)
    );
    card.dataset.endsAt = endsAt;
    card.dataset.price = price;
    content.appendChild(card);
    updateCard(card);
  }
}

function getLosingItems() {
  const entry = intercepted.findLast(c => Array.isArray(c.data?.items));
  if (!entry) return [];

  return entry.data.items
    .filter(item => !item.isHighestBidder)
    .map(item => {
      const passed = (Date.now() - (entry.capturedAt ?? Date.now())) / 1000;
      const secs = Math.max(0, item.leftTime - passed);
      return {
        id: item.auctionId,
        link: item.itemUrl,
        timeLeft: `${Math.floor(secs / 3600)}ชม. ${Math.floor((secs % 3600) / 60)}น.`,
        price: item.price,
        endsAt: Date.now() + secs * 1000
      };
    });
}

function formatTimeLeft(secs) {
  if (secs <= 0) return "Ended";
  if (secs < 60) return "<1m";
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function updateCard(card) {
  const secs = (Number(card.dataset.endsAt) - Date.now()) / 1000;

  if (secs <= 0 && !card.classList.contains("done")) {
      card.remove();
      return;
    }

  card.classList.toggle("critical", secs > 0 && secs <= 5 * 60);
  card.classList.toggle("urgent", secs > 5 * 60 && secs <= 10 * 60);
  card.classList.toggle("soon", secs > 10 * 60 && secs <= 15 * 60);

  const label = card.querySelector(".row:last-child span");
  label.textContent = `${formatTimeLeft(secs)} · ¥${Number(card.dataset.price).toLocaleString()}`;
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", createFloatingMenu);
} else {
  createFloatingMenu();
}
