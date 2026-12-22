// Teste pentru nucleul fizic. Rulare: node --test tests/
// Valorile de referință sunt cele publicate pentru driverul din data/drivers/dayton-ds175-8.json.
// Toleranță: 2% pentru parametrii Thiele-Small. Valorile publicate sunt rotunjite,
// de exemplu Vas = 17 L poate fi 16,7 L, deci 2% este limita realistă.
// Fișa oficială Dayton nu a putut fi verificată; referințele trebuie confirmate înainte de a fi considerate finale.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { calculeazaTS, rezistentaBobina, raspunsSPL, raspunsSPLGeneral, impedanta, excursie, bassReflex } from '../js/physics/index.js';

const aici = dirname(fileURLToPath(import.meta.url));
const driver = JSON.parse(readFileSync(join(aici, '../data/drivers/dayton-ds175-8.json'), 'utf8'));
const ref = driver.referinta_fisa;
const TOL = 0.02;

function aproape(calculat, referinta, nume) {
  const abatere = Math.abs(calculat - referinta) / Math.abs(referinta);
  assert.ok(
    abatere <= TOL,
    `${nume}: calculat ${calculat.toFixed(4)}, referință ${referinta}, abatere ${(abatere * 100).toFixed(2)}%`
  );
}

test('Re măsurat este folosit direct', () => {
  assert.equal(rezistentaBobina(driver), driver.bobina.Re_masurat.valoare);
});

test('Fs, Qms, Qes, Qts, Vas și SPL₁W sunt în toleranță', () => {
  const r = calculeazaTS(driver);
  aproape(r.Fs, ref.Fs, 'Fs');
  aproape(r.Qms, ref.Qms, 'Qms');
  aproape(r.Qes, ref.Qes, 'Qes');
  aproape(r.Qts, ref.Qts, 'Qts');
  aproape(r.Vas, ref.Vas, 'Vas');
  aproape(r.SPL1W, ref.sensibilitate_dB, 'SPL₁W');
});

test('Rezultatele sunt numere finite și pozitive', () => {
  const r = calculeazaTS(driver);
  for (const [nume, valoare] of Object.entries(r)) {
    assert.ok(Number.isFinite(valoare) && valoare > 0, `${nume} invalid: ${valoare}`);
  }
});

test('Cutie închisă: la fc, câștigul este Qtc', () => {
  const cutie = { tip: 'inchisa', Vb: 20 };
  const ts = calculeazaTS(driver);
  const alpha = ts.Vas / cutie.Vb;
  const fc = ts.Fs * Math.sqrt(alpha + 1);
  const Qtc = ts.Qts * Math.sqrt(alpha + 1);
  const [spl] = raspunsSPL(driver, cutie, [fc]);
  assert.ok(Math.abs(spl - (ts.SPL1W + 20 * Math.log10(Qtc))) < 1e-9, `SPL la fc: ${spl}`);
});

test('Cutie închisă: la frecvențe mari, SPL tinde spre SPL₁W', () => {
  const cutie = { tip: 'inchisa', Vb: 20 };
  const ts = calculeazaTS(driver);
  const [spl] = raspunsSPL(driver, cutie, [5000]);
  assert.ok(Math.abs(spl - ts.SPL1W) < 0.01, `SPL la 5 kHz: ${spl}, SPL₁W: ${ts.SPL1W}`);
});

test('Cutie închisă: sub fc, panta este de aproximativ 12 dB/octavă', () => {
  const cutie = { tip: 'inchisa', Vb: 20 };
  const [a, b] = raspunsSPL(driver, cutie, [2.5, 5]);
  const panta = b - a;   // dB pe o octavă: SPL crește cu frecvența
  assert.ok(Math.abs(panta - 12) < 1, `panta: ${panta} dB/oct`);
});

test('Model complet și formula analitică coincid în banda de trecere (cutie închisă)', () => {
  const cutie = { tip: 'inchisa', Vb: 20 };
  const fr = [20, 37, 50, 80, 120, 300];
  const analitic = raspunsSPL(driver, cutie, fr);
  const complet = raspunsSPLGeneral(driver, cutie, fr);
  fr.forEach((f, i) => {
    assert.ok(Math.abs(complet[i] - analitic[i]) < 1, `la ${f} Hz: analitic ${analitic[i]}, complet ${complet[i]}`);
  });
});

test('Bass reflex: frecvența de acord este în jurul valorii calculate', () => {
  const cutie = { tip: 'bass_reflex', Vb: 20, Sv: 50, Lv: 15, Qb: 7 };
  const { Fb } = bassReflex(driver, cutie);
  assert.ok(Fb > 50 && Fb < 70, `Fb = ${Fb}`);
});

test('Bass reflex: vârful SPL este aproape de Fb', () => {
  const cutie = { tip: 'bass_reflex', Vb: 20, Sv: 50, Lv: 15, Qb: 7 };
  const { Fb } = bassReflex(driver, cutie);
  const fr = [];
  for (let f = 10; f <= 200; f *= 1.02) fr.push(f);
  const spl = raspunsSPL(driver, cutie, fr);
  const i = spl.indexOf(Math.max(...spl));
  assert.ok(fr[i] > 0.8 * Fb && fr[i] < 1.2 * Fb, `vârf la ${fr[i]} Hz, Fb = ${Fb}`);
});

test('Impedanța și excursia sunt finite și pozitive (bass reflex)', () => {
  const cutie = { tip: 'bass_reflex', Vb: 20, Sv: 50, Lv: 15, Qb: 7 };
  const fr = [20, 40, 60, 100, 200];
  const z = impedanta(driver, cutie, fr).modul;
  const x = excursie(driver, cutie, fr, 10);
  for (const v of [...z, ...x]) assert.ok(Number.isFinite(v) && v > 0, `valoare invalidă: ${v}`);
});

test('Dublarea masei mobile scade Fs cu factorul √2', () => {
  const copie = structuredClone(driver);
  copie.membrana.Mms.valoare *= 2;
  const f1 = calculeazaTS(driver).Fs;
  const f2 = calculeazaTS(copie).Fs;
  assert.ok(Math.abs(f1 / f2 - Math.SQRT2) < 1e-9, `raport ${f1 / f2}`);
});
