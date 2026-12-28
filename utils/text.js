const copyToClipboard = async (button, getText) => {
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText(getText());
    button.textContent = "Copied!";
  } catch (err) {
    button.textContent = err.message;
  }
  setTimeout(() => (button.textContent = label), 2000);
};

function buildAuctionEndMessage() {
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

function buildAuctionLosingList() {
  const entry = intercepted.findLast(c => Array.isArray(c.data?.items));
  if (!entry) throw new Error("No item list captured yet");

  const auctionList = [];
  for (const item of entry.data.items) {
    if (item.isHighestBidder == false) {
      const auctionId = item.auctionId;
      const itemUrl = item.itemUrl;
      const leftTime = item.leftTime;
      const currentPrice = item.price;

      const auction = { auctionId, itemUrl, leftTime, currentPrice };
      auctionList.push(auction);
    }
  }
  console.log(auctionList);
  /*
  TODO:
  Create new button
  Create new panel on press
  Populate with losing auctions (ID, Message, TimeLeft, current price)
  Check for overflow
  Copy id and losing message button
  Affix option (ครับ/ค่ะ)
  */
}
