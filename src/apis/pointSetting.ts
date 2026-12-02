import { api } from '@/apis/instance';
import type { ApiResponse } from '@/types/api';
import type { InitialGrantResponse, UpdateInitialGrantRequest } from '@/types/pointSetting';

// 신규 가입 초기 지급 포인트 조회
export const getInitialGrant = async () => {
  const { data } = await api.get<ApiResponse<InitialGrantResponse>>(
    '/admin/point-settings/initial-grant',
  );
  return data.data;
};

// 신규 가입 초기 지급 포인트 변경 (이후 가입하는 회원부터 적용)
export const patchInitialGrant = async (body: UpdateInitialGrantRequest) => {
  const { data } = await api.patch<ApiResponse<InitialGrantResponse>>(
    '/admin/point-settings/initial-grant',
    body,
  );
  return data.data;
};
