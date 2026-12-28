import type {
  BankTile,
  CrossmathPuzzle,
  Difficulty,
  EmptyCell,
  EquationDef,
  GameMode,
  GridCell,
  MathOperator,
  NumberCell,
} from '../types';
import { getDailySite, ETHIOPIAN_SITES } from '../data/sites';
import { createSeededRng, getTodayKey, hashString } from './geez';

export interface EquationEvaluation {
  equationId: string;
  status: 'incomplete' | 'correct' | 'wrong';
  a: number | null;
  b: number | null;
  result: number | null;
  op: MathOperator;
  expectedResult: number | null;
}

export function applyOp(a: number, op: MathOperator, b: number): number | null {
  switch (op) {
    case '+':
      return a + b;
    case '-':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      if (b === 0 || a % b !== 0) return null;
      return a / b;
  }
}

function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick<T>(rng: () => number, items: T[]): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffle<T>(rng: () => number, arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeEmptyGrid(rows: number, cols: number): GridCell[][] {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col): EmptyCell => ({ kind: 'empty', row, col }))
  );
}

function setNum(grid: GridCell[][], row: number, col: number, solution: number): void {
  grid[row][col] = {
    kind: 'number',
    row,
    col,
    solution,
    isGiven: true,
    placedTileId: null,
  };
}

function setOp(grid: GridCell[][], row: number, col: number, op: MathOperator | '='): void {
  grid[row][col] = {
    kind: 'operator',
    row,
    col,
    op,
  };
}

function makeEq(
  id: string,
  orientation: 'h' | 'v',
  r: number,
  c: number,
  op: MathOperator
): EquationDef {
  const cells =
    orientation === 'h'
      ? [
          { row: r, col: c },
          { row: r, col: c + 1 },
          { row: r, col: c + 2 },
          { row: r, col: c + 3 },
          { row: r, col: c + 4 },
        ]
      : [
          { row: r, col: c },
          { row: r + 1, col: c },
          { row: r + 2, col: c },
          { row: r + 3, col: c },
          { row: r + 4, col: c },
        ];
  return { id, orientation, cells, operators: [op] };
}

/** Picks a valid second operand and operator yielding a positive integer within [1, maxVal] */
function pickRightOperand(
  rng: () => number,
  a: number,
  allowedOps: MathOperator[],
  maxVal: number
): { op: MathOperator; b: number; result: number } | null {
  const ops = shuffle(rng, allowedOps);
  for (const op of ops) {
    if (op === '+') {
      const upper = Math.min(25, maxVal - a);
      if (upper >= 2) {
        const b = randInt(rng, 2, upper);
        return { op, b, result: a + b };
      }
    } else if (op === '-') {
      const upper = Math.min(25, a - 1);
      if (upper >= 2) {
        const b = randInt(rng, 2, upper);
        return { op, b, result: a - b };
      }
    } else if (op === '×') {
      const upper = Math.min(12, Math.floor(maxVal / a));
      if (a >= 2 && upper >= 2) {
        const b = randInt(rng, 2, upper);
        return { op, b, result: a * b };
      }
    } else if (op === '÷') {
      const divisors: number[] = [];
      for (let d = 2; d <= Math.min(12, Math.floor(a / 2)); d++) {
        if (a % d === 0 && a / d >= 2) divisors.push(d);
      }
      if (divisors.length > 0) {
        const b = pick(rng, divisors);
        return { op, b, result: a / b };
      }
    }
  }
  return null;
}

/** Picks a valid first operand and operator yielding a positive integer within [1, maxVal] */
function pickLeftOperand(
  rng: () => number,
  b: number,
  allowedOps: MathOperator[],
  maxVal: number
): { op: MathOperator; a: number; result: number } | null {
  const ops = shuffle(rng, allowedOps);
  for (const op of ops) {
    if (op === '+') {
      const upper = Math.min(25, maxVal - b);
      if (upper >= 2) {
        const a = randInt(rng, 2, upper);
        return { op, a, result: a + b };
      }
    } else if (op === '-') {
      const upper = Math.min(maxVal, b + 28);
      if (upper >= b + 2) {
        const a = randInt(rng, b + 2, upper);
        return { op, a, result: a - b };
      }
    } else if (op === '×') {
      const upper = Math.min(12, Math.floor(maxVal / b));
      if (b >= 2 && upper >= 2) {
        const a = randInt(rng, 2, upper);
        return { op, a, result: a * b };
      }
    } else if (op === '÷') {
      const upperQ = Math.min(12, Math.floor(maxVal / b));
      if (b >= 2 && upperQ >= 2) {
        const q = randInt(rng, 2, upperQ);
        return { op, a: b * q, result: q };
      }
    }
  }
  return null;
}

