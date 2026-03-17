'use client'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import { IdeaCard } from '@/components/ideas/IdeaCard'
import { SidebarNav } from '@/components/layout/SidebarNav'
import { Search, SlidersHorizontal } from 'lucide-react'

const DOMAINS = ['Fintech', 'AI/ML', 'Health', 'EdTech', 'Web3', 'DevTools', 'SaaS', 'Other']

export default function BrowsePage() {
  const { accessToken } = useAuthStore()
  const [search, setSearch] = useState('')
  const [selectedDomains, setSelectedDomains] = useState<string[]>([])

  const params = new URLSearchParams({
    ...(search && { search }),
    ...(selectedDomains.length === 1 && { domain: selectedDomains[0] }),
  })

  const { data, isLoading } = useQuery({
    queryKey: ['ideas', search, selectedDomains],
    queryFn: () => apiFetch<{ ideas: any[]; pagination: any }>(
      `/api/ideas?${params}`,
      { token: accessToken ?? undefined }
    ),
    enabled: !!accessToken,
  })

  const toggleDomain = (d: string) => {
    setSelectedDomains(prev =>
      prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]
    )
  }

  return (
    <div className="flex min-h-screen bg-background">
      <SidebarNav />

      <main className="flex-1 flex flex-col">
        {/* Search bar */}
        <div className="border-b border-border px-8 py-4">
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search ideas, stacks, or keywords..."
              className="w-full bg-input border border-border rounded-md pl-10 pr-4 py-2.5 text-sm outline-none focus:border-primary transition-colors"
            />
          </div>
        </div>

        <div className="flex flex-1">
          {/* Filters */}
          <aside className="w-52 border-r border-border p-6 space-y-6 hidden md:block">
            <div>
              <p className="font-mono-sm text-muted-foreground mb-3">FILTERS</p>
              <div className="flex flex-wrap gap-2">
                {DOMAINS.map(d => (
                  <button
                    key={d}
                    onClick={() => toggleDomain(d)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                      selectedDomains.includes(d)
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border text-muted-foreground hover:border-foreground/30'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Idea grid */}
          <div className="flex-1 p-8">
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground">
                {data?.pagination.total ?? 0} ideas found
              </p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Sort:</span>
                <span className="text-foreground font-medium">Recent</span>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-card border border-border rounded-xl h-52 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {data?.ideas.map((idea) => (
                  <IdeaCard key={idea.id} idea={idea} />
                ))}
                {data?.ideas.length === 0 && (
                  <div className="col-span-2 text-center py-20 text-muted-foreground">
                    <p className="text-lg mb-2">No ideas found</p>
                    <p className="text-sm">Try adjusting your filters or search terms</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
