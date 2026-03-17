'use client'
import Link from 'next/link'
import { Lock, Users } from 'lucide-react'

interface IdeaCardProps {
  idea: {
    id: string
    title: string
    teaser: string
    domain: string
    tags: string[]
    isLocked: boolean
    applicationCount: number
    owner: { id: string; name: string; avatarUrl: string | null }
  }
}

export function IdeaCard({ idea }: IdeaCardProps) {
  if (idea.isLocked) {
    return (
      <div className="relative bg-card border border-border rounded-xl p-6 overflow-hidden card-hover">
        {/* Blurred content */}
        <div className="blur-locked space-y-3">
          <div className="flex items-center gap-2">
            <span className="font-mono-sm bg-secondary px-2 py-0.5 rounded">LOCKED</span>
          </div>
          <h3 className="font-medium text-lg">████████████ ██ ████████</h3>
          <p className="text-sm text-muted-foreground">
            ████████ █████ ████████ ████ ████ ██████ ████████████ ████ ████████ ████████.
          </p>
        </div>

        {/* Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-card/80 backdrop-blur-sm">
          <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-3">
            <Lock className="w-5 h-5 text-amber-400" />
          </div>
          <p className="font-medium text-sm mb-1">Project Details Locked</p>
          <p className="text-xs text-muted-foreground text-center mb-4 px-4">
            This idea owner has requested an NDA before revealing the roadmap.
          </p>
          <Link
            href={`/ideas/${idea.id}/apply`}
            className="bg-primary text-primary-foreground text-xs font-medium px-4 py-2 rounded-md hover:opacity-90 transition-opacity"
          >
            SIGN NDA TO UNLOCK
          </Link>
        </div>
      </div>
    )
  }

  return (
    <Link href={`/ideas/${idea.id}/apply`}>
      <div className="bg-card border border-border rounded-xl p-6 cursor-pointer card-hover h-full">
        <div className="flex items-start justify-between mb-3">
          <span className="font-mono-sm bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded text-xs">
            {idea.domain.toUpperCase()}
          </span>
          <span className="font-mono-sm text-amber-400 border border-amber-400/20 bg-amber-400/10 px-2 py-0.5 rounded text-xs flex items-center gap-1">
            <Lock className="w-2.5 h-2.5" />
            NDA REQUIRED
          </span>
        </div>

        <h3 className="font-medium text-base mb-2 leading-snug">{idea.title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed mb-4 line-clamp-3">
          {idea.teaser}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {idea.tags.slice(0, 4).map(tag => (
            <span key={tag} className="font-mono text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded">
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Users className="w-3.5 h-3.5" />
            <span>{idea.applicationCount} developers applied</span>
          </div>
          <span className="text-primary text-xs font-medium hover:underline">
            EXPRESS INTEREST →
          </span>
        </div>
      </div>
    </Link>
  )
}