/** Picks an operator connecting two fixed operands a and b with positive integer result */
function pickConnectorOp(
  rng: () => number,
  a: number,
  b: number,
  allowedOps: MathOperator[],
  maxVal: number
): { op: MathOperator; result: number } | null {
  const ops = shuffle(rng, allowedOps);
  for (const op of ops) {
    const res = applyOp(a, op, b);
    if (res !== null && Number.isInteger(res) && res >= 1 && res <= maxVal) {
      return { op, result: res };
    }
  }
  return null;
}

/** Builds a valid 5x5 Easy 3x3 crossmath square using allowed operators */
function buildEasySquare(
  rng: () => number,
  allowedOps: MathOperator[]
): { grid: GridCell[][]; equations: EquationDef[] } | null {
  const onlyPlusMinus = allowedOps.every((op) => op === '+' || op === '-');
  const hasPlus = allowedOps.includes('+');
  const hasMinus = allowedOps.includes('-');

  if (onlyPlusMinus && hasPlus && hasMinus) {
    const variant = Math.floor(rng() * 4);
    let a: number, b: number, c: number, d: number;
    let opH1: MathOperator, opH2: MathOperator, opH3: MathOperator;
    let opV1: MathOperator, opV2: MathOperator, opV3: MathOperator;
    let r0: number, r1: number, r2: number, c0: number, c1: number;

    if (variant === 0) {
      a = randInt(rng, 2, 14);
      b = randInt(rng, 2, 14);
      c = randInt(rng, 2, 14);
      d = randInt(rng, 2, 14);
      opH1 = '+'; opH2 = '+'; opH3 = '+';
      opV1 = '+'; opV2 = '+'; opV3 = '+';
      r0 = a + b; r1 = c + d; r2 = r0 + r1; c0 = a + c; c1 = b + d;
    } else if (variant === 1) {
      d = randInt(rng, 2, 9);
      b = randInt(rng, d + 1, d + 12);
      c = randInt(rng, d + 1, d + 12);
      a = randInt(rng, 2, 14);
      opH1 = '+'; opH2 = '-'; opH3 = '+';
      opV1 = '+'; opV2 = '-'; opV3 = '+';
      r0 = a + b; r1 = c - d; r2 = r0 + r1; c0 = a + c; c1 = b - d;
    } else if (variant === 2) {
      b = randInt(rng, 2, 10);
      d = randInt(rng, 2, 10);
      a = randInt(rng, b + 2, b + 14);
      c = randInt(rng, d + 2, d + 14);
      opH1 = '-'; opH2 = '-'; opH3 = '-';
      opV1 = '+'; opV2 = '+'; opV3 = '+';
      r0 = a - b; r1 = c - d; r2 = r0 + r1; c0 = a + c; c1 = b + d;
    } else {
      c = randInt(rng, 2, 10);
      d = randInt(rng, 2, 10);
      a = randInt(rng, c + 1, c + 13);
      b = randInt(rng, d + 1, d + 13);
      opH1 = '+'; opH2 = '+'; opH3 = '+';
      opV1 = '-'; opV2 = '-'; opV3 = '-';
      r0 = a + b; r1 = c + d; r2 = r0 - r1; c0 = a - c; c1 = b - d;
    }

    const vals = [a, b, r0, c, d, r1, c0, c1, r2];
    if (vals.some((v) => v < 1 || v > 60)) return null;

    const grid = makeEmptyGrid(5, 5);
    setNum(grid, 0, 0, a);  setOp(grid, 0, 1, opH1); setNum(grid, 0, 2, b);  setOp(grid, 0, 3, '='); setNum(grid, 0, 4, r0);
    setOp(grid, 1, 0, opV1);                         setOp(grid, 1, 2, opV2);                        setOp(grid, 1, 4, opV3);
    setNum(grid, 2, 0, c);  setOp(grid, 2, 1, opH2); setNum(grid, 2, 2, d);  setOp(grid, 2, 3, '='); setNum(grid, 2, 4, r1);
    setOp(grid, 3, 0, '=');                          setOp(grid, 3, 2, '=');                         setOp(grid, 3, 4, '=');
    setNum(grid, 4, 0, c0); setOp(grid, 4, 1, opH3); setNum(grid, 4, 2, c1); setOp(grid, 4, 3, '='); setNum(grid, 4, 4, r2);

    const equations: EquationDef[] = [
      makeEq('h0', 'h', 0, 0, opH1),
      makeEq('h1', 'h', 2, 0, opH2),
      makeEq('h2', 'h', 4, 0, opH3),
      makeEq('v0', 'v', 0, 0, opV1),
      makeEq('v1', 'v', 0, 2, opV2),
      makeEq('v2', 'v', 0, 4, opV3),
    ];

    return { grid, equations };
  }

  // Flexible 5x5 square supporting any custom operator subset (+, -, ×, ÷)
  if (allowedOps.length === 1 && allowedOps[0] === '+') {
    const a = randInt(rng, 2, 14);
    const b = randInt(rng, 2, 14);
    const c = randInt(rng, 2, 14);
    const d = randInt(rng, 2, 14);
    const r0 = a + b, r1 = c + d, c0 = a + c, c1 = b + d, r2 = r0 + r1;
    if (r2 > 60) return null;
    const grid = makeEmptyGrid(5, 5);
    setNum(grid, 0, 0, a);  setOp(grid, 0, 1, '+'); setNum(grid, 0, 2, b);  setOp(grid, 0, 3, '='); setNum(grid, 0, 4, r0);
    setOp(grid, 1, 0, '+');                         setOp(grid, 1, 2, '+');                         setOp(grid, 1, 4, '+');
    setNum(grid, 2, 0, c);  setOp(grid, 2, 1, '+'); setNum(grid, 2, 2, d);  setOp(grid, 2, 3, '='); setNum(grid, 2, 4, r1);
    setOp(grid, 3, 0, '=');                         setOp(grid, 3, 2, '=');                         setOp(grid, 3, 4, '=');
    setNum(grid, 4, 0, c0); setOp(grid, 4, 1, '+'); setNum(grid, 4, 2, c1); setOp(grid, 4, 3, '='); setNum(grid, 4, 4, r2);
    return {
      grid,
      equations: [
        makeEq('h0', 'h', 0, 0, '+'),
        makeEq('h1', 'h', 2, 0, '+'),
        makeEq('h2', 'h', 4, 0, '+'),
        makeEq('v0', 'v', 0, 0, '+'),
        makeEq('v1', 'v', 0, 2, '+'),
        makeEq('v2', 'v', 0, 4, '+'),
      ],
    };
  }

  if (allowedOps.length === 1 && allowedOps[0] === '-') {
    // (a-b) - (c-d) = (a-c) - (b-d)
    const d = randInt(rng, 2, 7);
    const b = randInt(rng, d + 1, d + 9);
    const c = randInt(rng, d + 2, d + 12);
    const a = randInt(rng, Math.max(b + c - d + 2, b + 2), 60);
    const r0 = a - b, r1 = c - d, c0 = a - c, c1 = b - d, r2 = r0 - r1;
    if ([a, b, c, d, r0, r1, c0, c1, r2].some((v) => v < 1 || v > 60)) return null;
    const grid = makeEmptyGrid(5, 5);
    setNum(grid, 0, 0, a);  setOp(grid, 0, 1, '-'); setNum(grid, 0, 2, b);  setOp(grid, 0, 3, '='); setNum(grid, 0, 4, r0);
    setOp(grid, 1, 0, '-');                         setOp(grid, 1, 2, '-');                         setOp(grid, 1, 4, '-');
    setNum(grid, 2, 0, c);  setOp(grid, 2, 1, '-'); setNum(grid, 2, 2, d);  setOp(grid, 2, 3, '='); setNum(grid, 2, 4, r1);
    setOp(grid, 3, 0, '=');                         setOp(grid, 3, 2, '=');                         setOp(grid, 3, 4, '=');
    setNum(grid, 4, 0, c0); setOp(grid, 4, 1, '-'); setNum(grid, 4, 2, c1); setOp(grid, 4, 3, '='); setNum(grid, 4, 4, r2);
    return {
      grid,
      equations: [
        makeEq('h0', 'h', 0, 0, '-'),
        makeEq('h1', 'h', 2, 0, '-'),
        makeEq('h2', 'h', 4, 0, '-'),
        makeEq('v0', 'v', 0, 0, '-'),
        makeEq('v1', 'v', 0, 2, '-'),
        makeEq('v2', 'v', 0, 4, '-'),
      ],
    };
  }

  // Generic 3x3 cross using selected operators (handles ×, ÷, and mixed subsets cleanly)
  const ops = allowedOps;
  const maxVal = allowedOps.includes('×') ? 144 : 99;
  const starterPool = allowedOps.includes('÷')
    ? [12, 16, 18, 24, 30, 36, 48, 60, 72]
    : [2, 3, 4, 5, 6, 8, 9, 10, 12];
  const n00 = pick(rng, starterPool);
  const eqH0 = pickRightOperand(rng, n00, ops, maxVal);
  if (!eqH0) return null;
  const eqV0 = pickRightOperand(rng, n00, ops, maxVal);
  if (!eqV0) return null;
  const eqV1 = pickRightOperand(rng, eqH0.b, ops, maxVal);
  if (!eqV1) return null;
  const eqH1 = pickConnectorOp(rng, eqV0.b, eqV1.b, ops, maxVal);
  if (!eqH1) return null;
  const eqV2 = pickConnectorOp(rng, eqH0.result, eqH1.result, ops, maxVal);
  if (!eqV2) return null;
  const eqH2 = pickConnectorOp(rng, eqV0.result, eqV1.result, ops, maxVal);
  if (!eqH2 || eqH2.result !== eqV2.result) return null;

  const grid = makeEmptyGrid(5, 5);
  setNum(grid, 0, 0, n00);          setOp(grid, 0, 1, eqH0.op); setNum(grid, 0, 2, eqH0.b);      setOp(grid, 0, 3, '='); setNum(grid, 0, 4, eqH0.result);
  setOp(grid, 1, 0, eqV0.op);                                   setOp(grid, 1, 2, eqV1.op);                              setOp(grid, 1, 4, eqV2.op);
  setNum(grid, 2, 0, eqV0.b);       setOp(grid, 2, 1, eqH1.op); setNum(grid, 2, 2, eqV1.b);      setOp(grid, 2, 3, '='); setNum(grid, 2, 4, eqH1.result);
  setOp(grid, 3, 0, '=');                                       setOp(grid, 3, 2, '=');                                  setOp(grid, 3, 4, '=');
  setNum(grid, 4, 0, eqV0.result);  setOp(grid, 4, 1, eqH2.op); setNum(grid, 4, 2, eqV1.result); setOp(grid, 4, 3, '='); setNum(grid, 4, 4, eqV2.result);

  return {
    grid,
    equations: [
      makeEq('h0', 'h', 0, 0, eqH0.op),
      makeEq('h1', 'h', 2, 0, eqH1.op),
      makeEq('h2', 'h', 4, 0, eqH2.op),
      makeEq('v0', 'v', 0, 0, eqV0.op),
      makeEq('v1', 'v', 0, 2, eqV1.op),
      makeEq('v2', 'v', 0, 4, eqV2.op),
    ],
  };
}

