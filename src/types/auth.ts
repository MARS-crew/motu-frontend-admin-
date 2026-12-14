export type UserRole = 'USER' | 'ADMIN';

export type LoginUser = {
  userId: number;
  loginId: string;
  nickname: string;
  role: UserRole;
};

export type TokenResponse = {
  accessToken: string;
  // Access 토큰 유효시간 (초)
  accessTokenExpiresIn: number;
  // 재발급할 때마다 새 값으로 바뀝니다.
  refreshToken: string;
};

export type LoginRequest = {
  loginId: string;
  password: string;
};

export type LoginResponse = TokenResponse & {
  verificationRequired: false;
  // 임시 비밀번호로 로그인한 관리자 (비밀번호를 바꾸기 전에는 다른 관리자 API 가 403)
  passwordChangeRequired?: boolean;
  user: LoginUser;
};

// 새 기기 확인이 필요한 경우입니다. 관리자 웹은 기기 ID 를 보내지 않으므로 받지 않습니다.
export type LoginVerificationRequiredResponse = {
  verificationRequired: true;
};

// 비밀번호 오입력 시 error.details 로 내려오는 실패 횟수입니다.
export type LoginFailureDetails = {
  failCount?: number;
  maxFailCount?: number;
};

// 정지된 관리자가 맞는 비밀번호로 로그인했을 때만 error.details 로 내려옵니다. (정지 기록이 없으면 null)
export type BlockedAccountDetails = {
  reason?: string | null;
  // ISO, UTC
  blockedDate?: string | null;
};

// 관리자 접근 차단 화면(ADM-AUTH-01-E01)에 넘기는 계정 상태입니다.
export type BlockedAdminStatus = 'SUSPENDED' | 'WITHDRAWN';

export type BlockedAdminAccount = {
  status: BlockedAdminStatus;
  // 로그인 응답에만 있고 비밀번호 재설정 응답에는 없어, 값이 없으면 표시하지 않습니다.
  reason?: string;
  // YYYY.MM.DD
  processedAt?: string;
};

// 새 비밀번호 화면에서 재설정 요청 화면으로 돌려보낼 때 넘기는 안내입니다. (만료·사용된 링크)
export type PasswordResetLocationState = {
  linkErrorMessage?: string;
};
