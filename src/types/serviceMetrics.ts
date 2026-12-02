import type { TradeMetric } from '@/types/dashboard';

// 그래프 단위: 일별 / 주별(월요일 시작) / 월별
export type ServiceMetricsUnit = 'DAY' | 'WEEK' | 'MONTH';

// 조회 조건 (KST 날짜 YYYY-MM-DD, 시작·종료일 포함)
export type ServiceMetricsFilters = {
  from: string;
  to: string;
  unit: ServiceMetricsUnit;
};

// 회원 지표: 증감률(%) — 직전 기간 값이 0이면 null
type RateMetricResponse = {
  current: number;
  previous: number;
  changeRate: number | null;
};

// 상장 상품·상장 신청: 증감 건수
type CountMetricResponse = {
  current: number;
  previous: number;
  change: number;
};

type ServiceMetricsBucketResponse = {
  // 구간 시작·종료일 (KST, 종료일 포함)
  from: string;
  to: string;
  volume: number;
  tradeAmount: number;
};

// GET /admin/dashboard/service-metrics
export type ServiceMetricsResponse = {
  unit: ServiceMetricsUnit;
  period: { from: string; to: string };
  previousPeriod: { from: string; to: string };
  summary: {
    userCount: RateMetricResponse;
    activeUserCount: RateMetricResponse;
    listedStockCount: CountMetricResponse;
    listingApplicationCount: CountMetricResponse;
  };
  // 오래된 순. 직전 기간 구간은 순서대로 현재 구간과 짝을 짓습니다. (주별·월별은 개수가 다를 수 있음)
  buckets: ServiceMetricsBucketResponse[];
  previousBuckets: ServiceMetricsBucketResponse[];
};

// 지표 카드 한 장 (delta 는 비교할 수 없으면 null)
export type ServiceMetricsStat = {
  value: number;
  delta: number | null;
};

// 그래프 한 칸: 현재 구간과 짝을 이루는 직전 구간
export type ServiceMetricsChartSlot = {
  // X축 라벨: 일별 09.01 / 주별·월별 09.01~09.07
  label: string;
  // 같은 칸의 직전 구간 기간 (툴팁용, 짝이 없으면 null)
  previousLabel: string | null;
  current: Record<TradeMetric, number>;
  previous: Record<TradeMetric, number> | null;
};

export type ServiceMetrics = {
  stats: {
    userCount: ServiceMetricsStat;
    activeUserCount: ServiceMetricsStat;
    listedStockCount: ServiceMetricsStat;
    listingApplicationCount: ServiceMetricsStat;
  };
  slots: ServiceMetricsChartSlot[];
};