/** Builds a valid 7x7 Medium interlocking puzzle (6 equations) using allowed operators */
function buildMediumCross(
  rng: () => number,
  allowedOps: MathOperator[]
): { grid: GridCell[][]; equations: EquationDef[] } | null {
  const ops: MathOperator[] = allowedOps;
  const maxVal = allowedOps.includes('×') ? 144 : 99;

  const n00 = allowedOps.includes('÷')
    ? pick(rng, [12, 16, 18, 20, 24, 30, 32, 36, 40, 48])
    : randInt(rng, 3, 18);
  const eq1 = pickRightOperand(rng, n00, ops, maxVal);
  if (!eq1) return null;
  const n02 = eq1.b;
  const n04 = eq1.result;

  const eq2 = pickRightOperand(rng, n02, ops, maxVal);
  if (!eq2) return null;
  const n22 = eq2.b;
  const n42 = eq2.result;

  const eq3 = pickRightOperand(rng, n22, ops, maxVal);
  if (!eq3) return null;
  const n24 = eq3.b;
  const n26 = eq3.result;

  const eq4 = pickLeftOperand(rng, n42, ops, maxVal);
  if (!eq4) return null;
  const n40 = eq4.a;
  const n44 = eq4.result;

  const eq5 = pickConnectorOp(rng, n24, n44, ops, maxVal);
  if (!eq5) return null;
  const n64 = eq5.result;

  const eq6 = pickRightOperand(rng, n26, ops, maxVal);
  if (!eq6) return null;
  const n46 = eq6.b;
  const n66 = eq6.result;

  const all = [n00, n02, n04, n22, n42, n24, n26, n40, n44, n64, n46, n66];
  if (all.some((v) => v < 1 || v > maxVal)) return null;

  const grid = makeEmptyGrid(7, 7);
  // Eq1 (H): (0,0) op (0,2) = (0,4)
  setNum(grid, 0, 0, n00); setOp(grid, 0, 1, eq1.op); setNum(grid, 0, 2, n02); setOp(grid, 0, 3, '='); setNum(grid, 0, 4, n04);
  // Eq2 (V): (0,2) op (2,2) = (4,2)
  setOp(grid, 1, 2, eq2.op); setNum(grid, 2, 2, n22); setOp(grid, 3, 2, '='); setNum(grid, 4, 2, n42);
  // Eq3 (H): (2,2) op (2,4) = (2,6)
  setOp(grid, 2, 3, eq3.op); setNum(grid, 2, 4, n24); setOp(grid, 2, 5, '='); setNum(grid, 2, 6, n26);
  // Eq4 (H): (4,0) op (4,2) = (4,4)
  setNum(grid, 4, 0, n40); setOp(grid, 4, 1, eq4.op); setOp(grid, 4, 3, '='); setNum(grid, 4, 4, n44);
  // Eq5 (V): (2,4) op (4,4) = (6,4)
  setOp(grid, 3, 4, eq5.op); setOp(grid, 5, 4, '='); setNum(grid, 6, 4, n64);
  // Eq6 (V): (2,6) op (4,6) = (6,6)
  setOp(grid, 3, 6, eq6.op); setNum(grid, 4, 6, n46); setOp(grid, 5, 6, '='); setNum(grid, 6, 6, n66);

  const equations: EquationDef[] = [
    makeEq('h0', 'h', 0, 0, eq1.op),
    makeEq('v1', 'v', 0, 2, eq2.op),
    makeEq('h2', 'h', 2, 2, eq3.op),
    makeEq('h4', 'h', 4, 0, eq4.op),
    makeEq('v4', 'v', 2, 4, eq5.op),
    makeEq('v6', 'v', 2, 6, eq6.op),
  ];

  return { grid, equations };
}

