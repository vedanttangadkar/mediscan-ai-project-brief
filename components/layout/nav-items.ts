import {
  Bell,
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  Pill,
  ScanLine,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  href: string
  label: string
  mobileLabel?: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', mobileLabel: 'Home', icon: LayoutDashboard },
  { href: '/scanner', label: 'Scan', icon: ScanLine },
  { href: '/medicines', label: 'Medicines', icon: Pill },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/reminders', label: 'Reminders', icon: Bell },
  { href: '/history', label: 'History', icon: ClipboardList },
  { href: '/profile', label: 'Profile', icon: UserRound },
]

export const MOBILE_NAV_ITEMS = NAV_ITEMS.filter((item) => item.href !== '/profile')

export function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}
