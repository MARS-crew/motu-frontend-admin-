import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getServiceMetrics } from '@/apis/dashboard';
import { DASHBOARD_QUERY_KEY } from '@/queries/useDashboardQuery';
import type { ServiceMetricsFilters } from '@/types/serviceMetrics';
import { toServiceMetrics } from '@/utils/serviceMetrics';

// 서비스 주요 지표 (조회 조건을 바꾸는 동안 이전 값을 유지해 깜빡이지 않게 합니다)
export const useServiceMetricsQuery = (filters: ServiceMetricsFilters) =>
  useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'service-metrics', filters],
    queryFn: () => getServiceMetrics(filters),
    select: toServiceMetrics,
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
