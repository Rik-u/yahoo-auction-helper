document.getElementById("generate").onclick = async () => {
  const status = document.getElementById("status");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const items = await chrome.tabs.sendMessage(tab.id, "get");
    await navigator.clipboard.writeText(JSON.stringify(items, null, 2));
    status.textContent = `Copied ${items.length} responses`;
  } catch (err) {
    status.textContent = "Failed: " + err.message;
  }
};
