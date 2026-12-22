// Nucleu: modelele de cutie (închisă, bass reflex; TL și horn în v2).
// Fără DOM. Unități interne: m, m², m³. Intrările din UI sunt în L, cm², cm.
import { C_SUNET } from './constants.js';
import { calculeazaTS } from './driver.js';

const PI = Math.PI;

/**
 * Parametrii cutiei închise: Qtc, Fc, Vas relativ. Neimplementat ca funcție separată:
 * raspunsSPL folosește direct modelul de ordinul 2 din response.js.
 */
export function cutieInchisa(driver, cutie) {
  throw new Error('Nu este implementat încă');
}

/**
 * Lungimea efectivă a portului cu corecție de capăt: Leff = Lv + 1,7 · r,
 * unde r = √(Sv / π) este raza portului. Aproximare uzuală pentru un port cu ambele capete libere.
 * @param {{Sv:number, Lv:number}} cutie - Sv în cm², Lv în cm
 * @returns {number} m
 */
export function lungimeEfectivaPort(cutie) {
  const Sv = cutie.Sv * 1e-4;   // cm² → m²
  const Lv = cutie.Lv * 1e-2;   // cm → m
  const r = Math.sqrt(Sv / PI);
  return Lv + 1.7 * r;
}

/**
 * Parametrii bass reflex.
 *   Fb = c / (2π) · √(Sv / (Vb · Leff))
 *   h  = Fb / Fs
 *   α  = Vas / Vb
 * @param {object} driver
 * @param {{Vb:number, Sv:number, Lv:number, Qb?:number}} cutie - Vb în L, Sv în cm², Lv în cm
 * @returns {{Fb:number, h:number, alpha:number, Leff:number, Vb:number}} Fb în Hz, Vb în m³
 */
export function bassReflex(driver, cutie) {
  const ts = calculeazaTS(driver);
  const Vb = cutie.Vb * 1e-3;                 // L → m³
  const Sv = cutie.Sv * 1e-4;                 // cm² → m²
  const Leff = lungimeEfectivaPort(cutie);
  const Fb = (C_SUNET / (2 * PI)) * Math.sqrt(Sv / (Vb * Leff));
  return {
    Fb,
    h: Fb / ts.Fs,
    alpha: ts.Vas / cutie.Vb,
    Leff,
    Vb,
  };
}