/** Builds a valid 7x7 Expert/Master interlocking puzzle (7 equations) using allowed operators */
function buildHardCross(
  rng: () => number,
  allowedOps: MathOperator[]
): { grid: GridCell[][]; equations: EquationDef[] } | null {
  const allOps: MathOperator[] = allowedOps;
  const maxVal = allowedOps.includes('×') ? 144 : 120;

  // Start from a rich composite number when division/multiplication is enabled
  const compositeStarters = [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48];
  const n00 =
    allowedOps.includes('÷') && rng() < 0.85
      ? pick(rng, compositeStarters)
      : randInt(rng, 8, 36);

  const eq1 = pickRightOperand(rng, n00, allOps, maxVal);
  if (!eq1) return null;
  const n02 = eq1.b;
  const n04 = eq1.result;

  const eqV0 = pickRightOperand(rng, n00, allOps, maxVal);
  if (!eqV0) return null;
  const n20 = eqV0.b;
  const n40 = eqV0.result;

  const eqV2 = pickRightOperand(rng, n02, allOps, maxVal);
  if (!eqV2) return null;
  const n22 = eqV2.b;
  const n42 = eqV2.result;

  const eqH4 = pickConnectorOp(rng, n40, n42, allOps, maxVal);
  if (!eqH4) return null;
  const n44 = eqH4.result;

  const eqH2 = pickRightOperand(rng, n22, allOps, maxVal);
  if (!eqH2) return null;
  const n24 = eqH2.b;
  const n26 = eqH2.result;

  const eqV4 = pickConnectorOp(rng, n24, n44, allOps, maxVal);
  if (!eqV4) return null;
  const n64 = eqV4.result;

  const eqV6 = pickRightOperand(rng, n26, allOps, maxVal);
  if (!eqV6) return null;
  const n46 = eqV6.b;
  const n66 = eqV6.result;

  const usedOps = new Set<MathOperator>([eq1.op, eqV0.op, eqV2.op, eqH4.op, eqH2.op, eqV4.op, eqV6.op]);
  // Guarantee variety when all 3 core Expert ops are enabled
  if (
    allowedOps.includes('+') &&
    allowedOps.includes('×') &&
    allowedOps.includes('÷') &&
    (!usedOps.has('+') || !usedOps.has('×') || !usedOps.has('÷'))
  ) {
    return null;
  }

  const all = [n00, n02, n04, n20, n40, n22, n42, n44, n24, n26, n64, n46, n66];
  if (all.some((v) => v < 1 || v > maxVal)) return null;

  const grid = makeEmptyGrid(7, 7);
  setNum(grid, 0, 0, n00); setOp(grid, 0, 1, eq1.op); setNum(grid, 0, 2, n02); setOp(grid, 0, 3, '='); setNum(grid, 0, 4, n04);
  setOp(grid, 1, 0, eqV0.op); setNum(grid, 2, 0, n20); setOp(grid, 3, 0, '='); setNum(grid, 4, 0, n40);
  setOp(grid, 1, 2, eqV2.op); setNum(grid, 2, 2, n22); setOp(grid, 3, 2, '='); setNum(grid, 4, 2, n42);
  setOp(grid, 4, 1, eqH4.op); setOp(grid, 4, 3, '='); setNum(grid, 4, 4, n44);
  setOp(grid, 2, 3, eqH2.op); setNum(grid, 2, 4, n24); setOp(grid, 2, 5, '='); setNum(grid, 2, 6, n26);
  setOp(grid, 3, 4, eqV4.op); setOp(grid, 5, 4, '='); setNum(grid, 6, 4, n64);
  setOp(grid, 3, 6, eqV6.op); setNum(grid, 4, 6, n46); setOp(grid, 5, 6, '='); setNum(grid, 6, 6, n66);

  const equations: EquationDef[] = [
    makeEq('h0', 'h', 0, 0, eq1.op),
    makeEq('v0', 'v', 0, 0, eqV0.op),
    makeEq('v2', 'v', 0, 2, eqV2.op),
    makeEq('h4', 'h', 4, 0, eqH4.op),
    makeEq('h2', 'h', 2, 2, eqH2.op),
    makeEq('v4', 'v', 2, 4, eqV4.op),
    makeEq('v6', 'v', 2, 6, eqV6.op),
  ];

  return { grid, equations };
}

