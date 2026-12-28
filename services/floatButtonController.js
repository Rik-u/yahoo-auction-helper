const onClickGenerateAuctionEndMessageButton = (target) => {
  copyToClipboard(target, buildAuctionEndMessage);
}

const onClickGenerateLosingAuctionButton = (target) => {
  buildAuctionLosingList();
}
