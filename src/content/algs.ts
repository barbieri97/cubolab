/** Algoritmos. Cada lista é conferida em tests/content.test.ts: caso correto, distinto e sem estragar o resto. */
export interface Alg { name: string; alg: string; note?: string; group?: string }

export const OLL: Alg[] = [
  ["R U2 R2 F R F' U2 R' F R F'", 'Ponto'], ["r U r' U2 r U2 R' U2 R U' r'", 'Ponto'],
  ["f R U R' U' f' U' F R U R' U' F'", 'Ponto'], ["f R U R' U' f' U F R U R' U' F'", 'Ponto'],
  ["r' U2 R U R' U r", 'Quadrado'], ["r U2 R' U' R U' r'", 'Quadrado'],
  ["r U R' U R U2 r'", 'Raio pequeno'], ["r' U' R U' R' U2 r", 'Raio pequeno'],
  ["R U R' U' R' F R2 U R' U' F'", 'Peixe'], ["R U R' U R' F R F' R U2 R'", 'Peixe'],
  ["r U R' U R' F R F' R U2 r'", 'Raio pequeno'], ["M' R' U' R U' R' U2 R U' R r'", 'Raio pequeno'],
  ["F U R U' R2 F' R U R U' R'", 'Cavalo'], ["R' F R U R' F' R F U' F'", 'Cavalo'],
  ["r' U' r R' U' R U r' U r", 'Cavalo'], ["r U r' R U R' U' r U' r'", 'Cavalo'],
  ["R U R' U R' F R F' U2 R' F R F'", 'Ponto'], ["r U R' U R U2 r2 U' R U' R' U2 r", 'Ponto'],
  ["r' R U R U R' U' M' R' F R F'", 'Ponto'], ["r U R' U' M2 U R U' R' U' M'", 'Ponto'],
  ["R U2 R' U' R U R' U' R U' R'", 'Cruz pronta'], ["R U2 R2 U' R2 U' R2 U2 R", 'Cruz pronta'],
  ["R2 D' R U2 R' D R U2 R", 'Cruz pronta'], ["r U R' U' r' F R F'", 'Cruz pronta'],
  ["F' r U R' U' r' F R", 'Cruz pronta'], ["R U2 R' U' R U' R'", 'Cruz pronta'], ["R U R' U R U2 R'", 'Cruz pronta'],
  ["r U R' U' r' R U R U' R'", 'Cantos prontos'], ["R U R' U' R U' R' F' U' F R U R'", 'Desajeitado'],
  ["F R' F R2 U' R' U' R U R' F2", 'Desajeitado'], ["R' U' F U R U' R' F' R", 'Letra P'],
  ["L U F' U' L' U L F L'", 'Letra P'], ["R U R' U' R' F R F'", 'Letra T'],
  ["R U R2 U' R' F R U R U' F'", 'Letra C'], ["R U2 R2 F R F' R U2 R'", 'Peixe'],
  ["L' U' L U' L' U L U L F' L' F", 'Letra W'], ["F R' F' R U R U' R'", 'Peixe'],
  ["R U R' U R U' R' U' R' F R F'", 'Letra W'], ["L F' L' U' L U F U' L'", 'Raio grande'],
  ["R' F R U R' U' F' U R", 'Raio grande'], ["R U R' U R U2 R' F R U R' U' F'", 'Desajeitado'],
  ["R' U' R U' R' U2 R F R U R' U' F'", 'Desajeitado'], ["F' U' L' U L F", 'Letra P'],
  ["F U R U' R' F'", 'Letra P'], ["F R U R' U' F'", 'Letra T'], ["R' U' R' F R F' U R", 'Letra C'],
  ["R' U' R' F R F' R' F R F' U R", 'Letra L'], ["F R U R' U' R U R' U' F'", 'Letra L'],
  ["r U' r2 U r2 U r2 U' r", 'Letra L'], ["r' U r2 U' r2 U' r2 U r'", 'Letra L'],
  ["f R U R' U' R U R' U' f'", 'Linha'], ["R U R' U R U' B U' B' R'", 'Linha'],
  ["r' U' R U' R' U R U' R' U2 r", 'Letra L'], ["r U R' U R U' R' U R U2 r'", 'Letra L'],
  ["R' F R U R U' R2 F' R2 U' R' U R U R'", 'Linha'], ["r' U' r U' R' U R U' R' U R r' U r", 'Linha'],
  ["R U R' U' M' U R U' r'", 'Cantos prontos']
].map(([alg, group], i) => ({ name: `OLL ${i + 1}`, alg, group }))