/** Fallback guaranteed Easy square if RNG hits unusual rejections */
function buildFallbackSquare(): { grid: GridCell[][]; equations: EquationDef[] } {
  const grid = makeEmptyGrid(5, 5);
  setNum(grid, 0, 0, 6);  setOp(grid, 0, 1, '+'); setNum(grid, 0, 2, 5);  setOp(grid, 0, 3, '='); setNum(grid, 0, 4, 11);
  setOp(grid, 1, 0, '+');                         setOp(grid, 1, 2, '+');                        setOp(grid, 1, 4, '+');
  setNum(grid, 2, 0, 4);  setOp(grid, 2, 1, '+'); setNum(grid, 2, 2, 3);  setOp(grid, 2, 3, '='); setNum(grid, 2, 4, 7);
  setOp(grid, 3, 0, '=');                         setOp(grid, 3, 2, '=');                        setOp(grid, 3, 4, '=');
  setNum(grid, 4, 0, 10); setOp(grid, 4, 1, '+'); setNum(grid, 4, 2, 8);  setOp(grid, 4, 3, '='); setNum(grid, 4, 4, 18);
  return {
    grid,
    equations: [
      makeEq('h0', 'h', 0, 0, '+'),
      makeEq('h1', 'h', 2, 0, '+'),
      makeEq('h2', 'h', 4, 0, '+'),
      makeEq('v0', 'v', 0, 0, '+'),
      makeEq('v1', 'v', 0, 2, '+'),
      makeEq('v2', 'v', 0, 4, '+'),
    ],
  };
}

