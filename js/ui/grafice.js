// Panou: parametrii cutiei și trei grafice interactive (SPL, impedanță, excursie), cu Plotly.

const PLOTURI = {
  spl: { id: 'grafic-spl', titlu: 'SPL (dB, 1 W / 1 m)', yTitlu: 'dB', yLog: false },
  impedanta: { id: 'grafic-impedanta', titlu: 'Impedanța |Z| (Ω)', yTitlu: 'Ω', yLog: true },
  excursie: { id: 'grafic-excursie', titlu: 'Excursia membranei (mm, vârf)', yTitlu: 'mm', yLog: false },
};

const CAMPURI_CUTIE = [
  { cheie: 'Vb', eticheta: 'Volum (L)', pas: 0.5, min: 0.1 },
  { cheie: 'Sv', eticheta: 'Aria portului (cm²)', pas: 1, min: 0, doarReflex: true },
  { cheie: 'Lv', eticheta: 'Lungimea portului (cm)', pas: 0.5, min: 0, doarReflex: true },
  { cheie: 'Qb', eticheta: 'Q pierderi cutie', pas: 1, min: 1, doarReflex: true },
  { cheie: 'P', eticheta: 'Putere (W), pentru excursie', pas: 1, min: 0.1 },
];

/**
 * @param {HTMLElement} container
 * @param {object} initial - {tip, Vb, Sv, Lv, Qb, P}
 * @param {(config:object)=>void} onChange - apelat la fiecare modificare
 */
export function initGrafice(container, initial, onChange) {
  const config = { ...initial };
  const titlu = document.createElement('h2');
  titlu.textContent = 'Cutie și răspuns';

  const form = document.createElement('form');
  form.addEventListener('submit', (e) => e.preventDefault());

  const labelTip = document.createElement('label');
  labelTip.textContent = 'Tip cutie ';
  const select = document.createElement('select');
  for (const [valoare, text] of [['inchisa', 'Închisă'], ['bass_reflex', 'Bass reflex']]) {
    const opt = document.createElement('option');
    opt.value = valoare;
    opt.textContent = text;
    select.appendChild(opt);
  }
  select.value = config.tip;
  select.addEventListener('change', () => {
    config.tip = select.value;
    actualizeazaVizibilitate();
    onChange({ ...config });
  });
  labelTip.appendChild(select);
  form.appendChild(labelTip);
  form.appendChild(document.createElement('br'));

  const campuriDeTip = [];
  for (const camp of CAMPURI_CUTIE) {
    const eticheta = document.createElement('label');
    eticheta.textContent = `${camp.eticheta} `;
    const input = document.createElement('input');
    input.type = 'number';
    input.step = String(camp.pas);
    input.min = String(camp.min);
    input.value = String(config[camp.cheie]);
    input.addEventListener('input', () => {
      const v = parseFloat(input.value);
      if (Number.isFinite(v) && v >= camp.min) {
        config[camp.cheie] = v;
        onChange({ ...config });
      }
    });
    eticheta.appendChild(input);
    form.appendChild(eticheta);
    form.appendChild(document.createElement('br'));
    campuriDeTip.push({ eticheta, camp });
  }

  const grafice = document.createElement('div');
  grafice.className = 'grafice-plots';
  for (const cheie of Object.keys(PLOTURI)) {
    const div = document.createElement('div');
    div.id = PLOTURI[cheie].id;
    div.className = 'grafic';
    grafice.appendChild(div);
  }

  container.replaceChildren(titlu, form, grafice);
  actualizeazaVizibilitate();

  function actualizeazaVizibilitate() {
    for (const { eticheta, camp } of campuriDeTip) {
      if (camp.doarReflex) {
        eticheta.style.display = config.tip === 'bass_reflex' ? 'block' : 'none';
      }
    }
  }
}

/**
 * @param {{frecvente:number[], spl:number[], impedanta:number[], excursie:number[]}} date
 */
export function actualizeazaGrafice({ frecvente, spl, impedanta, excursie }) {
  const serii = { spl, impedanta, excursie };
  for (const cheie of Object.keys(PLOTURI)) {
    const div = document.getElementById(PLOTURI[cheie].id);
    if (!div) continue;
    const trace = [{
      x: frecvente,
      y: serii[cheie],
      mode: 'lines',
      hovertemplate: `%{x:.1f} Hz: %{y:.2f} ${PLOTURI[cheie].yTitlu}<extra></extra>`,
    }];
    const layout = {
      title: { text: PLOTURI[cheie].titlu, font: { size: 14 } },
      margin: { t: 40, r: 20, b: 50, l: 60 },
      xaxis: { title: 'Frecvență (Hz)', type: 'log', range: [Math.log10(10), Math.log10(200)] },
      yaxis: { type: PLOTURI[cheie].yLog ? 'log' : 'linear' },
      showlegend: false,
    };
    Plotly.react(div, trace, layout, { responsive: true });
  }
}
