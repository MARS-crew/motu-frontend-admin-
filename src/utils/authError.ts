import {
  AUTH_ACCOUNT_BLOCKED,
  AUTH_ACCOUNT_LOCKED,
  AUTH_ADMIN_ACCOUNT_WITHDRAWN,
  AUTH_INVALID_CREDENTIALS,
} from '@/constants/errorCodes';
import type { BlockedAccountDetails, BlockedAdminAccount, LoginFailureDetails } from '@/types/auth';
import { getApiError, getApiErrorMessage } from '@/utils/apiError';
import { formatDate } from '@/utils/date';

// 일반 회원 계정으로 관리자 로그인을 시도한 경우입니다.
export class NotAdminAccountError extends Error {
  constructor() {
    super('관리자 계정이 아닙니다. 관리자 아이디로 로그인해 주세요.');
    this.name = 'NotAdminAccountError';
  }
}

// 서버 잠금 안내는 사용자 앱의 '문의하기'를 가리키므로 관리자용 문구로 바꿉니다.
const ADMIN_LOCKED_MESSAGE =
  '비밀번호 입력 실패가 5회 누적되어 계정이 잠겼습니다. 다른 관리자에게 잠금 해제를 요청해 주세요.';

// 로그인 실패 안내 문구 (비밀번호 칸 아래 고정 자리에 표시합니다)
export const getLoginErrorMessage = (error: unknown) => {
  if (error instanceof NotAdminAccountError) return error.message;

  const apiError = getApiError(error);
  if (apiError?.code === AUTH_ACCOUNT_LOCKED) return ADMIN_LOCKED_MESSAGE;
  if (apiError?.code === AUTH_INVALID_CREDENTIALS) {
    const { failCount, maxFailCount } = (apiError.details ?? {}) as LoginFailureDetails;
    return failCount && maxFailCount
      ? `${apiError.message} (실패 ${failCount}/${maxFailCount}회)`
      : apiError.message;
  }
  return getApiErrorMessage(error);
};

// 정지·탈퇴 관리자의 로그인 실패를 접근 차단 화면에 넘길 값으로 바꿉니다. 그 밖의 오류는 null 입니다.
export const getBlockedAdminAccount = (error: unknown): BlockedAdminAccount | null => {
  const apiError = getApiError(error);
  if (apiError?.code === AUTH_ADMIN_ACCOUNT_WITHDRAWN) return { status: 'WITHDRAWN' };
  if (apiError?.code !== AUTH_ACCOUNT_BLOCKED) return null;

  const { reason, blockedDate } = (apiError.details ?? {}) as BlockedAccountDetails;
  return {
    status: 'SUSPENDED',
    reason: reason ?? undefined,
    processedAt: blockedDate ? formatDate(new Date(blockedDate)) : undefined,
  };
};

// 링크 없이 새 비밀번호 화면에 들어온 경우의 안내입니다. (서버의 만료·사용 링크 문구와 같게 맞춥니다)
export const INVALID_RESET_LINK_MESSAGE =
  '재설정 링크가 만료되었거나 이미 사용되었습니다. 비밀번호 재설정을 다시 요청해 주세요.';

// 비밀번호 재설정 실패 안내 문구입니다. 잠긴 계정은 로그인과 같은 관리자용 문구로 바꿉니다.
export const getPasswordResetErrorMessage = (error: unknown) =>
  getApiError(error)?.code === AUTH_ACCOUNT_LOCKED
    ? ADMIN_LOCKED_MESSAGE
    : getApiErrorMessage(error);