/** Fallback guaranteed Expert crossmath containing +, -, ×, and ÷ */
function buildHardFallback(): { grid: GridCell[][]; equations: EquationDef[] } {
  const grid = makeEmptyGrid(7, 7);
  // h0: 12 ÷ 3 = 4
  setNum(grid, 0, 0, 12); setOp(grid, 0, 1, '÷'); setNum(grid, 0, 2, 3); setOp(grid, 0, 3, '='); setNum(grid, 0, 4, 4);
  // v0: 12 × 5 = 60
  setOp(grid, 1, 0, '×'); setNum(grid, 2, 0, 5); setOp(grid, 3, 0, '='); setNum(grid, 4, 0, 60);
  // v2: 3 × 6 = 18
  setOp(grid, 1, 2, '×'); setNum(grid, 2, 2, 6); setOp(grid, 3, 2, '='); setNum(grid, 4, 2, 18);
  // h4: 60 - 18 = 42
  setOp(grid, 4, 1, '-'); setOp(grid, 4, 3, '='); setNum(grid, 4, 4, 42);
  // h2: 6 + 8 = 14
  setOp(grid, 2, 3, '+'); setNum(grid, 2, 4, 8); setOp(grid, 2, 5, '='); setNum(grid, 2, 6, 14);
  // v4: 8 + 42 = 50
  setOp(grid, 3, 4, '+'); setOp(grid, 5, 4, '='); setNum(grid, 6, 4, 50);
  // v6: 14 × 4 = 56
  setOp(grid, 3, 6, '×'); setNum(grid, 4, 6, 4); setOp(grid, 5, 6, '='); setNum(grid, 6, 6, 56);
  return {
    grid,
    equations: [
      makeEq('h0', 'h', 0, 0, '÷'),
      makeEq('v0', 'v', 0, 0, '×'),
      makeEq('v2', 'v', 0, 2, '×'),
      makeEq('h4', 'h', 4, 0, '-'),
      makeEq('h2', 'h', 2, 2, '+'),
      makeEq('v4', 'v', 2, 4, '+'),
      makeEq('v6', 'v', 2, 6, '×'),
    ],
  };
}

