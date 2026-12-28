import type { Difficulty, MathOperator } from '../types';
import { ETHIOPIAN_SITES } from './sites';
import { hashString } from '../utils/geez';

export interface JourneyStage {
  index: number;
  siteId: string;
  difficulty: Difficulty;
  operators: MathOperator[];
  seed: number;
}

const STAGE_CONFIGS: Array<{ difficulty: Difficulty; operators: MathOperator[] }> = [
  { difficulty: 'easy', operators: ['+', '-'] },
  { difficulty: 'easy', operators: ['+', '-', '×'] },
  { difficulty: 'medium', operators: ['+', '-'] },
  { difficulty: 'medium', operators: ['+', '-', '×'] },
  { difficulty: 'medium', operators: ['+', '-', '×', '÷'] },
  { difficulty: 'hard', operators: ['+', '-', '×'] },
  { difficulty: 'hard', operators: ['+', '-', '×', '÷'] },
  { difficulty: 'master', operators: ['+', '-', '×', '÷'] },
];

export const JOURNEY_STAGES: JourneyStage[] = ETHIOPIAN_SITES.map((site, idx) => {
  const cfg = STAGE_CONFIGS[idx] ?? STAGE_CONFIGS[STAGE_CONFIGS.length - 1];
  return {
    index: idx,
    siteId: site.id,
    difficulty: cfg.difficulty,
    operators: cfg.operators,
    seed: hashString(`hisab-journey-v1-${site.id}`),
  };
});

export function isJourneyStageUnlocked(
  stageIndex: number,
  journeyStars: Record<string, number>
): boolean {
  if (stageIndex <= 0) return true;
  const prevStage = JOURNEY_STAGES[stageIndex - 1];
  if (!prevStage) return false;
  return (journeyStars[prevStage.siteId] ?? 0) >= 1;
}

export function getTotalJourneyStars(journeyStars: Record<string, number>): {
  earned: number;
  total: number;
} {
  let earned = 0;
  for (const stage of JOURNEY_STAGES) {
    earned += Math.min(3, Math.max(0, journeyStars[stage.siteId] ?? 0));
  }
  return { earned, total: JOURNEY_STAGES.length * 3 };
}