export const PLL: Alg[] = [
  { name: 'Ua', alg: "M2 U M U2 M' U M2", group: 'Só meios' }, { name: 'Ub', alg: "M2 U' M U2 M' U' M2", group: 'Só meios' },
  { name: 'H', alg: 'M2 U M2 U2 M2 U M2', group: 'Só meios' }, { name: 'Z', alg: "M' U M2 U M2 U M' U2 M2 U'", group: 'Só meios' },
  { name: 'Aa', alg: "x R' U R' D2 R U' R' D2 R2 x'", group: 'Só cantos' }, { name: 'Ab', alg: "x R2 D2 R U R' D2 R U' R x'", group: 'Só cantos' },
  { name: 'E', alg: "x' R U' R' D R U R' D' R U R' D R U' R' D' x", group: 'Só cantos' },
  { name: 'T', alg: "R U R' U' R' F R2 U' R' U' R U R' F'", group: 'Cantos vizinhos' },
  { name: 'Ja', alg: "x R2 F R F' R U2 r' U r U2 x'", group: 'Cantos vizinhos' },
  { name: 'Jb', alg: "R U R' F' R U R' U' R' F R2 U' R'", group: 'Cantos vizinhos' },
  { name: 'Ra', alg: "R U' R' U' R U R D R' U' R D' R' U2 R'", group: 'Cantos vizinhos' },
  { name: 'Rb', alg: "R' U2 R U2 R' F R U R' U' R' F' R2", group: 'Cantos vizinhos' },
  { name: 'F', alg: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R", group: 'Cantos vizinhos' },
  { name: 'Ga', alg: "R2 U R' U R' U' R U' R2 U' D R' U R D'", group: 'Ciclos G' }, { name: 'Gb', alg: "R' U' R U D' R2 U R' U R U' R U' R2 D", group: 'Ciclos G' },
  { name: 'Gc', alg: "R2 U' R U' R U R' U R2 U D' R U' R' D", group: 'Ciclos G' }, { name: 'Gd', alg: "R U R' U' D R2 U' R U' R' U R' U R2 D'", group: 'Ciclos G' },
  { name: 'Y', alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'", group: 'Cantos opostos' },
  { name: 'V', alg: "R' U R U' R' f' U' R U2 R' U' R U' R' f R", group: 'Cantos opostos' },
  { name: 'Na', alg: "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'", group: 'Cantos opostos' },
  { name: 'Nb', alg: "R' U R U' R' F' U' F R U R' F R' F' R U' R", group: 'Cantos opostos' }
]

export const OLL_EDGES: Alg[] = [
  { name: 'Linha', alg: "F R U R' U' F'", note: 'Segure a linha na horizontal.' },
  { name: 'Letra L', alg: "f R U R' U' f'", note: 'Os dois meios prontos ficam na frente e à direita.' },
  { name: 'Ponto', alg: "F R U R' U' F' f R U R' U' f'", note: 'É a linha seguida da letra L.' }
]
export const OLL_CORNERS: Alg[] = [
  { name: 'Sune', alg: "R U R' U R U2 R'" }, { name: 'Antisune', alg: "R U2 R' U' R U' R'" },
  { name: 'H', alg: "R U R' U R U' R' U R U2 R'" }, { name: 'Pi', alg: "R U2 R2 U' R2 U' R2 U2 R" },
  { name: 'Faróis (U)', alg: "R2 D R' U2 R D' R' U2 R'" }, { name: 'Letra T', alg: "r U R' U' r' F R F'" },
  { name: 'Gravata (L)', alg: "F' r U R' U' r' F R" }
]
export const pllNamed = (...names: string[]): Alg[] => names.map((n) => PLL.find((p) => p.name === n)!)

export const F2L: Alg[] = [
  { name: 'Básico 1', alg: "U R U' R'" }, { name: 'Básico 2', alg: "U' F' U F" }, { name: 'Básico 3', alg: "R U R'" }, { name: 'Básico 4', alg: "F' U' F" },
  { name: 'Esconder e juntar 1', alg: "U' R U' R' U R U R'" }, { name: 'Esconder e juntar 2', alg: "U' R U R' U R U R'" },
  { name: 'Separar primeiro', alg: "U R U2 R' U R U' R'" }, { name: 'Branco para cima', alg: "R U2 R' U' R U R'" },
  { name: 'Só falta o canto', alg: "R U R' U' R U R' U' R U R'" }, { name: 'Só falta o meio', alg: "U R U' R' U' F' U F" },
  { name: 'Meio virado no encaixe', alg: "R U' R' U F' U F" }, { name: 'Canto pronto, meio virado', alg: "R U' R' U F' U2 F U2 F' U F" }
]

export const ORTEGA_OLL: Alg[] = [
  { name: 'Sune', alg: "R U R' U R U2 R'" }, { name: 'Antisune', alg: "R U2 R' U' R U' R'" }, { name: 'H', alg: 'R2 U2 R U2 R2' },
  { name: 'Pi', alg: "F R U R' U' R U R' U' F'" }, { name: 'U', alg: "F R U R' U' F'" },
  { name: 'T', alg: "R U R' U' R' F R F'" }, { name: 'L', alg: "F R' F' R U R U' R'" }
]
export const ORTEGA_PBL: Alg[] = [
  { name: 'Vizinhos em cima', alg: "R U R' U' R' F R2 U' R' U' R U R' F'", note: 'Camada de baixo pronta.' },
  { name: 'Opostos em cima', alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'", note: 'Camada de baixo pronta.' },
  { name: 'Vizinhos nas duas', alg: "R2 U' R2 U2 F2 U' R2", note: 'Um par pronto em cada camada.' },
  { name: 'Opostos nas duas', alg: 'R2 F2 R2', note: 'Nenhum par pronto.' },
  { name: 'Vizinhos em cima, opostos embaixo', alg: "R U' R F2 R' U R'", note: 'Só um par pronto, na camada de cima.' }
]
export const CLL: Alg[] = [
  { name: 'Sune', alg: "R U R' U R U2 R'" }, { name: 'Antisune', alg: "R U2 R' U' R U' R'" },
  { name: 'Sune com troca', alg: "L' U2 L U2 L F' L' F" }, { name: 'H', alg: "R U R' U R U' R' U R U2 R'" },
  { name: 'H em 5 giros', alg: 'R2 U2 R U2 R2' }, { name: 'Pi', alg: "R U2 R2 U' R2 U' R2 U2 R" }, { name: 'Pi com troca', alg: "F R U R' U' R U R' U' F'" },
  { name: 'U', alg: "F R U R' U' F'" }, { name: 'T', alg: "R U R' U' R' F R F'" }, { name: 'L', alg: "F R' F' R U R U' R'" }
]

/** Calculados por busca exaustiva no motor (giros R, L e U), por isso são os mais curtos possíveis. */
export const PYRA_LL: Alg[] = [
  { name: 'Ciclo para um lado', alg: "R U R' U R U R'" }, { name: 'Ciclo para o outro lado', alg: "R U' R' U' R U' R'" },
  { name: 'Ciclo com viradas 1', alg: "L R U R' U' L'" }, { name: 'Ciclo com viradas 2', alg: "L U R U' R' L'" },
  { name: 'Dois meios virados', alg: "L R' L' R U' R U R'" }
]
export const PYRA_INSERT: Alg[] = [
  { name: 'Meio à direita', alg: "R' L R L'" }, { name: 'Meio à esquerda', alg: "L R' L' R" }
]
export const PYRA_L4E: Alg[] = [
  { name: 'Ciclo de três 1', alg: "R U R' U'" }, { name: 'Ciclo de três 2', alg: "U R U' R'" }, { name: 'Ciclo de três 3', alg: "L' U' L U" }, { name: 'Ciclo de três 4', alg: "U' L' U L" },
  { name: 'Duas trocas 1', alg: "R U R' L' U' L" }, { name: 'Duas trocas 2', alg: "R U' R' L' U L" }, { name: 'Duas trocas 3', alg: "L' U' L R U R'" }, { name: 'Duas trocas 4', alg: "L' U L R U' R'" },
  { name: 'Dois virados', alg: "U L' U L U' R U' R'" }, { name: 'Ciclo com um virado', alg: "R U' R' L' U' L U'" }
]

export const FOUR = {
  centerBars: "Rw U2 Rw'", centerSwapUF: "Rw' F2 Rw2 U2 Rw'", centerSwapLR: 'Rw2 U2 D2 Rw2',
  pairSimple: "Uw' R U R' Uw", pairFlip: "Uw' R U R' F R' F' R Uw", flip: "R U R' F R' F' R",
  ollParity: "Rw U2 x Rw U2 Rw U2 Rw' U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw'", pllParity: '2R2 U2 2R2 Uw2 2R2 Uw2 U2'
}
