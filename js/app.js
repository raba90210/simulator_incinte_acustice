// Inițializare aplicație și legătura dintre UI și nucleul fizic.
// Calculele sunt ușoare, deci rulează direct; calculele grele vor merge prin workers/sim.worker.js.
import { calculeazaTS, raspunsSPL, impedanta, excursie } from './physics/index.js';
import { initSelectie } from './ui/selectie.js';
import { initEditor } from './ui/editor.js';
import { initGrafice, actualizeazaGrafice } from './ui/grafice.js';

const DRIVERE = ['dayton-ds175-8.json'];

let driver = null;
// Configurația cutiei și a ascultării, controlată din panoul de grafice.
let config = {
  tip: 'bass_reflex',
  Vb: 20,      // L
  Sv: 50,      // cm²
  Lv: 15,      // cm
  Qb: 7,
  P: 10,       // W, pentru excursie
};

export async function initApp() {
  initSelectie(document.getElementById('selectie'), DRIVERE, incarcaDriver);
  initGrafice(document.getElementById('grafice'), config, (nou) => {
    config = nou;
    actualizeazaTot();
  });
  await incarcaDriver(DRIVERE[0]);
}

async function incarcaDriver(numeFisier) {
  const raspuns = await fetch(`data/drivers/${numeFisier}`);
  if (!raspuns.ok) throw new Error(`Nu am putut încărca ${numeFisier}`);
  driver = await raspuns.json();
  initEditor(document.getElementById('editor'), driver, actualizeazaTot);
  actualizeazaTot();
}

function actualizeazaTot() {
  afiseazaRezultate();
  afiseazaGrafice();
}

function afiseazaRezultate() {
  const container = document.getElementById('rezultate');
  const r = calculeazaTS(driver);
  const randuri = [
    ['Fs', r.Fs.toFixed(2), 'Hz'],
    ['Qms', r.Qms.toFixed(3), '-'],
    ['Qes', r.Qes.toFixed(3), '-'],
    ['Qts', r.Qts.toFixed(3), '-'],
    ['Vas', r.Vas.toFixed(2), 'L'],
    ['η₀', r.eta0.toFixed(2), '%'],
    ['SPL₁W', r.SPL1W.toFixed(2), 'dB'],
  ];
  container.replaceChildren();
  const titlu = document.createElement('h2');
  titlu.textContent = 'Parametri Thiele-Small';
  const tabel = document.createElement('table');
  for (const [nume, valoare, unitate] of randuri) {
    const tr = document.createElement('tr');
    for (const text of [nume, valoare, unitate]) {
      const td = document.createElement('td');
      td.textContent = text;
      tr.appendChild(td);
    }
    tabel.appendChild(tr);
  }
  container.append(titlu, tabel);
}

function afiseazaGrafice() {
  const frecvente = [];
  for (let f = 10; f <= 200; f *= 1.03) frecvente.push(f);
  const cutie = {
    tip: config.tip,
    Vb: config.Vb,
    Sv: config.Sv,
    Lv: config.Lv,
    Qb: config.Qb,
  };
  actualizeazaGrafice({
    frecvente,
    spl: raspunsSPL(driver, cutie, frecvente),
    impedanta: impedanta(driver, cutie, frecvente).modul,
    excursie: excursie(driver, cutie, frecvente, config.P),
  });
}

initApp().catch((err) => {
  document.getElementById('selectie').textContent = `Eroare: ${err.message}`;
});
