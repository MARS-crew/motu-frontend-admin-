import { useMemo } from 'react';
import { useSearchParams } from 'react-router';

import type { ServiceMetricsFilters } from '@/types/serviceMetrics';
import {
  getDefaultServiceMetricsFilters,
  isServiceMetricsUnit,
  isValidPeriod,
} from '@/utils/serviceMetrics';

// 서비스 주요 지표 조회 조건을 URL 쿼리로 관리합니다. ([조회]를 눌러야 반영합니다)
// 기본값은 오늘을 포함한 최근 7일, 일별입니다.
export const useServiceMetricsFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo<ServiceMetricsFilters>(() => {
    const defaults = getDefaultServiceMetricsFilters();
    const from = searchParams.get('from');
    const to = searchParams.get('to');
    const unit = searchParams.get('unit');
    const hasPeriod = isValidPeriod(from, to);
    return {
      from: hasPeriod && from ? from : defaults.from,
      to: hasPeriod && to ? to : defaults.to,
      unit: isServiceMetricsUnit(unit) ? unit : defaults.unit,
    };
  }, [searchParams]);

  const applyFilters = (next: ServiceMetricsFilters) => {
    const params = new URLSearchParams({ from: next.from, to: next.to });
    if (next.unit !== 'DAY') params.set('unit', next.unit);
    setSearchParams(params, { replace: true });
  };

  return { filters, applyFilters };
};
