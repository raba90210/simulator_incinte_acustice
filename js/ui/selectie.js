// Panou: selectarea driverului din catalog.

export function initSelectie(container, drivere, onSelect) {
  const titlu = document.createElement('h2');
  titlu.textContent = 'Driver';
  const select = document.createElement('select');
  select.id = 'select-driver';
  for (const fisier of drivere) {
    const opt = document.createElement('option');
    opt.value = fisier;
    opt.textContent = fisier.replace('.json', '');
    select.appendChild(opt);
  }
  select.addEventListener('change', () => onSelect(select.value));
  container.replaceChildren(titlu, select);
}
