import { createContext, useContext, useEffect, useMemo, useState } from "react"

const messages = {
  ko: {
    brandSubtitle: "Accessibility Gap Dashboard",
    adminConsole: "관리자 콘솔 · mock 모드",
    menuOpen: "메뉴 열기",
    menuClose: "메뉴 닫기",
    expand: "펼치기",
    collapse: "접기",
    admin: "Admin",
    nav: {
      map: "접근성 사각지대 지도",
      mapShort: "지도",
      mapHint: "250m 격자",
      priorities: "우선순위",
      prioritiesShort: "우선",
      prioritiesHint: "다음 구현",
      citizen: "시민 여정",
      citizenShort: "시민",
      citizenHint: "검색 · 미리보기",
      verify: "현장 검증",
      verifyShort: "검증",
      verifyHint: "검증 입력",
      demand: "수요 대시보드",
      demandShort: "수요",
      demandHint: "운행 패턴",
      analysis: "분석",
      ops: "운영",
      soon: "soon",
    },
    mapPage: {
      title: "접근성 사각지대 지도",
      subtitle: "{region} · {grid}m 격자 · 데이터 {version}",
      regionSongjeong: "송정동",
      verifyQueued: "{id} 현장 검증 요청이 대기열에 추가되었습니다. (mock → 이후 API)",
      legendTitle: "범례 안내",
      legendBody:
        "격자 색상은 접근성 격차 수준입니다. 데이터는 현재 mock이며, 연결 지점은 src/api/mapGridApi.js 입니다. 엑셀은 보통 백엔드에서 적재한 뒤 API로 받습니다.",
      loadingHint: "개발용 상태 미리보기",
    },
  },
  en: {
    brandSubtitle: "Accessibility Gap Dashboard",
    adminConsole: "Admin console · mock mode",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    expand: "Expand",
    collapse: "Collapse",
    admin: "Admin",
    nav: {
      map: "Accessibility Blind-Spot Map",
      mapShort: "Map",
      mapHint: "250m grid",
      priorities: "Priorities",
      prioritiesShort: "Rank",
      prioritiesHint: "Next up",
      citizen: "Citizen Journey",
      citizenShort: "Trip",
      citizenHint: "Search · preview",
      verify: "Field Verification",
      verifyShort: "Verify",
      verifyHint: "Input form",
      demand: "Demand Dashboard",
      demandShort: "Demand",
      demandHint: "Trip patterns",
      analysis: "Analysis",
      ops: "Operations",
      soon: "soon",
    },
    mapPage: {
      title: "Accessibility Blind-Spot Map",
      subtitle: "{region} · {grid}m grid · data {version}",
      regionSongjeong: "Songjeong-dong",
      verifyQueued: "Verification request for {id} queued. (mock → API later)",
      legendTitle: "Legend",
      legendBody:
        "Cell colors show accessibility gap level. Data is mock for now; wire-up point is src/api/mapGridApi.js. Excel is usually loaded by the backend and served via API.",
      loadingHint: "Dev state preview",
    },
  },
}

const LocaleContext = createContext(null)
const LOCALE_KEY = "szll-locale"

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState(() => {
    try {
      return window.localStorage.getItem(LOCALE_KEY) === "en" ? "en" : "ko"
    } catch {
      return "ko"
    }
  })

  useEffect(() => {
    document.documentElement.lang = locale === "en" ? "en" : "ko"
    try {
      window.localStorage.setItem(LOCALE_KEY, locale)
    } catch {
      /* ignore */
    }
  }, [locale])

  const value = useMemo(
    () => ({
      locale,
      t: messages[locale],
      setLocale: setLocaleState,
      toggleLocale: () => setLocaleState((prev) => (prev === "ko" ? "en" : "ko")),
    }),
    [locale],
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale() {
  const ctx = useContext(LocaleContext)
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider")
  return ctx
}

export function formatMessage(template, vars = {}) {
  return Object.entries(vars).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, String(value)),
    template,
  )
}
