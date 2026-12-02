import { useMemo } from 'react';
import { useSearchParams } from 'react-router';

import type { AdminAccountFilters } from '@/types/admin';

// 관리자 계정 목록의 검색 조건·페이지·선택한 계정을 URL 쿼리로 관리합니다. (상태 변경 후 돌아와도 유지)
export const useAdminAccountFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo<AdminAccountFilters>(
    () => ({
      keyword: searchParams.get('keyword') ?? '',
      status: (searchParams.get('status') as AdminAccountFilters['status']) ?? 'ALL',
      page: Math.max(Number(searchParams.get('page')) || 1, 1),
    }),
    [searchParams],
  );
  const selectedAdminId = searchParams.get('selected');

  const toParams = (next: AdminAccountFilters) => {
    const params = new URLSearchParams();
    if (next.keyword.trim()) params.set('keyword', next.keyword.trim());
    if (next.status !== 'ALL') params.set('status', next.status);
    if (next.page > 1) params.set('page', String(next.page));
    return params;
  };

  // 검색 조건을 바꾸면 첫 페이지부터 보고, 선택도 첫 행으로 돌아갑니다.
  const applyFilters = (next: Omit<AdminAccountFilters, 'page'>) =>
    setSearchParams(toParams({ ...next, page: 1 }));

  const changePage = (page: number) => setSearchParams(toParams({ ...filters, page }));

  const selectAccount = (adminId: string) => {
    const params = toParams(filters);
    params.set('selected', adminId);
    setSearchParams(params, { replace: true });
  };

  return { filters, selectedAdminId, applyFilters, changePage, selectAccount };
};
