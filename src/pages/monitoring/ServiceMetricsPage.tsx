import { Notice } from '@/components/common/Notice';
import { ServiceMetricsChartCard } from '@/components/monitoring/ServiceMetricsChartCard';
import { ServiceMetricsFilterCard } from '@/components/monitoring/ServiceMetricsFilterCard';
import { ServiceMetricsStatCards } from '@/components/monitoring/ServiceMetricsStatCards';
import { useServiceMetricsFilters } from '@/hooks/useServiceMetricsFilters';
import { useServiceMetricsQuery } from '@/queries/useServiceMetricsQuery';
import type { ServiceMetricsFilters } from '@/types/serviceMetrics';
import { getApiErrorMessage } from '@/utils/apiError';

const isSameFilters = (a: ServiceMetricsFilters, b: ServiceMetricsFilters) =>
  a.from === b.from && a.to === b.to && a.unit === b.unit;

// ADM-MON-03 서비스 주요 지표 (KST 기준, 같은 길이의 직전 기간과 비교)
export default function ServiceMetricsPage() {
  const { filters, applyFilters } = useServiceMetricsFilters();
  const { data, isError, error, refetch } = useServiceMetricsQuery(filters);

  // 같은 조건으로 [조회]를 다시 누르면 최신 값으로 다시 불러옵니다.
  const handleSubmit = (next: ServiceMetricsFilters) => {
    if (isSameFilters(next, filters)) void refetch();
    else applyFilters(next);
  };

  return (
    <div className="flex flex-col gap-5">
      <ServiceMetricsFilterCard
        key={`${filters.from}-${filters.to}-${filters.unit}`}
        filters={filters}
        onSubmit={handleSubmit}
      />
      {isError && <Notice tone="danger">{getApiErrorMessage(error)}</Notice>}
      <ServiceMetricsStatCards stats={data?.stats} />
      <ServiceMetricsChartCard slots={data?.slots ?? []} />
    </div>
  );
}
