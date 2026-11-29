import { useMutation, useQueryClient } from '@tanstack/react-query';

import { patchInitialGrant } from '@/apis/pointSetting';
import { ACTIVITY_LOGS_QUERY_KEY } from '@/queries/useActivityLogsQuery';
import { INITIAL_GRANT_QUERY_KEY } from '@/queries/useInitialGrantQuery';
import type { UpdateInitialGrantRequest } from '@/types/pointSetting';

// 성공하든 실패하든 최신 설정을 다시 불러옵니다. (다른 관리자가 먼저 바꾼 경우 새 금액·버전 확인)
// 변경 이력은 관리자 활동 이력에 남으므로 함께 다시 불러옵니다.
export const useUpdateInitialGrantMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateInitialGrantRequest) => patchInitialGrant(body),
    retry: false,
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: INITIAL_GRANT_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ACTIVITY_LOGS_QUERY_KEY }),
      ]),
  });
};
