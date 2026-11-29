import { useQuery } from '@tanstack/react-query';

import { getInitialGrant } from '@/apis/pointSetting';

export const INITIAL_GRANT_QUERY_KEY = ['admin', 'point-settings', 'initial-grant'];

export const useInitialGrantQuery = () =>
  useQuery({
    queryKey: INITIAL_GRANT_QUERY_KEY,
    queryFn: getInitialGrant,
  });
