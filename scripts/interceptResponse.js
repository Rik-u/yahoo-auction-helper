(() => {
  const postJSON = (url, text) => {
    if (!url.match(/.*api\/myauction\/v2\/myauction\/items\/bidding.*/)) return;

    try {
      const data = JSON.parse(text);
      window.postMessage({source : "JSONIntercepter", url, data}, window.location.origin)
    } catch {}
  };

  const originalFetch = window.fetch;
  window.fetch = async function(...args) {
    const response = await originalFetch.apply(this, args);
    response.clone().text()
      .then(t => send(response.url, t))
      .catch(() => { });

    return response;
  };

  const originalSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (...args) {
    this.addEventListener("load", () => {
      if (this.responseType === "" || this.responseType === "text") {
        postJSON(this.responseURL, this.responseText);
      } else if (this.responseType === "json") {
        postJSON(this.responseURL, JSON.stringify(this.response));
      }
    });
    return originalSend.apply(this, args);
  };

})();
