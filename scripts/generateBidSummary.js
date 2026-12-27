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

document.getElementById("generate").onclick = async () => {
  let message = "ฝากเคสประมูล\n\n";
  const status = document.getElementById("status");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const items = await chrome.tabs.sendMessage(tab.id, "get");
    const entry = items.findLast(c => Array.isArray(c.data?.items));
    if (!entry) throw new Error("No item list captured yet");
    const data = entry.data;

    for (const item of data.items) {
      if (item.leftTime > 86400) continue;
      const leftTime = item.leftTime * 1000;
      const itemUrl = item.itemUrl;

      const endTime = entry.interceptedAt + leftTime;
      const endDate = new Date(endTime);
      if (isTimeBetween(endDate, 7, 0, 18, 0)) {
        message += (itemUrl + "\n" + "กำหนดสิ้นสุด " + endDate.toLocaleString("sv-SE", { timeZone: "Asia/Bangkok" }) + "\n\n");
      }
    }

    await navigator.clipboard.writeText(message);

    status.textContent = `Copied message`;
  } catch (err) {
    status.textContent = "Failed: " + err.message;
  }
};
