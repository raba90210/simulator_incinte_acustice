// Panou: editarea parametrilor constructivi. Fiecare câmp are unitate și pas.
// Modificările se fac pe o copie a driverului, iar onChange primește driverul actualizat.

const CAMPURI = [
  { eticheta: 'Bl', cale: ['magnet', 'Bl', 'valoare'], unitate: 'T·m', pas: 0.1 },
  { eticheta: 'Re', cale: ['bobina', 'Re_masurat', 'valoare'], unitate: 'Ω', pas: 0.1 },
  { eticheta: 'Mms', cale: ['membrana', 'Mms', 'valoare'], unitate: 'g', pas: 0.5 },
  { eticheta: 'Sd', cale: ['membrana', 'Sd', 'valoare'], unitate: 'm²', pas: 0.0001 },
  { eticheta: 'Cms', cale: ['suspensie', 'Cms', 'valoare'], unitate: 'mm/N', pas: 0.01 },
  { eticheta: 'Rms', cale: ['suspensie', 'Rms', 'valoare'], unitate: 'N·s/m', pas: 0.01 },
];

export function initEditor(container, driver, onChange) {
  const titlu = document.createElement('h2');
  titlu.textContent = 'Parametri constructivi';
  const lista = document.createElement('form');
  lista.addEventListener('submit', (e) => e.preventDefault());

  for (const camp of CAMPURI) {
    const eticheta = document.createElement('label');
    eticheta.textContent = `${camp.eticheta} (${camp.unitate}) `;
    const input = document.createElement('input');
    input.type = 'number';
    input.step = String(camp.pas);
    input.value = valoareLaCale(driver, camp.cale);
    input.addEventListener('input', () => {
      const v = parseFloat(input.value);
      if (Number.isFinite(v)) {
        seteazaLaCale(driver, camp.cale, v);
        onChange(driver);
      }
    });
    eticheta.appendChild(input);
    lista.appendChild(eticheta);
    lista.appendChild(document.createElement('br'));
  }
  container.replaceChildren(titlu, lista);
}

function valoareLaCale(obj, cale) {
  return cale.reduce((o, k) => o[k], obj);
}

function seteazaLaCale(obj, cale, valoare) {
  const ultim = cale.slice(0, -1).reduce((o, k) => o[k], obj);
  ultim[cale[cale.length - 1]] = valoare;
}