/** Checks that hiding the chosen blanks allows deterministic step-by-step solving */
function isProgressivelySolvable(equations: EquationDef[], blankKeys: Set<string>): boolean {
  const remaining = new Set(blankKeys);
  let progressed = true;
  while (progressed && remaining.size > 0) {
    progressed = false;
    for (const eq of equations) {
      const numCoords = [eq.cells[0], eq.cells[2], eq.cells[4]];
      const missing = numCoords.filter((pt) => remaining.has(`${pt.row},${pt.col}`));
      if (missing.length === 1) {
        remaining.delete(`${missing[0].row},${missing[0].col}`);
        progressed = true;
      }
    }
  }
  return remaining.size === 0;
}

function chooseBlanks(
  rng: () => number,
  grid: GridCell[][],
  equations: EquationDef[],
  targetCount: number
): Set<string> {
  const numberKeys: string[] = [];
  for (const row of grid) {
    for (const cell of row) {
      if (cell.kind === 'number') {
        numberKeys.push(`${cell.row},${cell.col}`);
      }
    }
  }

  // Try to pick a progressively solvable set of exact targetCount blanks
  for (let attempt = 0; attempt < 40; attempt++) {
    const candidates = shuffle(rng, numberKeys).slice(0, targetCount);
    const set = new Set(candidates);
    if (isProgressivelySolvable(equations, set)) {
      return set;
    }
  }

  // Greedy fallback: keep adding blanks as long as the puzzle remains progressively solvable
  const chosen = new Set<string>();
  for (const key of shuffle(rng, numberKeys)) {
    if (chosen.size >= targetCount) break;
    chosen.add(key);
    if (!isProgressivelySolvable(equations, chosen)) {
      chosen.delete(key);
    }
  }
  return chosen;
}

export function generateCrossmathPuzzle(
  mode: GameMode,
  difficulty: Difficulty,
  dateKey?: string,
  allowedOperators?: MathOperator[],
  fixedSeed?: number
): CrossmathPuzzle {
  const resolvedDateKey = dateKey ?? getTodayKey();
  const seedBase =
    typeof fixedSeed === 'number' && Number.isFinite(fixedSeed)
      ? fixedSeed >>> 0
      : mode === 'daily'
      ? hashString(`hisab-daily-${resolvedDateKey}`)
      : hashString(`hisab-${mode}-${difficulty}-${Date.now()}-${Math.random()}`);
  const rng = createSeededRng(seedBase);

  const effectiveDifficulty: Difficulty = mode === 'daily' ? 'medium' : difficulty;
  const validOps: MathOperator[] =
    mode === 'daily'
      ? ['+', '-', '×']
      : allowedOperators && allowedOperators.length > 0
      ? allowedOperators.filter((op): op is MathOperator =>
          ['+', '-', '×', '÷'].includes(op)
        )
      : effectiveDifficulty === 'easy'
      ? ['+', '-']
      : effectiveDifficulty === 'medium'
      ? ['+', '-', '×']
      : ['+', '-', '×', '÷'];
  const opsToUse: MathOperator[] = validOps.length > 0 ? validOps : ['+', '-'];

  let built: { grid: GridCell[][]; equations: EquationDef[] } | null = null;
  const maxAttempts =
    effectiveDifficulty === 'hard' || effectiveDifficulty === 'master' ? 280 : 120;
  for (let i = 0; i < maxAttempts; i++) {
    if (effectiveDifficulty === 'easy') {
      built = buildEasySquare(rng, opsToUse);
    } else if (effectiveDifficulty === 'medium') {
      built = buildMediumCross(rng, opsToUse);
    } else {
      built = buildHardCross(rng, opsToUse);
    }
    if (built) break;
  }

  // If a very narrow operator subset failed on the selected layout, try the flexible 5x5 builder so operators stay strict
  if (!built && effectiveDifficulty === 'easy') {
    for (let i = 0; i < 120; i++) {
      built = buildMediumCross(rng, opsToUse);
      if (built) break;
    }
  } else if (!built) {
    for (let i = 0; i < 160; i++) {
      built = buildEasySquare(rng, opsToUse);
      if (built) break;
    }
  }

  if (!built) {
    built =
      effectiveDifficulty === 'hard' || effectiveDifficulty === 'master'
        ? buildHardFallback()
        : buildFallbackSquare();
  }

  const targetBlanks =
    effectiveDifficulty === 'easy'
      ? 4
      : effectiveDifficulty === 'medium'
      ? 7
      : effectiveDifficulty === 'hard'
      ? 8
      : 10;
  const blankKeys = chooseBlanks(rng, built.grid, built.equations, targetBlanks);

  const bankValues: number[] = [];
  for (const row of built.grid) {
    for (const cell of row) {
      if (cell.kind === 'number') {
        const key = `${cell.row},${cell.col}`;
        if (blankKeys.has(key)) {
          cell.isGiven = false;
          cell.placedTileId = null;
          bankValues.push(cell.solution);
        } else {
          cell.isGiven = true;
          cell.placedTileId = null;
        }
      }
    }
  }

  const bank: BankTile[] = shuffle(rng, bankValues).map((value, idx) => ({
    id: `tile-${idx}-${value}`,
    value,
    usedAtKey: null,
  }));

  const rewardSiteId =
    mode === 'daily'
      ? getDailySite(resolvedDateKey).id
      : ETHIOPIAN_SITES[Math.floor(rng() * ETHIOPIAN_SITES.length)].id;

  return {
    id:
      mode === 'daily'
        ? `daily-${resolvedDateKey}`
        : `${mode}-${effectiveDifficulty}-${seedBase}`,
    mode,
    difficulty: effectiveDifficulty,
    dateKey: resolvedDateKey,
    rows: built.grid.length,
    cols: built.grid[0].length,
    grid: built.grid,
    equations: built.equations,
    bank,
    rewardSiteId,
    seed: seedBase,
    operators: opsToUse,
  };
}

