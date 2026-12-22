// Nucleu: răspunsul sistemului (SPL, impedanță, excursie) pe o gamă de frecvențe.
// Fără DOM.
//
// Modelul: circuit electro-mecanic-acustic (analogia Small / Thiele).
//   Electric:  V = Ze·I + Bl·u,           Ze = Re + jωLe
//   Mecanic:   F = Zt·u,                  F = Bl·I
//   Zt = Zm + Sd² · Ca · Zpa / (Ca·Sv + Zpa)     (bass reflex)
//   Zt = Zm + Sd² · Ca                           (cutie închisă, Sv = 0)
//   Zm = jωMms + Rms + 1/(jωCms)
//   Ca = Rb + ρc² / (jωVb)                       (compliața cutiei, cu pierderi Rb)
//   Zpa = jωρ·Leff                               (masa aerului din port)
// Din acestea: u = Bl·V / (Zt·Ze + Bl²), iar presiunea la 1 m este proporțională cu ω·Q,
// unde Q = Sd·u + Sv·u_port.
import { RHO_AER, C_SUNET } from './constants.js';
import { calculeazaTS, masaMobila, suspensie, rezistentaBobina } from './driver.js';
import { bassReflex, lungimeEfectivaPort } from './box.js';

const RHO_C2 = RHO_AER * C_SUNET * C_SUNET;
const FREC_REFERINTA = 5000;   // Hz, unde driverul se comportă ca pistonul liber (SPL → SPL₁W)

// ---- aritmetică complexă minimă ----
const c = (re, im = 0) => ({ re, im });
const add = (a, b) => c(a.re + b.re, a.im + b.im);
const mul = (a, b) => c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const div = (a, b) => {
  const d = b.re * b.re + b.im * b.im;
  return c((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
};
const mod = (a) => Math.hypot(a.re, a.im);
const ju = (x) => c(0, x);   // j · x

/**
 * Rezolvă circuitul pentru o frecvență, cu tensiune de 1 V la borne.
 * @returns {{u:{re,im}, Q:{re,im}, Zin:{re,im}}} u în m/s, Q în m³/s, Zin în Ω
 */
function rezolva(driver, cutie, f, fara_inductanta = false) {
  const w = 2 * Math.PI * f;
  const Mms = masaMobila(driver);
  const { Cms, Rms } = suspensie(driver);
  const Re = rezistentaBobina(driver);
  const Le = fara_inductanta ? 0 : (driver.bobina.Le?.valoare ?? 0) * 1e-3;   // mH → H
  const Bl = driver.magnet.Bl.valoare;
  const Sd = driver.membrana.Sd.valoare;

  const Ze = add(c(Re), ju(w * Le));
  const Zm = add(add(ju(w * Mms), c(Rms)), div(c(1), ju(w * Cms)));

  const reflex = cutie.tip === 'bass_reflex';
  const Vb = cutie.Vb * 1e-3;
  let Rb = 0;
  let Sv = 0;
  let Zpa = c(0);
  let Leff = 0;

  if (reflex) {
    const b = bassReflex(driver, cutie);
    const Qb = cutie.Qb ?? 7;
    Rb = RHO_C2 / (2 * Math.PI * b.Fb * Vb * Qb);
    Sv = cutie.Sv * 1e-4;
    Leff = lungimeEfectivaPort(cutie);
    Zpa = ju(w * RHO_AER * Leff);
  }

  const Ca = add(c(Rb), div(c(RHO_C2), ju(w * Vb)));

  let Zt;
  let u;
  let Q;
  if (!reflex) {
    Zt = add(Zm, c(Sd * Sd * Ca.re, Sd * Sd * Ca.im));
    u = div(c(Bl), add(mul(Zt, Ze), c(Bl * Bl)));
    Q = c(Sd * u.re, Sd * u.im);
  } else {
    const CaSv = c(Ca.re * Sv, Ca.im * Sv);
    const denPort = add(CaSv, Zpa);
    const termenPort = div(mul(c(Sd * Sd), mul(Ca, Zpa)), denPort);
    Zt = add(Zm, termenPort);
    u = div(c(Bl), add(mul(Zt, Ze), c(Bl * Bl)));
    const up = mul(u, div(mul(Ca, c(Sd)), denPort));
    Q = add(c(Sd * u.re, Sd * u.im), c(Sv * up.re, Sv * up.im));
  }

  const Zin = add(Ze, div(c(Bl * Bl), Zt));
  return { u, Q, Zin };
}

/**
 * Răspunsul SPL din modelul complet (fără formulă de ordinul 2).
 * Normalizat astfel încât la FREC_REFERINTA să dea SPL₁W.
 * @returns {number[]} dB
 */
export function raspunsSPLGeneral(driver, cutie, frecvente) {
  const ts = calculeazaTS(driver);
  // Normalizarea se face fără inductanța bobinei: nivelul SPL₁W este cel al pistonului ideal.
  // Scăderea de la frecvențe înalte, cauzată de Le, apare în curbă, nu în normalizare.
  const ref = rezolva(driver, cutie, FREC_REFERINTA, true);
  const nivelRef = 20 * Math.log10(2 * Math.PI * FREC_REFERINTA * mod(ref.Q));
  return frecvente.map((f) => {
    const r = rezolva(driver, cutie, f);
    const nivel = 20 * Math.log10(2 * Math.PI * f * mod(r.Q));
    return ts.SPL1W + (nivel - nivelRef);
  });
}

/**
 * SPL(f) pentru driver montat în cutie.
 *   - cutie închisă: model de ordinul 2 (Small 1972), normalizat la 1 în banda de trecere.
 *   - bass reflex: modelul complet din rezolva().
 * @param {object} driver - structura din data/drivers/*.json
 * @param {{tip:string, Vb:number, Sv?:number, Lv?:number, Qb?:number}} cutie
 *   tip: "inchisa" | "bass_reflex"; Vb în L; Sv în cm²; Lv în cm
 * @param {number[]} frecvente - Hz
 * @returns {number[]} dB
 */
export function raspunsSPL(driver, cutie, frecvente) {
  if (cutie.tip === 'bass_reflex') {
    return raspunsSPLGeneral(driver, cutie, frecvente);
  }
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
 * Impedanța electrică Z(f) a sistemului.
 * @returns {{modul:number[], faza:number[]}} Ω, grade
 */
export function impedanta(driver, cutie, frecvente) {
  const modul = [];
  const faza = [];
  for (const f of frecvente) {
    const { Zin } = rezolva(driver, cutie, f);
    modul.push(mod(Zin));
    faza.push((Math.atan2(Zin.im, Zin.re) * 180) / Math.PI);
  }
  return { modul, faza };
}

/**
 * Excursia de vârf a membranei x(f) pentru o putere dată, la impedanța nominală.
 * @param {number} putere - W
 * @returns {number[]} mm
 */
export function excursie(driver, cutie, frecvente, putere) {
  const Znom = driver.bobina.impedanta_nominala.valoare;
  const V = Math.sqrt(putere * Znom);
  return frecvente.map((f) => {
    const { u } = rezolva(driver, cutie, f);
    const w = 2 * Math.PI * f;
    return (mod(u) * V / w) * 1000;   // m → mm (amplitudine de vârf)
  });
}
