// Kleine Ladeanzeige im Stil eines alten PC-Starts: acht Zellen leuchten nacheinander auf,
// daneben ein blinkender Block-Cursor. Wird überall genutzt, wo etwas nachgeladen wird
// (Spiele, Bestenliste, Spritpreise). Bei „Bewegung reduzieren“ steht die Leiste still.
export function laderHtml(text = "lädt", { klein = false } = {}) {
  const zellen = Array.from({ length: 8 }, (_, i) => `<i style="--n:${i}"></i>`).join("");
  return `<span class="lader${klein ? " klein" : ""}" role="status"><span class="lader-zellen" aria-hidden="true">${zellen}</span><span class="lader-text">${text}<b class="lader-cursor" aria-hidden="true"></b></span></span>`;
}
