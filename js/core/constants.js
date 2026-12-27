/*
 * Geckulator - core: the constants of the key "cons"
 * Copyright (C) 2026 Andreas Untergasser
 * SPDX-License-Identifier: GPL-3.0-or-later
 *
 * Task: symbol, value and unit of the mathematical, physical, chemical, astronomical
 * and biological constants. Physics and chemistry follow CODATA 2022 (NIST), the
 * astronomy values the IAU, the Particle Data Group and NASA. The biological values
 * are round averages.
 * Not here: their names (js/ui/texts.js) and how they are shown (js/ui).
 */
(function () {
  'use strict';

  const core = globalThis.Geckulator.core;

  // Exact by definition of the SI.
  const SPEED_OF_LIGHT = 299792458;
  const PLANCK = 6.62607015e-34;
  const ELEMENTARY_CHARGE = 1.602176634e-19;
  const BOLTZMANN = 1.380649e-23;
  const AVOGADRO = 6.02214076e23;
  const GAS_CONSTANT = AVOGADRO * BOLTZMANN;
  const ZERO_CELSIUS = 273.15;
  const ATMOSPHERE = 101325;
  const ASTRONOMICAL_UNIT = 149597870700;
  const JULIAN_YEAR = 365.25 * 24 * 60 * 60;
  // Measured, not exact.
  const ELECTRIC_CONSTANT = 8.8541878188e-12;

  // "id" is the key of the name in texts.js. "name" is used in the math.js tree and
  // "input" is the unit in the input line. "sub" is the subscript of the symbol and
  // "value" the real part, "im" the imaginary one.
  function constant(id, symbol, value, siUnit = '', details = {}) {
    const defaults = { id, symbol, sub: '', value, im: 0, siUnit };
    return { ...defaults, name: `const_${id}`, input: `const:${id}`, ...details };
  }

  // In the order in which they are offered.
  core.CONSTANT_GROUPS = [
    {
      id: 'math',
      constants: [
        // π, e and i insert the same units as their own keys.
        constant('pi', 'π', Math.PI, '', { name: 'pi', input: 'π' }),
        constant('e', 'e', Math.E, '', { name: 'e', input: 'ℯ' }),
        // The only one with an imaginary part "im".
        constant('i', 'i', 0, '', { name: 'i', input: 'i', im: 1 }),
        constant('phi', 'φ', (1 + Math.sqrt(5)) / 2),
        constant('gamma', 'γ', 0.5772156649015329),
        constant('zeta3', 'ζ(3)', 1.2020569031595942),
        constant('delta', 'δ', 4.66920160910299),
      ],
    },
    {
      id: 'physics',
      constants: [
        constant('c', 'c', SPEED_OF_LIGHT, 'm/s'),
        constant('h', 'h', PLANCK, 'J s'),
        constant('hbar', 'ħ', PLANCK / (2 * Math.PI), 'J s'),
        constant('G', 'G', 6.6743e-11, 'm³/(kg s²)'),
        constant('g', 'g', 9.80665, 'm/s²'),
        constant('qe', 'q', ELEMENTARY_CHARGE, 'C', { sub: 'e' }),
        // The energy of an electron across 1 V, in joules.
        constant('eV', 'eV', ELEMENTARY_CHARGE, 'J'),
        constant('me', 'm', 9.1093837139e-31, 'kg', { sub: 'e' }),
        constant('mmu', 'm', 1.883531627e-28, 'kg', { sub: 'μ' }),
        constant('mp', 'm', 1.67262192595e-27, 'kg', { sub: 'p' }),
        constant('mn', 'm', 1.67492750056e-27, 'kg', { sub: 'n' }),
        constant('eps0', 'ε', ELECTRIC_CONSTANT, 'F/m', { sub: '0' }),
        constant('mu0', 'μ', 1.25663706127e-6, 'N/A²', { sub: '0' }),
        constant('Z0', 'Z', 376.730313412, 'Ω', { sub: '0' }),
        constant('ke', 'k', 1 / (4 * Math.PI * ELECTRIC_CONSTANT), 'N m²/C²', { sub: 'e' }),
        constant('k', 'k', BOLTZMANN, 'J/K', { sub: 'B' }),
        constant('sigma', 'σ', 5.670374419184429e-8, 'W/(m² K⁴)'),
        // The radiation constants 2πhc² and hc/k of Planck's law.
        constant('c1', 'c', 2 * Math.PI * PLANCK * SPEED_OF_LIGHT ** 2, 'W m²', { sub: '1' }),
        constant('c2', 'c', (PLANCK * SPEED_OF_LIGHT) / BOLTZMANN, 'm K', { sub: '2' }),
        constant('alpha', 'α', 7.2973525643e-3),
        constant('a0', 'a', 5.29177210544e-11, 'm', { sub: '0' }),
        constant('re', 'r', 2.8179403205e-15, 'm', { sub: 'e' }),
        // The Compton wavelengths of the electron, the proton and the neutron.
        constant('lamC', 'λ', 2.42631023538e-12, 'm', { sub: 'C' }),
        constant('lamCp', 'λ', 1.3214098536e-15, 'm', { sub: 'C,p' }),
        constant('lamCn', 'λ', 1.31959090382e-15, 'm', { sub: 'C,n' }),
        constant('Rinf', 'R', 10973731.568157, '1/m', { sub: '∞' }),
        constant('muB', 'μ', 9.2740100657e-24, 'J/T', { sub: 'B' }),
        constant('muN', 'μ', 5.0507837393e-27, 'J/T', { sub: 'N' }),
        // The magnetic moments of the electron, the muon, the proton and the neutron.
        constant('mue', 'μ', -9.2847646917e-24, 'J/T', { sub: 'e' }),
        constant('mumu', 'μ', -4.4904483e-26, 'J/T', { sub: 'μ' }),
        constant('mup', 'μ', 1.41060679545e-26, 'J/T', { sub: 'p' }),
        constant('mun', 'μ', -9.6623653e-27, 'J/T', { sub: 'n' }),
        constant('gamp', 'γ', 2.6752218708e8, '1/(s T)', { sub: 'p' }),
        constant('Phi0', 'Φ', PLANCK / (2 * ELEMENTARY_CHARGE), 'Wb', { sub: '0' }),
        constant('G0', 'G', (2 * ELEMENTARY_CHARGE ** 2) / PLANCK, 'S', { sub: '0' }),
        constant('wien', 'b', 2.897771955185172e-3, 'm K'),
        constant('lPl', 'ℓ', 1.616255e-35, 'm', { sub: 'P' }),
        constant('mPl', 'm', 2.176434e-8, 'kg', { sub: 'P' }),
        constant('tPl', 't', 5.391247e-44, 's', { sub: 'P' }),
      ],
    },
    {
      id: 'chemistry',
      constants: [
        constant('NA', 'N', AVOGADRO, '1/mol', { sub: 'A' }),
        constant('R', 'R', GAS_CONSTANT, 'J/(mol K)'),
        constant('F', 'F', AVOGADRO * ELEMENTARY_CHARGE, 'C/mol'),
        constant('u', 'u', 1.66053906892e-27, 'kg'),
        // An ideal gas at 0 °C and normal pressure.
        constant('Vm', 'V', (GAS_CONSTANT * ZERO_CELSIUS) / ATMOSPHERE, 'm³/mol', { sub: 'm' }),
        // The same at 25 °C.
        constant('V25', 'V', (GAS_CONSTANT * (ZERO_CELSIUS + 25)) / ATMOSPHERE, 'm³/mol',
          { sub: '25' }),
        constant('T0', 'T', ZERO_CELSIUS, 'K', { sub: '0' }),
        constant('atm', 'atm', ATMOSPHERE, 'Pa'),
        // The thermochemical calorie, in joules.
        constant('cal', 'cal', 4.184, 'J'),
        // The usual rounded value at 25 °C, in mol/L as chemists write it.
        constant('Kw', 'K', 1.0e-14, 'mol²/L²', { sub: 'w' }),
      ],
    },
    {
      id: 'astronomy',
      constants: [
        constant('au', 'au', ASTRONOMICAL_UNIT, 'm'),
        // The light travels for one Julian year of 365.25 days.
        constant('ly', 'ly', SPEED_OF_LIGHT * JULIAN_YEAR, 'm'),
        constant('pc', 'pc', (ASTRONOMICAL_UNIT * 648000) / Math.PI, 'm'),
        constant('yr', 'a', JULIAN_YEAR, 's', { sub: 'J' }),
        constant('Msun', 'M', 1.98841e30, 'kg', { sub: '☉' }),
        // Nominal values of the IAU (resolution B3, 2015).
        constant('Rsun', 'R', 6.957e8, 'm', { sub: '☉' }),
        constant('Lsun', 'L', 3.828e26, 'W', { sub: '☉' }),
        constant('Mearth', 'M', 5.97217e24, 'kg', { sub: '⊕' }),
        constant('Rearth', 'R', 6.371e6, 'm', { sub: '⊕' }),
        // NASA, the Moon fact sheet: mass and semimajor axis.
        constant('Mmoon', 'M', 7.346e22, 'kg', { sub: '☽' }),
        constant('dmoon', 'd', 3.844e8, 'm', { sub: '☽' }),
      ],
    },
    {
      id: 'biology',
      constants: [
        // Round values for DNA and proteins, as used in the lab.
        constant('Mbp', 'M', 650, 'g/mol', { sub: 'bp' }),
        constant('Mnt', 'M', 330, 'g/mol', { sub: 'nt' }),
        constant('Maa', 'M', 110, 'g/mol', { sub: 'aa' }),
      ],
    },
  ];

  core.CONSTANTS = core.CONSTANT_GROUPS.flatMap((group) => group.constants);
})();
