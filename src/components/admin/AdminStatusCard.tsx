import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/common/Button';
import { Field } from '@/components/common/Field';
import { Modal } from '@/components/common/Modal';
import { Notice } from '@/components/common/Notice';
import { Select } from '@/components/common/Select';
import { TextArea } from '@/components/common/TextArea';
import { TextInput } from '@/components/common/TextInput';
import { ADMIN_STATUS_LABELS, ADMIN_STATUS_OPTIONS } from '@/constants/admin';
import { useChangeAdminStatusMutation } from '@/queries/useAdminAccountMutations';
import type { AdminStatusForm } from '@/schemas/adminSchema';
import { adminStatusSchema } from '@/schemas/adminSchema';
import type { AdminAccountDetail } from '@/types/admin';
import { getApiErrorMessage } from '@/utils/apiError';
import { cn } from '@/utils/cn';

type AdminStatusCardProps = {
  // 목록에서 고른 대상 (없으면 입력을 막습니다)
  target: AdminAccountDetail | null;
  // 대상 조회 중·조회 실패 안내
  targetMessage?: string;
  className?: string;
  onChanged: (adminId: string) => void;
};

// ADM-ACC-02 계정 상태 변경 (사유 필수)
// 본인 정지(E01)·정상 관리자 0명이 되는 정지(E02)는 서버가 409 로 거절하고, 그 안내를 모달로 보여 줍니다.
// 대상이 바뀌면 기본값을 다시 잡도록 부모에서 key 로 대상 ID 를 넘깁니다.
export function AdminStatusCard({
  target,
  targetMessage,
  className,
  onChanged,
}: AdminStatusCardProps) {
  const [statusError, setStatusError] = useState<string | null>(null);
  const { mutate: changeStatus, isPending } = useChangeAdminStatusMutation(Number(target?.adminId));
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminStatusForm>({
    resolver: zodResolver(adminStatusSchema),
    defaultValues: {
      status: target?.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE',
      reason: '',
    },
  });
  const nextStatus = useWatch({ control, name: 'status' });

  // 실패하면 입력값을 유지합니다.
  const handleChangeStatus = (form: AdminStatusForm) => {
    if (!target) return;
    changeStatus(
      { status: form.status, reason: form.reason.trim() },
      {
        onSuccess: () => onChanged(target.adminId),
        onError: (error) => setStatusError(getApiErrorMessage(error)),
      },
    );
  };

  return (
    <form noValidate onSubmit={handleSubmit(handleChangeStatus)} className={cn(className)}>
      <h2 className="text-title-md font-bold text-motu-text-primary">계정 상태 변경</h2>
      <Field label="대상" htmlFor="target">
        <TextInput
          id="target"
          readOnly
          value={target ? `${target.loginId} (${ADMIN_STATUS_LABELS[target.status]})` : ''}
          placeholder={targetMessage ?? '목록에서 계정을 선택해 주세요.'}
        />
      </Field>
      <Field label="변경 상태" htmlFor="status">
        <Controller
          control={control}
          name="status"
          render={({ field }) => (
            <Select
              id="status"
              options={ADMIN_STATUS_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              disabled={!target}
            />
          )}
        />
      </Field>
      <Field label="변경 사유 *" htmlFor="reason" errorMessage={errors.reason?.message}>
        <TextArea
          id="reason"
          maxLength={200}
          disabled={!target}
          hasError={Boolean(errors.reason)}
          {...register('reason')}
        />
      </Field>
      {nextStatus === 'BLOCKED' && (
        <Notice tone="danger">정지 계정은 관리자 사이트에 로그인할 수 없습니다.</Notice>
      )}
      <Button type="submit" disabled={!target || isPending} className="w-full">
        상태 변경
      </Button>

      <Modal
        isOpen={Boolean(statusError)}
        onClose={() => setStatusError(null)}
        size="sm"
        title="관리자 상태를 변경할 수 없습니다"
        description={<p className="text-body-md">{statusError}</p>}
        actions={<Button onClick={() => setStatusError(null)}>확인</Button>}
      />
    </form>
  );
}
