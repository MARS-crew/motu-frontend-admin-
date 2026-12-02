import { useState } from 'react';

import { Chip } from '@/components/common/Chip';
import { Notice } from '@/components/common/Notice';
import type { ComparisonBarSlot } from '@/components/monitoring/ComparisonBarChart';
import { ComparisonBarChart } from '@/components/monitoring/ComparisonBarChart';
import {
  SERVICE_METRICS_METRIC_OPTIONS,
  SERVICE_METRICS_METRIC_TEXTS,
} from '@/constants/serviceMetrics';
import type { TradeMetric } from '@/types/dashboard';
import type { ServiceMetricsChartSlot } from '@/types/serviceMetrics';
import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/format';

type ServiceMetricsChartCardProps = {
  slots: ServiceMetricsChartSlot[];
};

const LEGENDS = [
  { label: '현재 기간', swatchClassName: 'bg-motu-black' },
  { label: '이전 동일 기간', swatchClassName: 'bg-motu-tonal' },
];

// 막대에 마우스를 올리면: 09.01 42,000주 · 이전(08.24) 38,000주
const toChartSlot = (slot: ServiceMetricsChartSlot, metric: TradeMetric): ComparisonBarSlot => {
  const { unit } = SERVICE_METRICS_METRIC_TEXTS[metric];
  const previous = slot.previous?.[metric] ?? null;
  const previousText =
    previous === null ? '' : ` · 이전(${slot.previousLabel}) ${formatNumber(previous)}${unit}`;
  return {
    label: slot.label,
    current: slot.current[metric],
    previous,
    description: `${slot.label} ${formatNumber(slot.current[metric])}${unit}${previousText}`,
  };
};

// ADM-MON-03 거래량·거래대금 그래프 (같은 응답이라 지표를 바꿔도 다시 조회하지 않습니다)
export function ServiceMetricsChartCard({ slots }: ServiceMetricsChartCardProps) {
  const [metric, setMetric] = useState<TradeMetric>('volume');
  const texts = SERVICE_METRICS_METRIC_TEXTS[metric];

  return (
    <section className="flex flex-col gap-4 rounded-[14px] border border-motu-border bg-white px-6 py-5">
      <div className="flex items-center gap-2">
        {SERVICE_METRICS_METRIC_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            isSelected={metric === option.value}
            onClick={() => setMetric(option.value)}
          >
            {option.label}
          </Chip>
        ))}
        <div className="flex-1" />
        {LEGENDS.map((legend) => (
          <div key={legend.label} className="flex items-center gap-1.5">
            <span className={cn('size-2.5 rounded-sm', legend.swatchClassName)} />
            <span className="text-label-md font-medium text-motu-text-secondary">
              {legend.label}
            </span>
          </div>
        ))}
      </div>

      <ComparisonBarChart
        slots={slots.map((slot) => toChartSlot(slot, metric))}
        label={`${texts.name} 현재 기간과 이전 동일 기간 비교`}
      />

      <p className="text-right text-label-sm font-medium text-motu-text-tertiary">
        {texts.unitLabel}
      </p>

      <Notice>
        단위: 거래량(주) / 거래대금(P). 날짜는 KST 기준이며 같은 길이의 직전 기간과 비교합니다.
      </Notice>
    </section>
  );
}
