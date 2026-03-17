'use client'
import { SidebarNav } from '@/components/layout/SidebarNav'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import Link from 'next/link'

export default function ProjectsPage() {
  const { accessToken } = useAuthStore()
  const { data, isLoading } = useQuery({
    queryKey: ['my-projects'],
    queryFn: () => apiFetch<{ projects: any[] }>('/api/projects', { token: accessToken ?? undefined }),
    enabled: !!accessToken,
  })

  return (
    <div className="flex min-h-screen bg-background">
      <SidebarNav />
      <main className="flex-1 p-8">
        <h1 className="font-serif text-3xl mb-8">My Projects</h1>
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-card border border-border rounded-xl h-24 animate-pulse" />
            ))}
          </div>
        ) : data?.projects?.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-12 text-center">
            <p className="text-muted-foreground mb-4">No projects yet</p>
            <Link href="/browse" className="text-primary text-sm hover:underline">
              Browse ideas to get started →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {data?.projects?.map((p: any) => (
              <Link key={p.id} href={`/projects/${p.id}`}>
                <div className="bg-card border border-border rounded-xl p-5 hover:border-white/20 transition-colors">
                  <p className="font-medium">{p.name}</p>
                  <p className="text-sm text-muted-foreground">{p.status}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
