// Nucleu: răspunsul sistemului (SPL, impedanță, excursie) pe o gamă de frecvențe.
// Fără DOM.
import { calculeazaTS } from './driver.js';

/**
 * SPL(f) pentru driver montat într-o cutie închisă.
 *
 * Model de ordinul 2 (cutie închisă, Small 1972):
 *   α  = Vas / Vb
 *   fc = Fs · √(α + 1)
 *   Qtc = Qts · √(α + 1)
 *   |H(f)| = (f²/fc²) / √((1 − f²/fc²)² + (f / (fc·Qtc))²)   — normalizat, |H| → 1 în banda de trecere
 *   SPL(f) = SPL₁W + 20 log₁₀ |H(f)|
 *
 * Aproximare: SPL₁W este nivelul în banda de trecere. Nu include pierderile din cutie (Qb)
 * și nici efectul de cameră. Pentru bass reflex se va folosi o altă funcție.
 *
 * @param {object} driver - structura din data/drivers/*.json
 * @param {{tip:string, Vb:number}} cutie - Vb în litri, tip "inchisa"
 * @param {number[]} frecvente - Hz
 * @returns {number[]} dB
 */
export function raspunsSPL(driver, cutie, frecvente) {
  if (cutie.tip !== 'inchisa') {
    throw new Error(`Tipul de cutie "${cutie.tip}" nu este implementat încă`);
  }
  const ts = calculeazaTS(driver);
  const alpha = ts.Vas / cutie.Vb;
  const fc = ts.Fs * Math.sqrt(alpha + 1);
  const Qtc = ts.Qts * Math.sqrt(alpha + 1);

  return frecvente.map((f) => {
    const r = (f / fc) ** 2;
    const numitor = Math.sqrt((1 - r) ** 2 + (f / (fc * Qtc)) ** 2);
    const modul = r / numitor;
    return ts.SPL1W + 20 * Math.log10(modul);
  });
}

/**
 * Impedanța electrică Z(f) a sistemului. Neimplementat încă.
 * @returns {{modul:number[], faza:number[]}} Ω, grade
 */
export function impedanta(driver, cutie, frecvente) {
  throw new Error('Nu este implementat încă');
}

/**
 * Excursia membranei x(f) pentru o putere dată. Neimplementat încă.
 * @param {number} putere - W
 * @returns {number[]} mm
 */
export function excursie(driver, cutie, frecvente, putere) {
  throw new Error('Nu este implementat încă');
}
