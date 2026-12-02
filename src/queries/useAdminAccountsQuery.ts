import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getAdminAccount, getAdminAccounts } from '@/apis/adminAccounts';
import { ADMIN_ACCOUNT_PAGE_SIZE } from '@/constants/admin';
import type { AdminAccountFilters } from '@/types/admin';
import { toAdminAccount, toAdminAccountDetail, toAdminAccountsParams } from '@/utils/adminAccount';

export const ADMIN_ACCOUNTS_QUERY_KEY = ['admin', 'admin-accounts'];

export const useAdminAccountsQuery = (filters: AdminAccountFilters) =>
  useQuery({
    queryKey: [...ADMIN_ACCOUNTS_QUERY_KEY, 'list', filters],
    queryFn: () => getAdminAccounts(toAdminAccountsParams(filters, ADMIN_ACCOUNT_PAGE_SIZE)),
    select: (data) => ({
      accounts: data.items.map(toAdminAccount),
      totalPages: Math.max(Math.ceil(data.totalCount / ADMIN_ACCOUNT_PAGE_SIZE), 1),
    }),
    // 페이지·검색 조건을 바꾸는 동안 이전 목록을 유지해 깜빡이지 않게 합니다.
    placeholderData: keepPreviousData,
  });

// 관리자 계정 상세 (userId 가 없거나 숫자가 아니면 조회하지 않습니다)
export const useAdminAccountQuery = (userId: number | null) =>
  useQuery({
    queryKey: [...ADMIN_ACCOUNTS_QUERY_KEY, 'detail', userId],
    queryFn: () => getAdminAccount(userId as number),
    select: toAdminAccountDetail,
    enabled: userId !== null && Number.isInteger(userId) && userId > 0,
  });
