import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';

import { Button } from '@/components/common/Button';
import { Field } from '@/components/common/Field';
import { InfoCard } from '@/components/common/InfoCard';
import { InfoRow } from '@/components/common/InfoRow';
import { Modal } from '@/components/common/Modal';
import { Notice } from '@/components/common/Notice';
import { PageHeading } from '@/components/common/PageHeading';
import { PlaceholderSection } from '@/components/common/PlaceholderSection';
import { TextArea } from '@/components/common/TextArea';
import { PointInput } from '@/components/member/PointInput';
import { POINT_SETTINGS_CONCURRENT_UPDATE } from '@/constants/errorCodes';
import { ROUTES } from '@/constants/routes';
import { useInitialGrantQuery } from '@/queries/useInitialGrantQuery';
import { useUpdateInitialGrantMutation } from '@/queries/useUpdateInitialGrantMutation';
import type { InitialPointsForm } from '@/schemas/memberSchema';
import { initialPointsSchema, toPointNumber } from '@/schemas/memberSchema';
import { getApiError, getApiErrorMessage } from '@/utils/apiError';
import { formatNumber } from '@/utils/format';

type PendingChange = {
  amount: number;
  reason: string;
  // 확인 모달을 연 시점의 현재 금액·설정 버전 (이 버전 기준으로 변경합니다)
  beforeAmount: number;
  expectedVersion: number;
};

const CONCURRENT_UPDATE_MESSAGE =
  '다른 관리자가 먼저 초기 지급 포인트를 변경했습니다. 현재 초기 지급 포인트를 확인한 뒤 다시 설정 변경해 주세요.';

// ADM-MBR-03 초기 지급 포인트 설정 (이후 가입하는 신규 회원부터 적용)
export default function InitialPointsPage() {
  const navigate = useNavigate();
  const [pendingChange, setPendingChange] = useState<PendingChange | null>(null);
  const [isConflict, setIsConflict] = useState(false);
  const { data: setting, isPending, isError, error } = useInitialGrantQuery();
  const updateInitialGrant = useUpdateInitialGrantMutation();

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InitialPointsForm>({
    resolver: zodResolver(initialPointsSchema),
    defaultValues: { amount: '', reason: '' },
  });

  if (isError) return <PlaceholderSection description={getApiErrorMessage(error)} />;
  if (isPending) return <PlaceholderSection description="초기 지급 포인트를 불러오는 중입니다." />;

  // 취소하면 기존 값을 유지하고 회원 목록으로 돌아갑니다.
  const handleCancel = () => void navigate(ROUTES.MEMBERS);
  const handleOpenConfirm = (form: InitialPointsForm) => {
    setIsConflict(false);
    updateInitialGrant.reset();
    setPendingChange({
      amount: toPointNumber(form.amount),
      reason: form.reason.trim(),
      beforeAmount: setting.amount,
      expectedVersion: setting.version,
    });
  };
  const handleCloseConfirm = () => {
    updateInitialGrant.reset();
    setPendingChange(null);
  };
  // 변경 전·후 금액, 사유, 담당 관리자, 변경 일시는 서버가 활동 이력에 저장합니다.
  // 다른 관리자가 먼저 바꿨으면 새 버전으로 자동 덮어쓰지 않고, 최신 금액을 다시 확인받습니다.
  const handleSave = () => {
    if (!pendingChange) return;
    const { amount, reason, expectedVersion } = pendingChange;
    updateInitialGrant.mutate(
      { amount, reason, expectedVersion },
      {
        onSuccess: () => {
          setPendingChange(null);
          void navigate(ROUTES.MEMBERS, { replace: true });
        },
        onError: (saveError) => {
          if (getApiError(saveError)?.code !== POINT_SETTINGS_CONCURRENT_UPDATE) return;
          setPendingChange(null);
          setIsConflict(true);
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeading title="초기 지급 포인트 설정" />
      <InfoCard
        items={[{ label: '현재 초기 지급 포인트', value: `${formatNumber(setting.amount)} P` }]}
      />
      <form
        noValidate
        onSubmit={handleSubmit(handleOpenConfirm)}
        className="flex flex-col gap-5 rounded-[14px] border border-motu-border bg-white p-6"
      >
        <Field
          label="변경 금액 *"
          htmlFor="amount"
          errorMessage={errors.amount?.message}
          className="w-80"
        >
          <Controller
            control={control}
            name="amount"
            render={({ field }) => (
              <PointInput
                id="amount"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                hasError={Boolean(errors.amount)}
              />
            )}
          />
        </Field>
        <Field label="변경 사유 *" htmlFor="reason" errorMessage={errors.reason?.message}>
          <TextArea
            id="reason"
            maxLength={200}
            hasError={Boolean(errors.reason)}
            {...register('reason')}
          />
        </Field>
        <Notice tone={isConflict ? 'danger' : 'neutral'}>
          {isConflict
            ? CONCURRENT_UPDATE_MESSAGE
            : '변경 금액은 이후 가입하는 신규 회원부터 적용되며 기존 회원에게 소급 적용되지 않음.'}
        </Notice>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={handleCancel}>
            취소
          </Button>
          <Button type="submit">설정 변경</Button>
        </div>
      </form>

      <Modal
        isOpen={pendingChange !== null}
        onClose={handleCloseConfirm}
        size="md"
        title="초기 지급 포인트를 변경할까요?"
        actions={
          <>
            <Button variant="secondary" onClick={handleCloseConfirm}>
              취소
            </Button>
            <Button disabled={updateInitialGrant.isPending} onClick={handleSave}>
              설정 변경
            </Button>
          </>
        }
      >
        <dl className="flex flex-col gap-3.5">
          <InfoRow
            label="변경 전"
            value={pendingChange && `${formatNumber(pendingChange.beforeAmount)} P`}
          />
          <InfoRow
            label="변경 후"
            value={pendingChange && `${formatNumber(pendingChange.amount)} P`}
          />
          <InfoRow label="변경 사유" value={pendingChange?.reason} />
        </dl>
        {updateInitialGrant.error ? (
          <Notice tone="danger">{getApiErrorMessage(updateInitialGrant.error)}</Notice>
        ) : (
          <Notice>
            이후 가입하는 신규 회원부터 적용되며 기존 회원에게 소급 적용되지 않습니다.
          </Notice>
        )}
      </Modal>
    </div>
  );
}
