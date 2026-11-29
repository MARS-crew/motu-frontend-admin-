// GET·PATCH /admin/point-settings/initial-grant 응답
export type InitialGrantResponse = {
  // 이후 신규 가입자에게 지급할 포인트
  amount: number;
  // 설정 버전 (다른 관리자의 변경과 충돌 확인용)
  version: number;
  // ISO 일시 (UTC), 설정 준비 또는 마지막 변경 시각
  modifiedDate: string;
};

// PATCH /admin/point-settings/initial-grant
export type UpdateInitialGrantRequest = {
  amount: number;
  // 조회한 현재 설정 버전 (다른 관리자가 먼저 바꿨으면 409)
  expectedVersion: number;
  // 1~200자, 관리자 활동 이력에 남습니다.
  reason: string;
};
