import { SERVICE_METRICS_DEFAULT_DAYS, SERVICE_METRICS_MAX_DAYS } from '@/constants/serviceMetrics';
import type {
  ServiceMetrics,
  ServiceMetricsFilters,
  ServiceMetricsResponse,
  ServiceMetricsUnit,
} from '@/types/serviceMetrics';
import { addDays, formatMonthDay, parseISODate, startOfDay, toISODate } from '@/utils/date';

const DAY_MS = 24 * 60 * 60 * 1000;

const SERVICE_METRICS_UNITS: ServiceMetricsUnit[] = ['DAY', 'WEEK', 'MONTH'];

export const isServiceMetricsUnit = (value: string | null): value is ServiceMetricsUnit =>
  SERVICE_METRICS_UNITS.includes(value as ServiceMetricsUnit);

// 시작·종료일을 포함한 일수: 09.01~09.08 → 8
export const countDays = (start: Date, end: Date) =>
  Math.round((startOfDay(end).getTime() - startOfDay(start).getTime()) / DAY_MS) + 1;

// 기본 조회 조건: 오늘을 포함한 최근 7일, 일별
export const getDefaultServiceMetricsFilters = (): ServiceMetricsFilters => {
  const today = startOfDay(new Date());
  return {
    from: toISODate(addDays(today, -(SERVICE_METRICS_DEFAULT_DAYS - 1))),
    to: toISODate(today),
    unit: 'DAY',
  };
};

// 조회 기간 오류 문구 (문제가 없으면 undefined)
export const getPeriodErrorMessage = (start: Date | null, end: Date | null) => {
  if (!start || !end) return '조회 기간을 선택해 주세요.';
  if (countDays(start, end) > SERVICE_METRICS_MAX_DAYS) {
    return `조회 기간은 최대 ${SERVICE_METRICS_MAX_DAYS}일까지 선택할 수 있습니다.`;
  }
  return undefined;
};

// 주소에 들어온 기간이 올바르지 않으면(형식·순서·오늘 이후·365일 초과) 기본 기간을 씁니다.
export const isValidPeriod = (from: string | null, to: string | null) => {
  const start = parseISODate(from);
  const end = parseISODate(to);
  if (!start || !end || start > end || end > startOfDay(new Date())) return false;
  return !getPeriodErrorMessage(start, end);
};

// 조회 기간 표시: 09.01~09.08 (해가 다르면 2025.12.01~2026.01.31)
export const formatPeriod = (from: string, to: string) =>
  from.slice(0, 4) === to.slice(0, 4)
    ? `${formatMonthDay(from)}~${formatMonthDay(to)}`
    : `${from.replaceAll('-', '.')}~${to.replaceAll('-', '.')}`;

// 그래프 구간 라벨: 일별 09.01 / 주별·월별 09.01~09.07 (첫·마지막 구간은 조회 기간에 맞춰 잘립니다)
const formatBucketLabel = (bucket: { from: string; to: string }) =>
  bucket.from === bucket.to ? formatMonthDay(bucket.from) : formatPeriod(bucket.from, bucket.to);

export const toServiceMetrics = (response: ServiceMetricsResponse): ServiceMetrics => {
  const { summary, buckets, previousBuckets } = response;
  return {
    stats: {
      userCount: { value: summary.userCount.current, delta: summary.userCount.changeRate },
      activeUserCount: {
        value: summary.activeUserCount.current,
        delta: summary.activeUserCount.changeRate,
      },
      listedStockCount: {
        value: summary.listedStockCount.current,
        delta: summary.listedStockCount.change,
      },
      listingApplicationCount: {
        value: summary.listingApplicationCount.current,
        delta: summary.listingApplicationCount.change,
      },
    },
    // 칸은 현재 기간 구간 기준입니다. 직전 구간은 같은 순서의 구간과 짝을 짓습니다.
    slots: buckets.map((bucket, index) => {
      const previous = previousBuckets[index];
      return {
        label: formatBucketLabel(bucket),
        previousLabel: previous ? formatBucketLabel(previous) : null,
        current: { volume: bucket.volume, amount: bucket.tradeAmount },
        previous: previous ? { volume: previous.volume, amount: previous.tradeAmount } : null,
      };
    }),
  };
};
