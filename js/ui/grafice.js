// Panou: grafic interactiv SPL(f) cu Plotly (încărcat global din CDN).
// Include și câmpul pentru volumul cutiei, deoarece graficul depinde de el.

let plotDiv = null;

export function initGrafice(container, volumInitial, onVbChange) {
  const titlu = document.createElement('h2');
  titlu.textContent = 'Răspuns în frecvență (cutie închisă)';

  const eticheta = document.createElement('label');
  eticheta.textContent = 'Volum cutie (L) ';
  const input = document.createElement('input');
  input.type = 'number';
  input.step = '0.5';
  input.min = '0.1';
  input.value = String(volumInitial);
  input.addEventListener('input', () => {
    const v = parseFloat(input.value);
    if (Number.isFinite(v) && v > 0) onVbChange(v);
  });
  eticheta.appendChild(input);

  plotDiv = document.createElement('div');
  plotDiv.id = 'grafic-spl';
  container.replaceChildren(titlu, eticheta, plotDiv);
}

export function actualizeazaGrafice(frecvente, spl, numeCurba) {
  if (!plotDiv) return;
  const date = [{
    x: frecvente,
    y: spl,
    mode: 'lines',
    name: numeCurba,
    hovertemplate: '%{x:.1f} Hz: %{y:.2f} dB<extra></extra>',
  }];
  const aspect = {
    title: 'Frecvență (Hz)',
    type: 'log',
    range: [Math.log10(10), Math.log10(200)],
  };
  const layout = {
    margin: { t: 20, r: 20, b: 50, l: 60 },
    xaxis: aspect,
    yaxis: { title: 'SPL (dB, 1 W / 1 m)' },
    showlegend: false,
  };
  Plotly.react(plotDiv, date, layout, { responsive: true });
}
