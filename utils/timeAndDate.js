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
