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
import { calculeazaTS, rezistentaBobina } from '../js/physics/index.js';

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

test('Dublarea masei mobile scade Fs cu factorul √2', () => {
  const copie = structuredClone(driver);
  copie.membrana.Mms.valoare *= 2;
  const f1 = calculeazaTS(driver).Fs;
  const f2 = calculeazaTS(copie).Fs;
  assert.ok(Math.abs(f1 / f2 - Math.SQRT2) < 1e-9, `raport ${f1 / f2}`);
});
