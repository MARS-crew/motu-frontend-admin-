import type { FormEvent } from 'react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { DateRangeField } from '@/components/common/DateRangeField';
import type { DateRange } from '@/components/common/DateRangePicker';
import { Field } from '@/components/common/Field';
import { FIELD_BOX_ERROR_CLASS_NAME } from '@/components/common/fieldBoxClassName';
import { Select } from '@/components/common/Select';
import { SERVICE_METRICS_MAX_DAYS, SERVICE_METRICS_UNIT_OPTIONS } from '@/constants/serviceMetrics';
import type { ServiceMetricsFilters, ServiceMetricsUnit } from '@/types/serviceMetrics';
import { parseISODate, toISODate } from '@/utils/date';
import { formatPeriod, getPeriodErrorMessage } from '@/utils/serviceMetrics';

type ServiceMetricsFilterCardProps = {
  filters: ServiceMetricsFilters;
  onSubmit: (next: ServiceMetricsFilters) => void;
};

const formatRange = (start: Date, end: Date) => formatPeriod(toISODate(start), toISODate(end));

// ADM-MON-03 조회 조건 (기간·단위를 고른 뒤 [조회]를 눌러야 반영합니다)
export function ServiceMetricsFilterCard({ filters, onSubmit }: ServiceMetricsFilterCardProps) {
  const [range, setRange] = useState<DateRange>(() => ({
    start: parseISODate(filters.from),
    end: parseISODate(filters.to),
  }));
  const [unit, setUnit] = useState<ServiceMetricsUnit>(filters.unit);

  const periodError = getPeriodErrorMessage(range.start, range.end);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (periodError || !range.start || !range.end) return;
    onSubmit({ from: toISODate(range.start), to: toISODate(range.end), unit });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-start gap-3 rounded-[14px] border border-motu-border bg-white px-6 pb-2 pt-5"
    >
      <Field
        label={`조회 기간 · 최대 ${SERVICE_METRICS_MAX_DAYS}일`}
        htmlFor="metrics-period"
        errorMessage={periodError}
        className="min-w-0 flex-1"
      >
        <DateRangeField
          id="metrics-period"
          title="조회 기간"
          value={range}
          onChange={setRange}
          placeholder="기간 선택"
          maxDate={new Date()}
          formatValue={formatRange}
          className={periodError ? FIELD_BOX_ERROR_CLASS_NAME : undefined}
        />
      </Field>
      <Field label="조회 단위" htmlFor="metrics-unit" className="min-w-0 flex-1">
        <Select
          id="metrics-unit"
          options={SERVICE_METRICS_UNIT_OPTIONS}
          value={unit}
          onChange={setUnit}
        />
      </Field>
      {/* 라벨(16px) + 간격(8px) 아래, 입력 박스와 같은 줄에 맞춥니다. */}
      <Button type="submit" disabled={Boolean(periodError)} className="mt-6">
        조회
      </Button>
    </form>
  );
}