export function getCellDisplayValue(cell: NumberCell, bankMap: Map<string, BankTile>): number | null {
  if (cell.isGiven) return cell.solution;
  if (!cell.placedTileId) return null;
  return bankMap.get(cell.placedTileId)?.value ?? null;
}

export function evaluateEquations(
  puzzle: CrossmathPuzzle
): {
  evaluations: EquationEvaluation[];
  allFilled: boolean;
  allCorrect: boolean;
  cellStatusMap: Map<string, 'correct' | 'wrong' | 'neutral'>;
} {
  const bankMap = new Map<string, BankTile>(puzzle.bank.map((t) => [t.id, t]));
  const evaluations: EquationEvaluation[] = [];
  const cellStatusMap = new Map<string, 'correct' | 'wrong' | 'neutral'>();

  let allFilled = true;
  for (const row of puzzle.grid) {
    for (const cell of row) {
      if (cell.kind === 'number' && !cell.isGiven && !cell.placedTileId) {
        allFilled = false;
      }
    }
  }

  let allCorrect = true;

  for (const eq of puzzle.equations) {
    const cA = puzzle.grid[eq.cells[0].row][eq.cells[0].col] as NumberCell;
    const cB = puzzle.grid[eq.cells[2].row][eq.cells[2].col] as NumberCell;
    const cR = puzzle.grid[eq.cells[4].row][eq.cells[4].col] as NumberCell;
    const op = eq.operators[0];

    const a = getCellDisplayValue(cA, bankMap);
    const b = getCellDisplayValue(cB, bankMap);
    const r = getCellDisplayValue(cR, bankMap);

    let status: 'incomplete' | 'correct' | 'wrong' = 'incomplete';
    let expectedResult: number | null = null;

    if (a !== null && b !== null) {
      expectedResult = applyOp(a, op, b);
    }

    if (a !== null && b !== null && r !== null) {
      if (expectedResult !== null && expectedResult === r) {
        status = 'correct';
      } else {
        status = 'wrong';
        allCorrect = false;
      }
    } else {
      allCorrect = false;
    }

    evaluations.push({ equationId: eq.id, status, a, b, result: r, op, expectedResult });

    const coords = [eq.cells[0], eq.cells[2], eq.cells[4]];
    for (const pt of coords) {
      const key = `${pt.row},${pt.col}`;
      const prev = cellStatusMap.get(key) ?? 'neutral';
      if (status === 'wrong') {
        cellStatusMap.set(key, 'wrong');
      } else if (status === 'correct' && prev !== 'wrong') {
        cellStatusMap.set(key, 'correct');
      } else if (!cellStatusMap.has(key)) {
        cellStatusMap.set(key, 'neutral');
      }
    }
  }

  return { evaluations, allFilled, allCorrect, cellStatusMap };
}

export function calculateScore(
  difficulty: Difficulty,
  durationSec: number,
  hintsUsed: number,
  mistakes: number,
  isDaily: boolean,
  isPureGeez = false
): number {
  const base =
    difficulty === 'master'
      ? 1400
      : difficulty === 'hard'
      ? 1000
      : difficulty === 'medium'
      ? 650
      : 400;
  const dailyBonus = isDaily ? 250 : 0;
  const pureGeezBonus = isPureGeez ? 200 : 0;
  const parTime =
    difficulty === 'master'
      ? 300
      : difficulty === 'hard'
      ? 240
      : difficulty === 'medium'
      ? 150
      : 90;
  const timeBonus = Math.max(0, Math.round((parTime - durationSec) * 1.5));
  const penalty = hintsUsed * 60 + mistakes * 40;
  return Math.max(100, base + dailyBonus + pureGeezBonus + timeBonus - penalty);
}
