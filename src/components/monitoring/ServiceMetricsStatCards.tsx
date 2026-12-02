import { StatCard } from '@/components/common/StatCard';
import type { ServiceMetrics, ServiceMetricsStat } from '@/types/serviceMetrics';
import { formatNumber, formatSignedNumber, getDeltaTone } from '@/utils/format';

type ServiceMetricsStatCardsProps = {
  // 불러오는 중이면 undefined (값 자리에 - 표시)
  stats: ServiceMetrics['stats'] | undefined;
};

// 직전 기간 값이 0이라 증감률을 낼 수 없으면 증감을 표시하지 않습니다.
const toStatCardProps = (stat: ServiceMetricsStat | undefined, suffix = '') => ({
  value: stat ? formatNumber(stat.value) : '-',
  ...(stat && stat.delta !== null
    ? { delta: formatSignedNumber(stat.delta, suffix), deltaTone: getDeltaTone(stat.delta) }
    : {}),
});

// ADM-MON-03 지표 카드 (직전 동일 기간 대비: 회원은 증감률, 상장 상품·상장 신청은 증감 건수)
export function ServiceMetricsStatCards({ stats }: ServiceMetricsStatCardsProps) {
  return (
    <div className="grid grid-cols-4 gap-4">
      <StatCard label="전체 회원" {...toStatCardProps(stats?.userCount, '%')} />
      <StatCard label="활성 회원" {...toStatCardProps(stats?.activeUserCount, '%')} />
      <StatCard label="상장 상품" {...toStatCardProps(stats?.listedStockCount)} />
      <StatCard label="상장 신청" {...toStatCardProps(stats?.listingApplicationCount)} />
    </div>
  );
}
