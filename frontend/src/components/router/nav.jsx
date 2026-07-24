import { useRouter } from "./Router"

export function NavLink({ to, className, onClick, children }) {
  const { path, navigate } = useRouter()
  const isActive = path === to || path.startsWith(`${to}/`)
  const resolved = typeof className === "function" ? className({ isActive }) : className

  return (
    <a
      href={to}
      className={resolved}
      onClick={(e) => {
        e.preventDefault()
        navigate(to)
        onClick?.()
      }}
    >
      {typeof children === "function" ? children({ isActive }) : children}
    </a>
  )
}

export function LinkButton({ to, className, children }) {
  const { navigate } = useRouter()
  return (
    <button type="button" className={className} onClick={() => navigate(to)}>
      {children}
    </button>
  )
}
