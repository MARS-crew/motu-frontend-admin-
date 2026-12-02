import type {
  AdminAccount,
  AdminAccountDetail,
  AdminAccountFilters,
  AdminAccountItem,
  AdminAccountResponse,
  AdminAccountsParams,
} from '@/types/admin';
import { toLocalDateTime } from '@/utils/date';

export const toAdminAccountsParams = (
  filters: AdminAccountFilters,
  size: number,
): AdminAccountsParams => ({
  keyword: filters.keyword.trim() || undefined,
  status: filters.status === 'ALL' ? undefined : filters.status,
  page: filters.page,
  size,
});

export const toAdminAccount = (item: AdminAccountItem): AdminAccount => ({
  adminId: String(item.userId),
  loginId: item.loginId,
  name: item.name,
  email: item.email,
  status: item.userStatus,
  duty: item.duty,
  createdAt: toLocalDateTime(item.createDate),
  lastLoginAt: item.lastLoginDate ? toLocalDateTime(item.lastLoginDate) : null,
});

export const toAdminAccountDetail = (response: AdminAccountResponse): AdminAccountDetail => ({
  ...toAdminAccount(response),
  isPasswordChangeRequired: response.passwordChangeRequired,
  blockedReason: response.blockedReason,
  blockedAt: response.blockedDate ? toLocalDateTime(response.blockedDate) : null,
});
