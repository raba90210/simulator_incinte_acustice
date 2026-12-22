// Constante fizice și referințe. Nu importă nimic.

export const RHO_AER = 1.184;        // kg/m³ la 25°C
export const C_SUNET = 346;          // m/s la 25°C
export const P_ATM = 101325;         // Pa
export const GAMMA_AER = 1.4;        // raport căldură specifică

// Rezistivitate (Ω·m) la 20°C
export const RESISTIVITATE = {
  cupru: 1.68e-8,
  aluminiu: 2.82e-8,
  CCAW: 2.5e-8,
};

// Densitate magnet permanent și proprietăți (valori tipice)
export const MAGNET = {
  NdFeB: { Br: 1.2, Hc: 900 },   // T, kA/m
  ferita: { Br: 0.4, Hc: 220 },
  AlNiCo: { Br: 1.25, Hc: 50 },
};
