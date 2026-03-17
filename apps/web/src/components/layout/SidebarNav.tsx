'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Compass, FolderOpen, MessageSquare, User, Settings, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

const devLinks = [
  { href: '/browse', label: 'Browse', icon: Compass },
  { href: '/projects', label: 'My Projects', icon: FolderOpen },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/settings', label: 'Settings', icon: Settings },
]

const ownerLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: Compass },
  { href: '/projects', label: 'My Projects', icon: FolderOpen },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function SidebarNav() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuthStore()

  const links = user?.role === 'IDEA_OWNER' ? ownerLinks : devLinks

  return (
    <aside className="w-52 border-r border-border flex flex-col min-h-screen">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-border">
        <Link href="/" className="font-mono text-xs font-medium tracking-widest text-foreground">
          UNFOLD.DEV
        </Link>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User at bottom */}
      {user && (
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-2.5 px-2 py-2">
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-medium text-primary flex-shrink-0">
              {user.avatarUrl ? (
                <Image src={user.avatarUrl} alt={user.name} width={28} height={28} className="rounded-full" />
              ) : (
                user.name.charAt(0).toUpperCase()
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground font-mono">
                {user.role === 'DEVELOPER' ? 'dev' : 'owner'}
              </p>
            </div>
            <button
              onClick={async () => { await logout(); router.push('/') }}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </aside>
  )
}
