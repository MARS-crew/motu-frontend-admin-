import type { MonitoringPeriod } from '@/types/monitoring';

// 모든 관리자 계정은 같은 ADMIN 권한을 갖습니다.
// 백엔드 userStatus 와 같은 값입니다. (ACTIVE 정상, BLOCKED 정지, LOCKED 잠금, WITHDRAWN 탈퇴)
export type AdminAccountStatus = 'ACTIVE' | 'LOCKED' | 'BLOCKED' | 'WITHDRAWN';

// 관리자가 직접 바꿀 수 있는 상태입니다.
export type ChangeableAdminAccountStatus = 'ACTIVE' | 'BLOCKED';

export type AdminAccount = {
  // 관리자 user_id (숫자 문자열)
  adminId: string;
  loginId: string;
  name: string;
  email: string | null;
  status: AdminAccountStatus;
  // 담당 업무 (참고값), 없으면 null
  duty: string | null;
  // YYYY-MM-DDTHH:mm (KST)
  createdAt: string;
  // YYYY-MM-DDTHH:mm (KST), 로그인 이력이 없으면 null
  lastLoginAt: string | null;
};

// 하단 상세 패널 · 상태 변경 대상
export type AdminAccountDetail = AdminAccount & {
  // 임시 비밀번호 상태 (최초 로그인 후 비밀번호를 바꿔야 함)
  isPasswordChangeRequired: boolean;
  // 정지 계정이고 정지 기록이 있을 때만 값이 있습니다.
  blockedReason: string | null;
  blockedAt: string | null;
};

export type AdminAccountFilters = {
  // 아이디·이름·이메일
  keyword: string;
  status: AdminAccountStatus | 'ALL';
  // 1부터
  page: number;
};

// GET /admin/admin-accounts 목록 항목
export type AdminAccountItem = {
  userId: number;
  loginId: string;
  // 관리자명이 없는 seed 관리자는 닉네임, 그것도 없으면 아이디
  name: string;
  email: string | null;
  userStatus: AdminAccountStatus;
  duty: string | null;
  // ISO 일시 (UTC)
  createDate: string;
  lastLoginDate: string | null;
};

// GET /admin/admin-accounts/{userId}
export type AdminAccountResponse = AdminAccountItem & {
  passwordChangeRequired: boolean;
  blockedReason: string | null;
  blockedDate: string | null;
};

export type AdminAccountsParams = {
  keyword?: string;
  status?: AdminAccountStatus;
  page: number;
  size: number;
};

// PATCH /admin/admin-accounts/{userId}/status (사유 1~200자)
export type ChangeAdminStatusRequest = {
  status: ChangeableAdminAccountStatus;
  reason: string;
};

// 백엔드 관리자 활동 이력 enum 과 같은 값을 씁니다.
export type ActivityTargetType =
  | 'LISTING_APPLICATION'
  | 'STOCK'
  | 'USER'
  | 'POINT_SETTING'
  | 'ADMIN'
  | 'NOTICE'
  | 'INQUIRY'
  | 'ANOMALY';

export type ActivityAction =
  | 'LISTING_REVIEW_START'
  | 'LISTING_APPROVE'
  | 'LISTING_REVISION_REQUEST'
  | 'LISTING_REVISION_DEADLINE_UPDATE'
  | 'LISTING_REJECT'
  | 'STOCK_UPDATE'
  | 'STOCK_PAUSE'
  | 'STOCK_RESUME'
  | 'STOCK_CLOSE'
  | 'USER_STATUS_CHANGE'
  | 'USER_UNLOCK'
  | 'POINT_GRANT'
  | 'POINT_RECALL'
  | 'INITIAL_GRANT_UPDATE'
  | 'ADMIN_CREATE'
  | 'ADMIN_STATUS_CHANGE'
  | 'NOTICE_PUBLISH'
  | 'NOTICE_HIDE'
  | 'NOTICE_DELETE'
  | 'NOTICE_UPDATE'
  | 'INQUIRY_START'
  | 'INQUIRY_REPLY_DRAFT_SAVE'
  | 'INQUIRY_REPLY_SEND'
  | 'ANOMALY_ACTION';

export type ActivityResult = 'SUCCESS' | 'FAILURE';

// 활동 이력 목록 행
export type ActivityLog = {
  // 숫자 문자열
  activityLogId: string;
  // YYYY-MM-DDTHH:mm (KST)
  createdAt: string;
  adminLoginId: string;
  targetType: ActivityTargetType;
  // PRD-018 · SaaS Index, USR-1024 · motuuser 같은 화면 표기용 대상
  targetLabel: string;
  action: ActivityAction;
  result: ActivityResult;
};

// 선택한 활동 이력의 변경 전·후 값과 사유
export type ActivityLogDetail = {
  before: string;
  after: string;
  reason: string;
  // 마스킹된 접속 IP
  ipAddress: string;
};

export type ActivityLogFilters = {
  adminLoginId: string;
  targetType: ActivityTargetType | 'ALL';
  action: ActivityAction | 'ALL';
  period: MonitoringPeriod;
  from: string | null;
  to: string | null;
  // 1부터
  page: number;
};

// GET /admin/activity-logs 목록 항목
export type AdminActivityLogItem = {
  activityLogId: number;
  // ISO 일시 (UTC)
  createDate: string;
  adminId: number;
  adminLoginId: string;
  targetType: ActivityTargetType;
  targetId: number;
  // 처리 당시 대상 이름 (상품명, 아이디, 공지 제목 등)
  targetLabel: string;
  action: ActivityAction;
  result: ActivityResult;
  summary: string;
};

// GET /admin/activity-logs/{activityLogId}
export type AdminActivityLogResponse = AdminActivityLogItem & {
  // { 항목: 값 }
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  reason: string;
  ipAddress: string;
};

export type AdminActivityLogsParams = {
  adminLoginId?: string;
  targetType?: ActivityTargetType;
  targetId?: number;
  action?: ActivityAction;
  from?: string;
  to?: string;
  page: number;
  size: number;
};

// POST /admin/admin-accounts (담당 업무는 참고값, 비우면 보내지 않습니다)
export type CreateAdminAccountRequest = {
  loginId: string;
  name: string;
  email: string;
  duty?: string;
};
