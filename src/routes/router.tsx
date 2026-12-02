import { createBrowserRouter } from 'react-router';

import { AdminLayout } from '@/components/layout/AdminLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { ROUTES } from '@/constants/routes';
import AdminManagePage from '@/pages/admins/AdminManagePage';
import AdminsPage from '@/pages/admins/AdminsPage';
import BlockedPage from '@/pages/blocked/BlockedPage';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import InquiriesPage from '@/pages/inquiries/InquiriesPage';
import ListingDetailPage from '@/pages/listings/ListingDetailPage';
import ListingReviewPage from '@/pages/listings/ListingReviewPage';
import ListingsPage from '@/pages/listings/ListingsPage';
import InitialPointsPage from '@/pages/members/InitialPointsPage';
import LoginPage from '@/pages/login/LoginPage';
import MemberDetailPage from '@/pages/members/MemberDetailPage';
import MemberPointsPage from '@/pages/members/MemberPointsPage';
import MembersPage from '@/pages/members/MembersPage';
import MemberStatusPage from '@/pages/members/MemberStatusPage';
import MemberUnlockPage from '@/pages/members/MemberUnlockPage';
import ActivityLogsPage from '@/pages/monitoring/ActivityLogsPage';
import MonitoringDetailPage from '@/pages/monitoring/MonitoringDetailPage';
import MonitoringPage from '@/pages/monitoring/MonitoringPage';
import ServiceMetricsPage from '@/pages/monitoring/ServiceMetricsPage';
import NotFoundPage from '@/pages/not-found/NotFoundPage';
import NoticeDeletePage from '@/pages/notices/NoticeDeletePage';
import NoticeFormPage from '@/pages/notices/NoticeFormPage';
import NoticesPage from '@/pages/notices/NoticesPage';
import PasswordChangePage from '@/pages/password-change/PasswordChangePage';
import PasswordResetConfirmPage from '@/pages/password-reset/PasswordResetConfirmPage';
import PasswordResetRequestPage from '@/pages/password-reset/PasswordResetRequestPage';
import ProductClosePage from '@/pages/products/ProductClosePage';
import ProductDetailPage from '@/pages/products/ProductDetailPage';
import ProductEditPage from '@/pages/products/ProductEditPage';
import ProductsPage from '@/pages/products/ProductsPage';
import ProductTradingPage from '@/pages/products/ProductTradingPage';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { PublicOnlyRoute } from '@/routes/PublicOnlyRoute';
import type { RouteHandle } from '@/routes/routeHandle';

// handle.title 은 헤더(와 브라우저 탭)에 표시되는 페이지 제목입니다.
const title = (value: string): RouteHandle => ({ title: value });

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      // 로그인 전에만 접근
      {
        element: <PublicOnlyRoute />,
        children: [{ path: ROUTES.LOGIN, element: <LoginPage />, handle: title('관리자 로그인') }],
      },
      // 로그인 여부와 관계없이 접근 (비밀번호 재설정, 메일 링크, 차단 안내)
      // 로그인한 채 만료된 메일 링크를 열어도 재설정 요청 화면에서 안내를 볼 수 있어야 합니다.
      {
        path: ROUTES.PASSWORD_RESET,
        element: <PasswordResetRequestPage />,
        handle: title('비밀번호 재설정'),
      },
      {
        path: ROUTES.PASSWORD_RESET_CONFIRM,
        element: <PasswordResetConfirmPage />,
        handle: title('새 비밀번호 설정'),
      },
      { path: ROUTES.BLOCKED, element: <BlockedPage />, handle: title('접근 차단') },
      // 로그인 후, 사이드바·헤더 없이 표시
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: ROUTES.PASSWORD_CHANGE,
            element: <PasswordChangePage />,
            handle: title('최초 비밀번호 변경'),
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: ROUTES.DASHBOARD, element: <DashboardPage />, handle: title('운영 현황') },
          {
            path: ROUTES.INQUIRIES,
            element: <InquiriesPage />,
            handle: title('계정·인증 문의 관리'),
          },
          { path: ROUTES.LISTINGS, element: <ListingsPage />, handle: title('상장 신청 목록') },
          {
            path: ROUTES.LISTING_DETAIL,
            element: <ListingDetailPage />,
            handle: title('상장 신청 상세 심사'),
          },
          {
            path: ROUTES.LISTING_REVIEW,
            element: <ListingReviewPage />,
            handle: title('승인·반려·보완 요청'),
          },
          { path: ROUTES.PRODUCTS, element: <ProductsPage />, handle: title('상장 상품 목록') },
          {
            path: ROUTES.PRODUCT_DETAIL,
            element: <ProductDetailPage />,
            handle: title('상장 상품 상세'),
          },
          {
            path: ROUTES.PRODUCT_EDIT,
            element: <ProductEditPage />,
            handle: title('상장 상품 정보 수정'),
          },
          {
            path: ROUTES.PRODUCT_TRADING,
            element: <ProductTradingPage />,
            handle: title('거래 중지 및 재개'),
          },
          {
            path: ROUTES.PRODUCT_CLOSE,
            element: <ProductClosePage />,
            handle: title('상품 종료 확인'),
          },
          {
            path: ROUTES.MONITORING,
            element: <MonitoringPage />,
            handle: {
              title: '거래 및 주문 모니터링',
              action: { label: '서비스 주요 지표', to: ROUTES.MONITORING_METRICS },
            },
          },
          {
            path: ROUTES.MONITORING_METRICS,
            element: <ServiceMetricsPage />,
            handle: {
              title: '서비스 주요 지표',
              action: { label: '거래·주문 목록', to: ROUTES.MONITORING },
            },
          },
          {
            path: ROUTES.ACTIVITY_LOGS,
            element: <ActivityLogsPage />,
            handle: title('관리자 활동 이력'),
          },
          {
            path: ROUTES.MONITORING_DETAIL,
            element: <MonitoringDetailPage />,
            handle: title('이상 거래 상세'),
          },
          { path: ROUTES.NOTICES, element: <NoticesPage />, handle: title('공지 목록') },
          {
            path: ROUTES.NOTICE_NEW,
            element: <NoticeFormPage />,
            handle: title('공지 작성 및 수정'),
          },
          {
            path: ROUTES.NOTICE_EDIT,
            element: <NoticeFormPage />,
            handle: title('공지 작성 및 수정'),
          },
          {
            path: ROUTES.NOTICE_DELETE,
            element: <NoticeDeletePage />,
            handle: title('공지 삭제 확인'),
          },
          { path: ROUTES.ADMINS, element: <AdminsPage />, handle: title('관리자 계정') },
          {
            path: ROUTES.ADMIN_MANAGE,
            element: <AdminManagePage />,
            handle: title('관리자 계정'),
          },
          // 회원 관리 하위 화면은 헤더에 메뉴 이름을, 본문 상단에 화면 이름을 표시합니다.
          { path: ROUTES.MEMBERS, element: <MembersPage />, handle: title('회원 관리') },
          {
            path: ROUTES.MEMBER_INITIAL_POINTS,
            element: <InitialPointsPage />,
            handle: title('회원 관리'),
          },
          { path: ROUTES.MEMBER_DETAIL, element: <MemberDetailPage />, handle: title('회원 관리') },
          { path: ROUTES.MEMBER_STATUS, element: <MemberStatusPage />, handle: title('회원 관리') },
          { path: ROUTES.MEMBER_UNLOCK, element: <MemberUnlockPage />, handle: title('회원 관리') },
          { path: ROUTES.MEMBER_POINTS, element: <MemberPointsPage />, handle: title('회원 관리') },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);
