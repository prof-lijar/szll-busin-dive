import { useLocale } from "../../i18n/LocaleContext"

export default function Header({ title, subtitle, onMenu, actions }) {
  const { locale, setLocale, t } = useLocale()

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
          <div
            className="inline-flex overflow-hidden rounded-lg border border-[var(--color-line)] bg-white"
            role="group"
            aria-label="Language"
            title="KO / EN"
          >
            <button
              type="button"
              onClick={() => setLocale("ko")}
              className={`px-2.5 py-1.5 text-xs font-bold transition ${
                locale === "ko"
                  ? "bg-[var(--color-sea-deep)] text-white"
                  : "text-[var(--color-ink)] hover:bg-[var(--color-sand)]"
              }`}
            >
              KO
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`px-2.5 py-1.5 text-xs font-bold transition ${
                locale === "en"
                  ? "bg-[var(--color-sea-deep)] text-white"
                  : "text-[var(--color-ink)] hover:bg-[var(--color-sand)]"
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
