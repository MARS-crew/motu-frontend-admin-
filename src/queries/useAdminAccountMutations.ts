import { useMutation, useQueryClient } from '@tanstack/react-query';

import { patchAdminAccountStatus, postAdminAccount } from '@/apis/adminAccounts';
import { ACTIVITY_LOGS_QUERY_KEY } from '@/queries/useActivityLogsQuery';
import { ADMIN_ACCOUNTS_QUERY_KEY } from '@/queries/useAdminAccountsQuery';
import type { ChangeAdminStatusRequest, CreateAdminAccountRequest } from '@/types/admin';

// 관리자 계정을 바꾸면 계정 목록·상세와 관리자 활동 이력(ADMIN_CREATE·ADMIN_STATUS_CHANGE)을 다시 불러옵니다.
const useInvalidateAdminAccounts = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ADMIN_ACCOUNTS_QUERY_KEY }),
      queryClient.invalidateQueries({ queryKey: ACTIVITY_LOGS_QUERY_KEY }),
    ]);
};

export const useCreateAdminAccountMutation = () => {
  const invalidate = useInvalidateAdminAccounts();
  return useMutation({
    mutationFn: (body: CreateAdminAccountRequest) => postAdminAccount(body),
    retry: false,
    onSuccess: invalidate,
  });
};

export const useChangeAdminStatusMutation = (userId: number) => {
  const invalidate = useInvalidateAdminAccounts();
  return useMutation({
    mutationFn: (body: ChangeAdminStatusRequest) => patchAdminAccountStatus(userId, body),
    retry: false,
    onSuccess: invalidate,
  });
};
