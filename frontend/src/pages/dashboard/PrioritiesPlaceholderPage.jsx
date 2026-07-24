import AdminLayout from "../../layouts/AdminLayout"
import { LinkButton } from "../../components/router/nav"
import { useLocale } from "../../i18n/LocaleContext"

export default function PrioritiesPlaceholderPage() {
  const { t } = useLocale()
  const p = t.prioritiesPage

  return (
    <AdminLayout title={p.title} subtitle={p.subtitle}>
      <div className="panel mx-auto max-w-2xl rounded-2xl p-8 text-center shadow-sm">
        <p className="font-display text-2xl font-bold text-[var(--color-ink)]">{p.heading}</p>
        <p className="mt-3 text-sm text-[var(--color-ink-soft)]">{p.body}</p>
        <LinkButton
          to="/dashboard/map"
          className="mt-6 rounded-xl bg-[var(--color-sea)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          {p.back}
        </LinkButton>
      </div>
    </AdminLayout>
  )
}
