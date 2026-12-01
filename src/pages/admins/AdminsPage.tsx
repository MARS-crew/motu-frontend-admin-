import type { FormEvent } from 'react';
import { useState } from 'react';
import { Link } from 'react-router';

import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { buttonClassName } from '@/components/common/buttonClassName';
import { Field } from '@/components/common/Field';
import { Pagination } from '@/components/common/Pagination';
import { Select } from '@/components/common/Select';
import type { TableColumn } from '@/components/common/Table';
import { Table } from '@/components/common/Table';
import { TextInput } from '@/components/common/TextInput';
import {
  ADMIN_STATUS_FILTER_OPTIONS,
  ADMIN_STATUS_LABELS,
  ADMIN_STATUS_TONES,
} from '@/constants/admin';
import { getAdminManagePath, ROUTES } from '@/constants/routes';
import { useAdminAccountFilters } from '@/hooks/useAdminAccountFilters';
import { useAdminAccountQuery, useAdminAccountsQuery } from '@/queries/useAdminAccountsQuery';
import type { AdminAccount } from '@/types/admin';
import { getApiErrorMessage } from '@/utils/apiError';
import { formatDateTimeText, formatMonthDay, formatMonthDayTime } from '@/utils/date';

const COLUMNS: TableColumn<AdminAccount>[] = [
  { id: 'loginId', header: '아이디', cell: (row) => row.loginId, isEmphasized: true },
  { id: 'name', header: '이름', cell: (row) => row.name },
  { id: 'email', header: '이메일', cell: (row) => row.email ?? '-' },
  {
    id: 'status',
    header: '상태',
    cell: (row) => (
      <Badge tone={ADMIN_STATUS_TONES[row.status]}>{ADMIN_STATUS_LABELS[row.status]}</Badge>
    ),
  },
  { id: 'duty', header: '담당 업무', cell: (row) => row.duty || '-' },
  { id: 'createdAt', header: '생성일', cell: (row) => formatMonthDay(row.createdAt.slice(0, 10)) },
  {
    id: 'lastLoginAt',
    header: '최근 로그인',
    cell: (row) => (row.lastLoginAt ? formatMonthDayTime(row.lastLoginAt) : '-'),
  },
];

// ADM-ACC-01 관리자 계정 목록 (최근 생성순, 행을 누르면 하단에 상세를 표시)
export default function AdminsPage() {
  const { filters, selectedAdminId, applyFilters, changePage, selectAccount } =
    useAdminAccountFilters();
  const [draft, setDraft] = useState({ keyword: filters.keyword, status: filters.status });
  const { data, isPending, isError, error } = useAdminAccountsQuery(filters);

  const accounts = data?.accounts ?? [];
  const selected =
    accounts.find((account) => account.adminId === selectedAdminId) ?? accounts[0] ?? null;
  // 하단 패널은 목록 값을 먼저 보여 주고, 상세(임시 비밀번호·정지 사유)가 오면 채웁니다.
  const { data: detail } = useAdminAccountQuery(selected ? Number(selected.adminId) : null);
  const panel = detail?.adminId === selected?.adminId ? detail : null;

  const emptyMessage = isPending
    ? '관리자 계정을 불러오는 중입니다.'
    : isError
      ? getApiErrorMessage(error)
      : '조건에 맞는 관리자 계정이 없습니다.';

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyFilters(draft);
  };

  return (
    <div className="flex flex-col gap-5">
      <form
        onSubmit={handleSearch}
        className="flex items-end gap-3 rounded-[14px] border border-motu-border bg-white px-6 py-5"
      >
        <Field label="검색" htmlFor="filter-keyword" className="flex-1">
          <TextInput
            id="filter-keyword"
            placeholder="아이디·이름·이메일"
            value={draft.keyword}
            onChange={(event) => setDraft((prev) => ({ ...prev, keyword: event.target.value }))}
          />
        </Field>
        <Field label="계정 상태" htmlFor="filter-status" className="flex-1">
          <Select
            id="filter-status"
            options={ADMIN_STATUS_FILTER_OPTIONS}
            value={draft.status}
            onChange={(status) => setDraft((prev) => ({ ...prev, status }))}
          />
        </Field>
        <Button type="submit">검색</Button>
        <Link to={ROUTES.ADMIN_MANAGE} className={buttonClassName({ variant: 'secondary' })}>
          계정 생성
        </Link>
      </form>

      <Table
        columns={COLUMNS}
        rows={accounts}
        getRowKey={(row) => row.adminId}
        gridClassName="grid-cols-[4fr_4fr_4fr_3fr_4fr_3fr_4fr]"
        emptyMessage={emptyMessage}
        onRowClick={(account) => selectAccount(account.adminId)}
        selectedRowKey={selected?.adminId ?? null}
      />
      <Pagination page={filters.page} totalPages={data?.totalPages ?? 1} onChange={changePage} />

      {selected && (
        <section className="flex items-center gap-4 rounded-[14px] border border-motu-border bg-white px-6 py-5">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5 text-body-sm font-medium text-motu-text-secondary">
            <h2 className="text-title-md font-bold text-motu-text-primary">
              선택 계정 상세 · {selected.loginId} / {selected.name}
            </h2>
            <p>
              이메일 {selected.email ?? '-'} · 생성일{' '}
              {formatDateTimeText(selected.createdAt.slice(0, 10))}
              {panel?.isPasswordChangeRequired && ' · 임시 비밀번호 사용 중'}
            </p>
            <p>
              상태 {ADMIN_STATUS_LABELS[selected.status]} · 담당 업무 {selected.duty || '-'}
            </p>
            {panel?.blockedReason && (
              <p>
                정지 사유 {panel.blockedReason}
                {panel.blockedAt && ` · 처리일 ${formatDateTimeText(panel.blockedAt)}`}
              </p>
            )}
          </div>
          <Link to={getAdminManagePath(selected.adminId)} className={buttonClassName()}>
            상태 변경
          </Link>
        </section>
      )}
    </div>
  );
}
