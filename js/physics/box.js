// Nucleu: modelele de cutie (închisă, bass reflex; TL și horn în v2).
// Fără DOM.

/**
 * Parametrii cutiei închise: Qtc, Fc, Vas relativ.
 * @param {object} driver
 * @param {object} cutie - {Vb, Qb}
 * @returns {{Fc:number, Qtc:number, alpha:number}}
 */
export function cutieInchisa(driver, cutie) {
  throw new Error('Nu este implementat încă');
}

/**
 * Parametrii bass reflex: Fb, Qtc, Vb efectiv.
 * @param {object} driver
 * @param {object} cutie - {Vb, Sv, Lv, Qb}
 * @returns {{Fb:number, Qtc:number, Vb:number}}
 */
export function bassReflex(driver, cutie) {
  throw new Error('Nu este implementat încă');
}

/**
 * Lungimea efectivă a portului cu corecție de capăt.
 * @returns {number} m
 */
export function lungimeEfectivaPort(cutie) {
  throw new Error('Nu este implementat încă');
}
