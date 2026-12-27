const intercepted = [];

window.addEventListener("message", (e) => {
  if (e.source !== window || e.data?.source !== "JSONIntercepter") return;

  intercepted.push({ url: e.data.url, data: e.data.data, interceptedAt: Date.now() });
  if (intercepted.length > 50) intercepted.shift();
});

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg === "get") reply(intercepted);
});
