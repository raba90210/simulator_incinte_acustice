// Web Worker: rulează calculele grele din nucleul fizic în fundal.
import { raspunsSPL, impedanta, excursie, valideaza } from '../physics/index.js';

self.onmessage = (e) => {
  const { id, comanda, driver, cutie, frecvente, putere } = e.data;
  try {
    let rezultat;
    switch (comanda) {
      case 'spl':        rezultat = raspunsSPL(driver, cutie, frecvente); break;
      case 'impedanta':  rezultat = impedanta(driver, cutie, frecvente); break;
      case 'excursie':   rezultat = excursie(driver, cutie, frecvente, putere); break;
      case 'valideaza':  rezultat = valideaza(driver, cutie); break;
      default: throw new Error(`Comandă necunoscută: ${comanda}`);
    }
    self.postMessage({ id, ok: true, rezultat });
  } catch (err) {
    self.postMessage({ id, ok: false, eroare: err.message });
  }
};
