// js/frames.js
function getPlayerNickHtml(player) {
  const cls = player.nickFrame ? escapeHtml(player.nickFrame) : "";
  return `<span class="${cls}">${escapeHtml(player.name)}</span>`;
}
function getPlayerFrameClass(player) {
  return player.frame ? escapeHtml(player.frame) : "";
}
window.getPlayerNickHtml = getPlayerNickHtml;
window.getPlayerFrameClass = getPlayerFrameClass;
