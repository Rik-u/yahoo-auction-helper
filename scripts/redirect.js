const currentURL = window.location.href;

function redirect() {
  if (currentURL.match(/.*:\/\/auctions\.yahoo\.co\.jp\/jp\/auction\/.*\/bid\/done/)) {
    const auctionID = currentURL.split("/")[5];
    window.location.href = "https://auctions.yahoo.co.jp/jp/auction/" + auctionID;
    return;
  }
}

redirect();
