function isTimeBetween(date, startHour, startMin, endHour, endMin) {
  const currentMins = date.getHours() * 60 + date.getMinutes();
  const startMins = startHour * 60 + startMin;
  const endMins = endHour * 60 + endMin;

  // Handles ranges that cross midnight (e.g., 22:00 to 04:00)
  if (startMins > endMins) {
    return currentMins >= startMins || currentMins <= endMins;
  }

  return currentMins >= startMins && currentMins <= endMins;
}

function buildMessage() {
  const entry = intercepted.findLast(c => Array.isArray(c.data?.items));
  if (!entry) throw new Error("No item list captured yet");

  let message = "ฝากเคสประมูล";
  for (const item of entry.data.items) {
    if (item.leftTime > 86400) continue;
    const leftTime = item.leftTime * 1000;
    const itemUrl = item.itemUrl;

    const endTime = entry.interceptedAt + leftTime;
    const endDate = new Date(endTime);
    if (isTimeBetween(endDate, 7, 0, 18, 0)) {
      message += ("\n\n" + itemUrl + "\n" + "กำหนดสิ้นสุด " + endDate.toLocaleString("sv-SE", { timeZone: "Asia/Bangkok" }));
    }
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
    </style>
    <div class="wrap">
      <button id="main">+</button>
      <div class="menu">
        <button id="message">Generate message</button>
      </div>
    </div>`;

  const wrap = root.querySelector(".wrap");
  root.getElementById("main").onclick = () => wrap.classList.toggle("open");

  const copy = async (button, getText) => {
    const label = button.textContent;
    try {
      await navigator.clipboard.writeText(getText());
      button.textContent = "Copied!";
    } catch (err) {
      button.textContent = err.message;
    }
    setTimeout(() => (button.textContent = label), 2000);
  };

  root.getElementById("message").onclick = e => copy(e.target, buildMessage);

  document.body.appendChild(host);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", createFloatingMenu);
} else {
  createFloatingMenu();
}
