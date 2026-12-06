'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BrandMark } from '@/components/layout/brand-mark'
import { SignOutButton } from '@/components/layout/sign-out-button'
import { isActivePath, NAV_ITEMS } from '@/components/layout/nav-items'
import { cn } from '@/lib/utils'

type AppSidebarProps = {
  displayName: string
  email: string
}

export function AppSidebar({ displayName, email }: AppSidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-8 border-r border-border bg-card px-4 py-6 lg:flex">
      <div className="px-2">
        <BrandMark />
      </div>

      <nav aria-label="Primary" className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = isActivePath(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <item.icon className="size-5" aria-hidden="true" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-4 border-t border-border pt-4">
        <div className="min-w-0 px-1">
          <p className="truncate text-sm font-medium text-foreground">{displayName}</p>
          <p className="truncate text-sm text-muted-foreground">{email}</p>
        </div>
        <SignOutButton className="w-full" />
      </div>
    </aside>
  )
}
