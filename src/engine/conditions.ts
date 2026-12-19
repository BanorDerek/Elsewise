// src/engine/conditions.ts
import { Condition, Stats, TextVariant } from './types';

export function conditionPasses(condition: Condition | undefined, stats: Stats): boolean {
  if (!condition) return true;
  if ('all' in condition) return condition.all.every((c) => conditionPasses(c, stats));
  if ('any' in condition) return condition.any.some((c) => conditionPasses(c, stats));
  if ('not' in condition) return !conditionPasses(condition.not, stats);

  const value = stats[condition.stat] ?? 0;
  if (condition.equals !== undefined && value !== condition.equals) return false;
  if (condition.min !== undefined && value < condition.min) return false;
  if (condition.max !== undefined && value > condition.max) return false;
  return true;
}

/** Every stat id a condition reads. Used by the story validator. */
export function statsInCondition(condition: Condition | undefined): string[] {
  if (!condition) return [];
  if ('all' in condition) return condition.all.flatMap(statsInCondition);
  if ('any' in condition) return condition.any.flatMap(statsInCondition);
  if ('not' in condition) return statsInCondition(condition.not);
  return [condition.stat];
}

export function resolveText(text: string, variants: TextVariant[] | undefined, stats: Stats): string {
  if (!variants) return text;
  const match = variants.find((v) => conditionPasses(v.condition, stats));
  return match ? match.text : text;
}
