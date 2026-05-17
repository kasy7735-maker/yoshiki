import { CHAIN_BONUS, COLOR_BONUS } from "./constants";

export function calcScore(
  clearedCount: number,
  chainIndex: number,
  colorCount: number,
  connectionBonus: number
): number {
  const chainBonus =
    chainIndex <= 1
      ? 0
      : chainIndex <= 10
        ? CHAIN_BONUS[chainIndex]
        : 224 + (chainIndex - 10) * 32;
  const colorBonusVal = COLOR_BONUS[Math.min(colorCount, 4)];
  const bonusTotal = Math.max(1, chainBonus + colorBonusVal + connectionBonus);
  return clearedCount * 10 * bonusTotal;
}

export function calcLevel(clearedCount: number): number {
  return Math.floor(clearedCount / 50) + 1;
}
