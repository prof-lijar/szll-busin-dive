/**
 * DB/mock content localization.
 * Prefers English fields when locale is "en"; falls back to Korean if EN is missing.
 *
 * Supported shapes (any one works):
 *   name / nameEn
 *   name / name_en
 *   name: { ko, en }
 */

export function pickLocalized(record, field, locale = "ko") {
  if (!record) return ""
  const base = record[field]

  if (locale === "en") {
    const enCandidates = [
      record[`${field}En`],
      record[`${field}_en`],
      typeof base === "object" && base !== null ? base.en : null,
    ]
    for (const value of enCandidates) {
      if (value != null && String(value).trim() !== "") return String(value)
    }
  }

  if (typeof base === "object" && base !== null) {
    return String(base.ko ?? base.en ?? "")
  }
  if (base != null && String(base).trim() !== "") return String(base)
  return String(record[`${field}Ko`] ?? record[`${field}_ko`] ?? "")
}

export function localizePlace(place, locale) {
  if (!place) return null
  return {
    ...place,
    name: pickLocalized(place, "name", locale),
    address: pickLocalized(place, "address", locale),
    note: pickLocalized(place, "note", locale),
    hours: pickLocalized(place, "hours", locale) || place.hours,
    category: place.category,
  }
}

export function localizeOrigin(origin, locale) {
  if (!origin) return null
  return {
    ...origin,
    name: pickLocalized(origin, "name", locale),
    address: pickLocalized(origin, "address", locale),
  }
}

export function formatCellDisplayName(t, cell) {
  if (!cell) return ""
  if (cell.ns && cell.ew && cell.zoneNo != null) {
    return t.cell.displayName
      .replaceAll("{ns}", t.cell.ns[cell.ns] ?? cell.ns)
      .replaceAll("{ew}", t.cell.ew[cell.ew] ?? cell.ew)
      .replaceAll("{n}", String(cell.zoneNo))
  }
  return cell.displayName ?? cell.id ?? ""
}

export function formatCellShortName(t, cell) {
  if (!cell) return ""
  if (cell.zoneNo != null) {
    return t.cell.shortName.replaceAll("{n}", String(cell.zoneNo))
  }
  return cell.shortName ?? ""
}

export function localizeEvidenceList(t, codes = []) {
  return codes.map((code) => t.evidence?.[code] ?? code)
}
