import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router';

import { AdminStatusCard } from '@/components/admin/AdminStatusCard';
import { Button } from '@/components/common/Button';
import { Field } from '@/components/common/Field';
import { Notice } from '@/components/common/Notice';
import { TextInput } from '@/components/common/TextInput';
import { ROUTES } from '@/constants/routes';
import { useCreateAdminAccountMutation } from '@/queries/useAdminAccountMutations';
import { useAdminAccountQuery } from '@/queries/useAdminAccountsQuery';
import type { AdminCreateForm } from '@/schemas/adminSchema';
import { adminCreateSchema } from '@/schemas/adminSchema';
import { getApiErrorMessage } from '@/utils/apiError';
import { cn } from '@/utils/cn';

const CARD_CLASS_NAME =
  'flex flex-col gap-4 rounded-[14px] border border-motu-border bg-white p-6 self-stretch';

// ADM-ACC-02 관리자 계정 생성·상태 변경 (?target=관리자 user_id 로 들어오면 상태 변경 대상을 채웁니다)
export default function AdminManagePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const targetParam = searchParams.get('target');
  const targetId = targetParam ? Number(targetParam) : null;
  const {
    data: target,
    isLoading: isTargetLoading,
    isError: isTargetError,
    error: targetError,
  } = useAdminAccountQuery(targetId);
  const {
    mutate: createAccount,
    isPending: isCreating,
    error: createError,
  } = useCreateAdminAccountMutation();

  const createForm = useForm<AdminCreateForm>({
    resolver: zodResolver(adminCreateSchema),
    defaultValues: { loginId: '', name: '', email: '', duty: '' },
  });
  const createErrors = createForm.formState.errors;

  const targetMessage = isTargetLoading
    ? '대상 계정을 불러오는 중입니다.'
    : isTargetError
      ? getApiErrorMessage(targetError)
      : undefined;

  // 임시 비밀번호는 서버가 등록 이메일로 보내고, 최초 로그인 시 비밀번호를 바꾸게 합니다.
  // 메일을 보내지 못하면 계정도 만들지 않으며, 실패하면 입력값을 유지합니다.
  const handleCreate = (form: AdminCreateForm) =>
    createAccount(
      {
        loginId: form.loginId.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        duty: form.duty.trim() || undefined,
      },
      { onSuccess: () => void navigate(ROUTES.ADMINS) },
    );

  // 성공한 변경은 서버가 관리자 활동 이력에 남기고, 목록에서 그 계정을 선택한 채로 돌아갑니다.
  const handleStatusChanged = (adminId: string) =>
    void navigate(`${ROUTES.ADMINS}?selected=${encodeURIComponent(adminId)}`);

  return (
    <div className="flex items-start gap-5">
      <form
        noValidate
        onSubmit={createForm.handleSubmit(handleCreate)}
        className={cn(CARD_CLASS_NAME, 'min-w-0 flex-1')}
      >
        <h2 className="text-title-md font-bold text-motu-text-primary">관리자 계정 생성</h2>
        <Field label="관리자 아이디" htmlFor="loginId" errorMessage={createErrors.loginId?.message}>
          <TextInput
            id="loginId"
            autoComplete="off"
            hasError={Boolean(createErrors.loginId)}
            {...createForm.register('loginId')}
          />
        </Field>
        <Field label="관리자명" htmlFor="name" errorMessage={createErrors.name?.message}>
          <TextInput
            id="name"
            hasError={Boolean(createErrors.name)}
            {...createForm.register('name')}
          />
        </Field>
        <Field label="이메일" htmlFor="email" errorMessage={createErrors.email?.message}>
          <TextInput
            id="email"
            type="email"
            hasError={Boolean(createErrors.email)}
            {...createForm.register('email')}
          />
        </Field>
        <Field label="담당 업무(참고)" htmlFor="duty" errorMessage={createErrors.duty?.message}>
          <TextInput
            id="duty"
            hasError={Boolean(createErrors.duty)}
            {...createForm.register('duty')}
          />
        </Field>
        {createError && <Notice tone="danger">{getApiErrorMessage(createError)}</Notice>}
        <div className="flex flex-1 items-end justify-end">
          <Button type="submit" disabled={isCreating}>
            계정 생성
          </Button>
        </div>
      </form>

      <AdminStatusCard
        key={target?.adminId ?? 'none'}
        target={target ?? null}
        targetMessage={targetMessage}
        className={cn(CARD_CLASS_NAME, 'w-[400px] shrink-0')}
        onChanged={handleStatusChanged}
      />
    </div>
  );
}
