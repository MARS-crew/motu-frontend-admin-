import type { SelectOption } from '@/components/common/Select';
import type { TradeMetric } from '@/types/dashboard';
import type { ServiceMetricsUnit } from '@/types/serviceMetrics';

// 조회 기간은 시작·종료일을 포함해 최대 365일입니다.
export const SERVICE_METRICS_MAX_DAYS = 365;

// 처음 들어오면 오늘을 포함한 최근 7일을 봅니다.
export const SERVICE_METRICS_DEFAULT_DAYS = 7;

export const SERVICE_METRICS_UNIT_OPTIONS: SelectOption<ServiceMetricsUnit>[] = [
  { value: 'DAY', label: '일별' },
  { value: 'WEEK', label: '주별' },
  { value: 'MONTH', label: '월별' },
];

export const SERVICE_METRICS_METRIC_OPTIONS: { value: TradeMetric; label: string }[] = [
  { value: 'volume', label: '거래량(주)' },
  { value: 'amount', label: '거래대금(P)' },
];

export const SERVICE_METRICS_METRIC_TEXTS: Record<
  TradeMetric,
  { name: string; unit: string; unitLabel: string }
> = {
  volume: { name: '거래량', unit: '주', unitLabel: '단위: 주' },
  amount: { name: '거래대금', unit: 'P', unitLabel: '단위: P' },
};
