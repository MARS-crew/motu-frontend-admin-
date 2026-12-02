import { api } from '@/apis/instance';
import type {
  AdminAccountItem,
  AdminAccountResponse,
  AdminAccountsParams,
  ChangeAdminStatusRequest,
  CreateAdminAccountRequest,
} from '@/types/admin';
import type { ApiResponse, PageResponse } from '@/types/api';

// 로그인한 관리자 본인의 비밀번호 변경 (임시 비밀번호 → 새 비밀번호)
export const patchMyAdminPassword = async (currentPassword: string, newPassword: string) => {
  await api.patch('/admin/admin-accounts/me/password', { currentPassword, newPassword });
};

// 관리자 계정 목록 (최근 생성순, keyword 는 아이디·관리자명·이메일 일부 일치)
export const getAdminAccounts = async (params: AdminAccountsParams) => {
  const { data } = await api.get<ApiResponse<PageResponse<AdminAccountItem>>>(
    '/admin/admin-accounts',
    { params },
  );
  return data.data;
};

// 관리자 계정 상세 (임시 비밀번호 상태, 정지 계정이면 최근 정지 사유·처리일 포함)
export const getAdminAccount = async (userId: number) => {
  const { data } = await api.get<ApiResponse<AdminAccountResponse>>(
    `/admin/admin-accounts/${userId}`,
  );
  return data.data;
};

// 관리자 계정 생성 (임시 비밀번호를 등록 이메일로 보내고, 최초 로그인 시 비밀번호를 바꾸게 합니다)
export const postAdminAccount = async (body: CreateAdminAccountRequest) => {
  const { data } = await api.post<ApiResponse<{ userId: number; loginId: string }>>(
    '/admin/admin-accounts',
    body,
  );
  return data.data;
};

// 관리자 계정 상태 변경 (본인 정지·정상 관리자 0명이 되는 정지는 서버가 409 로 거절)
export const patchAdminAccountStatus = async (userId: number, body: ChangeAdminStatusRequest) => {
  await api.patch(`/admin/admin-accounts/${userId}/status`, body);
};
