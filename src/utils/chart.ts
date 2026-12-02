// 눈금 간격을 1·2·4·5·10 × 10^n 중 가장 가까운 값으로 올립니다. → 29,600 → 40,000
export const getNiceStep = (rawStep: number) => {
  if (rawStep <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const step = [1, 2, 4, 5, 10].find((multiplier) => multiplier * magnitude >= rawStep) ?? 10;
  return step * magnitude;
};
