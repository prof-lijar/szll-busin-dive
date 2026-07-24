import { useLocale } from "../../i18n/LocaleContext"

export default function Header({ title, subtitle, onMenu, actions }) {
  const { locale, toggleLocale, t } = useLocale()

  return (
    <header className="shrink-0 border-b border-[var(--color-line)] bg-white/90 backdrop-blur-md">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenu}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-[var(--color-line)] bg-white text-[var(--color-ink)] lg:hidden"
            aria-label={t.menuOpen}
          >
            ☰
          </button>
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold tracking-tight text-[var(--color-sea-deep)]">
              {title}
            </p>
            {subtitle ? (
              <p className="truncate text-xs text-[var(--color-ink-soft)]">{subtitle}</p>
            ) : null}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <button
            type="button"
            onClick={toggleLocale}
            className="rounded-lg border border-[var(--color-line)] bg-white px-2.5 py-1.5 text-xs font-bold text-[var(--color-ink)]"
            title="KO / EN"
          >
            {locale === "ko" ? "EN" : "KO"}
          </button>
          <div className="hidden items-center gap-2 rounded-xl border border-[var(--color-line)] bg-white px-3 py-1.5 sm:flex">
            <span className="size-2 rounded-full bg-[var(--color-pass)]" />
            <span className="text-xs font-medium text-[var(--color-ink-soft)]">{t.admin}</span>
          </div>
        </div>
      </div>
    </header>
  )
}
