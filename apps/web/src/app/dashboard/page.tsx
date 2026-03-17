'use client'
import { SidebarNav } from '@/components/layout/SidebarNav'

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen bg-background">
      <SidebarNav />
      <main className="flex-1 p-8">
        <p className="font-mono-sm text-muted-foreground mb-1">COMMAND CENTER</p>
        <h1 className="font-serif text-3xl mb-8">Owner Dashboard</h1>
        <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">
          <p>Full dashboard — implemented in Sprint 5</p>
        </div>
      </main>
    </div>
  )
}
