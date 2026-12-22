// Inițializare aplicație și legătura dintre UI și nucleul fizic.
// Calculele sunt ușoare, deci rulează direct; calculele grele vor merge prin workers/sim.worker.js.
import { calculeazaTS, raspunsSPL } from './physics/index.js';
import { initSelectie } from './ui/selectie.js';
import { initEditor } from './ui/editor.js';
import { initGrafice, actualizeazaGrafice } from './ui/grafice.js';

const DRIVERE = ['dayton-ds175-8.json'];
const VOLUM_INITIAL = 20;   // L

let driver = null;
let cutie = { tip: 'inchisa', Vb: VOLUM_INITIAL };

export async function initApp() {
  initSelectie(document.getElementById('selectie'), DRIVERE, incarcaDriver);
  initGrafice(document.getElementById('grafice'), VOLUM_INITIAL, (vb) => {
    cutie = { ...cutie, Vb: vb };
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
  afiseazaGrafic();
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

function afiseazaGrafic() {
  const frecvente = [];
  for (let f = 10; f <= 200; f *= 1.03) frecvente.push(f);
  const spl = raspunsSPL(driver, cutie, frecvente);
  actualizeazaGrafice(frecvente, spl, `Cutie ${cutie.Vb} L`);
}

initApp().catch((err) => {
  document.getElementById('selectie').textContent = `Eroare: ${err.message}`;
});
