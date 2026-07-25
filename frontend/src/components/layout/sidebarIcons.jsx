/** Icons8 iOS outline icons (white) — local copies in /public/icons/sidebar */
export const SIDEBAR_ICONS = {
  citizen: "/icons/sidebar/map.png",
  verify: "/icons/sidebar/facility.png",
  map: "/icons/sidebar/access.png",
  priorities: "/icons/sidebar/priorities.png",
  collapse: "/icons/sidebar/collapse.png",
  expand: "/icons/sidebar/expand.png",
  close: "/icons/sidebar/close.png",
}

export function SidebarIcon({ src, alt = "", className = "" }) {
  return (
    <img
      src={src}
      alt={alt}
      width={18}
      height={18}
      className={`shrink-0 opacity-90 ${className}`}
      draggable={false}
    />
  )
}
