import { getNiceStep } from '@/utils/chart';
import { cn } from '@/utils/cn';
import { formatCompactKorean } from '@/utils/format';

export type ComparisonBarSlot = {
  label: string;
  current: number;
  // 짝을 이루는 직전 구간이 없으면 null (막대를 그리지 않습니다)
  previous: number | null;
  // 막대에 마우스를 올렸을 때 보여줄 설명
  description: string;
};

type ComparisonBarChartProps = {
  slots: ComparisonBarSlot[];
  // 접근성용 차트 설명
  label: string;
};

const CHART_HEIGHT = 220;
// Y축 눈금 간격 (위·가운데 2개·0, 3칸)
const Y_TICK_COUNT = 3;
// X축 라벨이 겹치지 않도록 한 번에 보여줄 최대 개수 (날짜 하나 / 날짜 구간)
const MAX_DAY_LABELS = 16;
const MAX_RANGE_LABELS = 10;
// 칸이 많아지면 막대 사이 간격을 줄입니다. (31칸 초과 1px, 120칸 초과 0 — 1년 일별 등)
const DENSE_SLOT_COUNT = 31;
const VERY_DENSE_SLOT_COUNT = 120;

// 서비스 주요 지표 그래프입니다. 칸마다 직전 기간(회색)과 현재 기간(검정) 막대를 나란히 그립니다.
export function ComparisonBarChart({ slots, label }: ComparisonBarChartProps) {
  const maxValue = Math.max(...slots.flatMap((slot) => [slot.current, slot.previous ?? 0]), 0);
  // 값이 작아도 눈금은 정수로 나눕니다.
  const step = Math.max(getNiceStep(maxValue / Y_TICK_COUNT), 1);
  const max = step * Y_TICK_COUNT;
  const yTicks = Array.from({ length: Y_TICK_COUNT + 1 }, (_, index) => max - step * index);

  const hasRangeLabel = slots.some((slot) => slot.label.includes('~'));
  const labelEvery = Math.ceil(slots.length / (hasRangeLabel ? MAX_RANGE_LABELS : MAX_DAY_LABELS));
  const slotSpacingClassName =
    slots.length > VERY_DENSE_SLOT_COUNT
      ? 'gap-0'
      : slots.length > DENSE_SLOT_COUNT
        ? 'gap-px px-px'
        : 'gap-1 px-px';
  const toHeight = (value: number) => `${(value / max) * 100}%`;

  return (
    <div role="img" aria-label={label} className="flex w-full gap-2">
      <div
        className="flex w-9 shrink-0 flex-col justify-between text-label-sm font-medium text-motu-text-tertiary"
        style={{ height: CHART_HEIGHT }}
      >
        {yTicks.map((tick) => (
          <span key={tick}>{formatCompactKorean(tick)}</span>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="relative flex" style={{ height: CHART_HEIGHT }}>
          {yTicks.map((tick, index) => (
            <div
              key={tick}
              className="absolute inset-x-0 h-px bg-motu-border"
              // 맨 아래 선은 차트 안쪽에 그립니다.
              style={{
                top: `calc(${(index / Y_TICK_COUNT) * 100}% - ${index === Y_TICK_COUNT ? 1 : 0}px)`,
              }}
            />
          ))}
          {slots.map((slot, index) => (
            <div
              key={index}
              title={slot.description}
              className={cn(
                'relative flex h-full min-w-0 flex-1 items-end justify-center',
                slotSpacingClassName,
              )}
            >
              {/* 칸이 좁아지면 막대 폭을 줄여 차트 안에 맞춥니다. (최대 20px) */}
              <div
                className="min-w-0 max-w-5 flex-1 rounded-t bg-motu-tonal"
                style={{ height: slot.previous === null ? 0 : toHeight(slot.previous) }}
              />
              <div
                className="min-w-0 max-w-5 flex-1 rounded-t bg-motu-black"
                style={{ height: toHeight(slot.current) }}
              />
            </div>
          ))}
        </div>
        <div className="flex text-label-sm font-medium text-motu-text-tertiary">
          {slots.map((slot, index) => (
            <span key={index} className="relative h-3.5 min-w-0 flex-1">
              {index % labelEvery === 0 && (
                <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
                  {slot.label}
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
