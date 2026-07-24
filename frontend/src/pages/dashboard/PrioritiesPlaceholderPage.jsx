import AdminLayout from "../../layouts/AdminLayout"
import { LinkButton } from "../../components/router/nav"

export default function PrioritiesPlaceholderPage() {
  return (
    <AdminLayout
      title="우선순위"
      subtitle="/dashboard/priorities · 다음 구현 예정"
    >
      <div className="panel mx-auto max-w-2xl rounded-2xl p-8 text-center shadow-sm">
        <p className="font-display text-2xl font-bold">우선순위 페이지 준비 중</p>
        <p className="mt-3 text-sm text-[var(--color-ink-soft)]">
          지도 상세 패널의 &quot;우선순위 보기&quot;에서 이 경로로 연결됩니다.
          셀 ID·격차지수·검증 요청 상태를 넘겨받아 목록화할 예정입니다.
        </p>
        <LinkButton
          to="/dashboard/map"
          className="mt-6 rounded-xl bg-[var(--color-sea)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          사각지대 지도로 돌아가기
        </LinkButton>
      </div>
    </AdminLayout>
  )
}
