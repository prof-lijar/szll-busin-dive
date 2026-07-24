import { createContext, useContext, useEffect, useMemo, useState } from "react"

const messages = {
  ko: {
    brandSubtitle: "Accessibility Gap Dashboard",
    menuOpen: "메뉴 열기",
    menuClose: "메뉴 닫기",
    expand: "펼치기",
    collapse: "접기",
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
    },
    prioritiesPage: {
      title: "우선순위",
      subtitle: "/dashboard/priorities · 다음 구현 예정",
      heading: "우선순위 페이지 준비 중",
      body: "지도 상세 패널의 \"우선순위 보기\"에서 이 경로로 연결됩니다. 셀 ID·격차지수·검증 요청 상태를 넘겨받아 목록화할 예정입니다.",
      back: "사각지대 지도로 돌아가기",
    },
    citizenPage: {
      title: "시민 여정",
      subtitle: "목적지 검색 · 접근성 확인",
      eyebrow: "Citizen Journey",
      heading: "어디로 가시나요?",
      lead: "휠체어·필요 시설을 고른 뒤 음식점/목적지를 검색하거나 지도에서 선택하세요.",
      searchLabel: "음식점·장소 검색",
      searchPlaceholder: "예: 송정, 국밥, 광안리…",
      wheelchairLabel: "내 휠체어 유형",
      needsLabel: "필요한 편의시설",
      layerRestaurant: "음식점",
      layerRestroom: "화장실",
      layerParking: "주차",
      layerCharging: "충전",
      resultCount: "검색 결과 {count}곳 · 지도 마커 {markers}",
      destinations: "검색·선택 가능 목적지",
      noResults: "조건에 맞는 음식점이 없습니다. 필요 시설을 줄여보세요.",
      selectedPlace: "선택 장소",
      nearby: "주변 지원시설",
      nearbyEmpty: "근처 화장실·주차·충전 예시 데이터가 없습니다.",
      previewTitle: "여정 미리보기",
      previewHint: "MVP · preview_only (실시간 경로 탐색은 다음 단계)",
      originLabel: "출발지 선택",
      destLabel: "목적지",
      demandLabel: "두리발 목적지 수요",
      walkLabel: "예상 하차 후 도보",
      walkUnit: "분",
      demandNote: "운행·수요 패턴 데이터로 장소 판단을 보조합니다. 앱 내 실제 예약 연동은 없습니다.",
      previewBox: "미리보기",
      accessSummary: "접근 가능 여부 요약",
      previewCta: "여정 미리보기",
      altCta: "다른 장소 보기",
      verifyCta: "정보 검증 요청",
      callCta: "두리발 호출 (UI만)",
      verifyQueued: "검증 요청이 대기열에 추가되었습니다. (프론트 목업)",
      callToast: "호출 UI만 동작합니다. 실제 예약 API는 연동되지 않았습니다.",
      pickPlace: "지도 또는 목록에서 목적지를 선택하세요.",
    },
    verifyPage: {
      title: "현장 검증",
      subtitle: "검증 대상 · 입력 UI",
      eyebrow: "Field Verification",
      heading: "현장 검증",
      lead: "검증 대상을 고르고 측정값을 입력하세요. (UI 전용 · 저장 API 없음)",
      listTitle: "검증 대상 목록",
      count: "{n}건",
    },
    demandPage: {
      title: "수요 대시보드",
      subtitle: "두리발 운행 패턴 · mock",
      heading: "정책·수요 대시보드",
      lead: "완료된 두리발 운행 목적지 수요·시간대·휠체어 유형·취소 건수를 장소 판단에 활용합니다.",
      completed: "완료 운행",
      completedHint: "두리발 누적 (모의)",
      cancel: "취소 건수",
      cancelHint: "재배치·이탈 신호",
      hourly: "시간대별 목적지 수요",
      hourlyHint: "완료 운행 패턴 (모의)",
      wheelchair: "휠체어 유형 수요",
      wheelchairHint: "운행 데이터 비중",
      statusDist: "판정 분포",
      statusHint: "필터된 음식점",
      listTitle: "음식점 목록",
    },
  },
  en: {
    brandSubtitle: "Accessibility Gap Dashboard",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    expand: "Expand",
    collapse: "Collapse",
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
    },
    prioritiesPage: {
      title: "Priorities",
      subtitle: "/dashboard/priorities · coming next",
      heading: "Priorities page coming soon",
      body: "Linked from the map detail panel's \"View priorities\". Will list cell IDs, gap scores, and verification request state.",
      back: "Back to blind-spot map",
    },
    citizenPage: {
      title: "Citizen Journey",
      subtitle: "Search destinations · check accessibility",
      eyebrow: "Citizen Journey",
      heading: "Where are you going?",
      lead: "Pick wheelchair type and needed facilities, then search restaurants/places or select on the map.",
      searchLabel: "Search restaurants & places",
      searchPlaceholder: "e.g. Songjeong, soup, Gwangalli…",
      wheelchairLabel: "My wheelchair type",
      needsLabel: "Needed facilities",
      layerRestaurant: "Restaurants",
      layerRestroom: "Restrooms",
      layerParking: "Parking",
      layerCharging: "Charging",
      resultCount: "{count} results · {markers} map markers",
      destinations: "Selectable destinations",
      noResults: "No matching restaurants. Try fewer facility needs.",
      selectedPlace: "Selected place",
      nearby: "Nearby support",
      nearbyEmpty: "No nearby restroom/parking/charging sample data.",
      previewTitle: "Trip preview",
      previewHint: "MVP · preview_only (live routing later)",
      originLabel: "Choose origin",
      destLabel: "Destination",
      demandLabel: "Duribal destination demand",
      walkLabel: "Est. walk after drop-off",
      walkUnit: "min",
      demandNote: "Trip/demand patterns support place decisions. No in-app booking yet.",
      previewBox: "Preview",
      accessSummary: "Accessibility summary",
      previewCta: "Preview trip",
      altCta: "See another place",
      verifyCta: "Request verification",
      callCta: "Call Duribal (UI only)",
      verifyQueued: "Verification request queued. (front-end mock)",
      callToast: "Call UI only — booking API is not connected.",
      pickPlace: "Select a destination on the map or list.",
    },
    verifyPage: {
      title: "Field Verification",
      subtitle: "Targets · input UI",
      eyebrow: "Field Verification",
      heading: "Field Verification",
      lead: "Pick a target and enter measurements. (UI only · no save API)",
      listTitle: "Verification targets",
      count: "{n} items",
    },
    demandPage: {
      title: "Demand Dashboard",
      subtitle: "Duribal trip patterns · mock",
      heading: "Policy & demand dashboard",
      lead: "Use completed Duribal destination demand, time slots, wheelchair types, and cancellations for place decisions.",
      completed: "Completed trips",
      completedHint: "Duribal cumulative (mock)",
      cancel: "Cancellations",
      cancelHint: "Reassign / drop-off signal",
      hourly: "Hourly destination demand",
      hourlyHint: "Completed trip patterns (mock)",
      wheelchair: "Wheelchair type demand",
      wheelchairHint: "Share of trip data",
      statusDist: "Status mix",
      statusHint: "Filtered restaurants",
      listTitle: "Restaurant list",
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
