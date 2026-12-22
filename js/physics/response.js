// Nucleu: răspunsul sistemului (SPL, impedanță, excursie) pe o gamă de frecvențe.
// Fără DOM.

/**
 * SPL(f) pentru driver montat în cutie.
 * @param {object} driver
 * @param {object} cutie
 * @param {number[]} frecvente - Hz
 * @returns {number[]} dB
 */
export function raspunsSPL(driver, cutie, frecvente) {
  throw new Error('Nu este implementat încă');
}

/**
 * Impedanța electrică Z(f) a sistemului.
 * @returns {{modul:number[], faza:number[]}} Ω, grade
 */
export function impedanta(driver, cutie, frecvente) {
  throw new Error('Nu este implementat încă');
}

/**
 * Excursia membranei x(f) pentru o putere dată.
 * @param {number} putere - W
 * @returns {number[]} mm
 */
export function excursie(driver, cutie, frecvente, putere) {
  throw new Error('Nu este implementat încă');
}
