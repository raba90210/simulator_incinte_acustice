// Nucleu: parametri Thiele-Small ai driverului.
// Fără DOM. Unități SI în interior: kg, m, N, N·s/m, T·m, Ω, Hz.
import { RHO_AER, C_SUNET, RESISTIVITATE } from './constants.js';

const PI = Math.PI;

/**
 * Rezistența DC a bobinei: R = ρ · l / A, cu l = N · π · D și A = π · (d/2)².
 * @returns {number} Ω
 */
export function rezistentaBobina(driver) {
  if (driver.bobina.Re_masurat) return driver.bobina.Re_masurat.valoare;
  const N = driver.bobina.numar_spire.valoare;
  const D = driver.bobina.diametru_bobina.valoare * 1e-3;   // m
  const d = driver.bobina.diametru_fir.valoare * 1e-3;      // m
  const rho = RESISTIVITATE[driver.bobina.material_fir.valoare];
  if (!rho) throw new Error(`Material necunoscut: ${driver.bobina.material_fir.valoare}`);
  const lungime = N * PI * D;
  const arie = PI * (d / 2) ** 2;
  return rho * lungime / arie;
}

/**
 * Masa mobilă totală (kg). Momentan: valoarea Mms din fișa driverului,
 * în grame, convertită. Mmd + bobină + aer radiant se vor separa în v2.
 * @returns {number} kg
 */
export function masaMobila(driver) {
  return driver.membrana.Mms.valoare * 1e-3;
}

/**
 * Complianța suspensiei (m/N) și rigiditatea echivalentă Kms = 1 / Cms (N/m).
 * @returns {{Cms:number, Kms:number, Rms:number}}
 */
export function suspensie(driver) {
  const Cms = driver.suspensie.Cms.valoare * 1e-3;   // mm/N → m/N
  return {
    Cms,
    Kms: 1 / Cms,
    Rms: driver.suspensie.Rms.valoare,                // N·s/m
  };
}

/**
 * Calculează parametrii Thiele-Small din parametrii constructivi.
 *   Fs   = 1 / (2π √(Mms · Cms))
 *   Qms  = 2π Fs Mms / Rms
 *   Qes  = 2π Fs Re Mms / Bl²
 *   Qts  = Qes Qms / (Qes + Qms)
 *   Vas  = ρ c² Sd² Cms
 *   η₀   = (4π² / c³) · Fs³ · Vas / Qes
 *   SPL₁W = 112.1 + 10 log₁₀(η₀)     (η₀ ca fracție)
 * @returns {{Fs:number, Qes:number, Qms:number, Qts:number, Vas:number, eta0:number, SPL1W:number}}
 *   Fs în Hz, Vas în litri, η₀ în %, SPL₁W în dB.
 */
export function calculeazaTS(driver) {
  const Mms = masaMobila(driver);
  const { Cms, Rms } = suspensie(driver);
  const Re = rezistentaBobina(driver);
  const Bl = driver.magnet.Bl.valoare;
  const Sd = driver.membrana.Sd.valoare;                 // m²
  const c = C_SUNET;

  const Fs = 1 / (2 * PI * Math.sqrt(Mms * Cms));
  const Qms = (2 * PI * Fs * Mms) / Rms;
  const Qes = (2 * PI * Fs * Re * Mms) / (Bl * Bl);
  const Qts = (Qes * Qms) / (Qes + Qms);
  const VasM3 = RHO_AER * c * c * Sd * Sd * Cms;          // m³
  const eta0Frac = ((4 * PI * PI) / (c ** 3)) * Fs ** 3 * VasM3 / Qes;

  return {
    Fs,
    Qes,
    Qms,
    Qts,
    Vas: VasM3 * 1000,                                    // L
    eta0: eta0Frac * 100,                                 // %
    SPL1W: 112.1 + 10 * Math.log10(eta0Frac),
  };
}

/**
 * Inductanța bobinei (Le). Neimplementat încă: cere model de miez și eddy.
 * @returns {number} H
 */
export function inductantaBobina(driver) {
  throw new Error('Nu este implementat încă');
}
