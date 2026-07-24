import { useMemo, useState } from "react"
import StatusBadge from "../ui/StatusBadge"
import { PLACES, VERIFY_TARGETS, getPlace, getRegion } from "../../data/mockData"
import { enumLabel, formatMessage, pickLocalized, useLocale } from "../../i18n/LocaleContext"

const emptyForm = {
  entranceWidth: "",
  doorThreshold: "",
  ramp: "",
  elevator: "",
  restroom: "",
  parking: "",
  charging: "",
  tableHeight: "",
  verdict: "UNKNOWN",
  memo: "",
}

const priorityStyle = {
  high: "bg-[var(--color-fail-bg)] text-[var(--color-fail)]",
  medium: "bg-[var(--color-unknown-bg)] text-[var(--color-unknown)]",
  low: "bg-[var(--color-sea-mist)] text-[var(--color-sea)]",
}

export default function VerifyView() {
  const { locale, t } = useLocale()
  const v = t.verifyPage
  const [selectedId, setSelectedId] = useState(VERIFY_TARGETS[0]?.id ?? null)
  const [form, setForm] = useState(emptyForm)
  const [submitted, setSubmitted] = useState(false)

  const selected = useMemo(
    () => VERIFY_TARGETS.find((item) => item.id === selectedId) ?? null,
    [selectedId],
  )
  const place = selected ? getPlace(selected.placeId) : null

  function handleSelect(id) {
    setSelectedId(id)
    setForm(emptyForm)
    setSubmitted(false)
  }

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <section className="panel rounded-2xl p-5 shadow-sm">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-accent)] uppercase">
          {v.eyebrow}
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-[var(--color-ink)]">{v.heading}</h2>
        <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{v.lead}</p>
      </section>

      <section className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <article className="panel flex min-h-0 flex-col rounded-2xl p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[var(--color-ink)]">{v.listTitle}</h3>
            <span className="text-xs text-[var(--color-ink-soft)]">
              {formatMessage(v.count, { n: VERIFY_TARGETS.length })}
            </span>
          </div>
          <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
            {VERIFY_TARGETS.map((item) => {
              const target = getPlace(item.placeId)
              const active = item.id === selectedId
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full rounded-xl border px-3 py-3 text-left transition ${
                      active
                        ? "border-[var(--color-sea)] bg-[var(--color-sea-mist)]"
                        : "border-[var(--color-line)] bg-white/70 hover:border-[var(--color-sea)]/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-[var(--color-ink)]">
                          {pickLocalized(target, "name", locale)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--color-ink-soft)]">
                          {enumLabel(t, "region", target?.regionId, getRegion(target?.regionId)?.name)}{" "}
                          ·{" "}
                          {formatMessage(v.assignee, {
                            name: pickLocalized(item, "assigned", locale),
                          })}
                        </p>
                      </div>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${priorityStyle[item.priority]}`}
                      >
                        {item.priority}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="text-xs text-[var(--color-ink-soft)]">
                        {pickLocalized(item, "reason", locale)}
                      </p>
                      {target ? <StatusBadge status={target.status} size="sm" /> : null}
                    </div>
                    <p className="mt-2 text-[11px] font-medium text-[var(--color-ink-soft)]">
                      {formatMessage(v.due, { date: item.due })}
                    </p>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="mt-3 rounded-xl bg-[var(--color-sand)] px-3 py-2 text-xs text-[var(--color-ink-soft)]">
            {formatMessage(v.listHint, { n: PLACES.length })}
          </div>
        </article>

        <article className="panel rounded-2xl p-5 shadow-sm">
          {place && selected ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--color-ink-soft)] uppercase">
                    {v.formTitle}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-[var(--color-ink)]">
                    {pickLocalized(place, "name", locale)}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[var(--color-ink-soft)]">
                    <span>{pickLocalized(selected, "reason", locale)}</span>
                    <span aria-hidden>·</span>
                    <span>{v.currentVerdict}</span>
                    <StatusBadge status={place.status} size="sm" />
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-5 grid gap-3 sm:grid-cols-2">
                <Field
                  label={v.entranceWidth}
                  value={form.entranceWidth}
                  onChange={(val) => updateField("entranceWidth", val)}
                  type="number"
                />
                <Field
                  label={v.doorThreshold}
                  value={form.doorThreshold}
                  onChange={(val) => updateField("doorThreshold", val)}
                  type="number"
                />
                <SelectField
                  label={v.ramp}
                  value={form.ramp}
                  onChange={(val) => updateField("ramp", val)}
                  options={v}
                />
                <SelectField
                  label={v.elevator}
                  value={form.elevator}
                  onChange={(val) => updateField("elevator", val)}
                  options={v}
                />
                <SelectField
                  label={v.restroom}
                  value={form.restroom}
                  onChange={(val) => updateField("restroom", val)}
                  options={v}
                />
                <SelectField
                  label={v.parking}
                  value={form.parking}
                  onChange={(val) => updateField("parking", val)}
                  options={v}
                />
                <SelectField
                  label={v.charging}
                  value={form.charging}
                  onChange={(val) => updateField("charging", val)}
                  options={v}
                />
                <Field
                  label={v.tableHeight}
                  value={form.tableHeight}
                  onChange={(val) => updateField("tableHeight", val)}
                  type="number"
                />
                <label className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
                    {v.finalVerdict}
                  </span>
                  <select
                    value={form.verdict}
                    onChange={(e) => updateField("verdict", e.target.value)}
                    className="h-10 rounded-xl border border-[var(--color-line)] bg-white px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-sea)] focus:ring-2 focus:ring-[var(--color-sea)]/15"
                  >
                    <option value="PASS">PASS</option>
                    <option value="UNKNOWN">UNKNOWN</option>
                    <option value="FAIL">FAIL</option>
                  </select>
                </label>

                <label className="sm:col-span-2 flex flex-col gap-1">
                  <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
                    {v.memo}
                  </span>
                  <textarea
                    value={form.memo}
                    onChange={(e) => updateField("memo", e.target.value)}
                    rows={3}
                    placeholder={v.memoPlaceholder}
                    className="rounded-xl border border-[var(--color-line)] bg-white px-3 py-2 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-sea)] focus:ring-2 focus:ring-[var(--color-sea)]/15"
                  />
                </label>

                <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="rounded-xl bg-[var(--color-sea)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-sea-deep)]"
                  >
                    {v.submit}
                  </button>
                  {submitted ? (
                    <p className="text-sm font-medium text-[var(--color-pass)]">
                      {formatMessage(v.saved, { verdict: form.verdict })}
                    </p>
                  ) : (
                    <p className="text-xs text-[var(--color-ink-soft)]">{v.noServer}</p>
                  )}
                </div>
              </form>
            </>
          ) : (
            <div className="flex h-full min-h-64 items-center justify-center text-sm text-[var(--color-ink-soft)]">
              {v.pickTarget}
            </div>
          )}
        </article>
      </section>
    </div>
  )
}

function Field({ label, value, onChange, type = "text" }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-xl border border-[var(--color-line)] bg-white px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-sea)] focus:ring-2 focus:ring-[var(--color-sea)]/15"
      />
    </label>
  )
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-semibold tracking-wide text-[var(--color-ink-soft)]">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-xl border border-[var(--color-line)] bg-white px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-sea)] focus:ring-2 focus:ring-[var(--color-sea)]/15"
      >
        <option value="">{options.select}</option>
        <option value="true">{options.yes}</option>
        <option value="false">{options.no}</option>
        <option value="null">{options.unknown}</option>
      </select>
    </label>
  )
}
