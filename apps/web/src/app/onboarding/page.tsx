'use client'
import { useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'next/navigation'
import { apiFetch } from '@/lib/api'

const SKILLS = ['React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'Rust', 'Go',
  'PostgreSQL', 'MongoDB', 'GraphQL', 'Docker', 'AWS', 'Figma', 'Flutter']

export default function OnboardingPage() {
  const { user, accessToken } = useAuthStore()
  const router = useRouter()
  const [bio, setBio] = useState('')
  const [location, setLocation] = useState('')
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const isOwner = user?.role === 'IDEA_OWNER'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      await apiFetch('/api/users/me', {
        method: 'PATCH',
        token: accessToken ?? undefined,
        body: JSON.stringify({ bio, location, ...((!isOwner) && { skills: selectedSkills }) }),
      })
      router.push(isOwner ? '/dashboard' : '/browse')
    } catch {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-lg">
        <h1 className="font-serif text-3xl mb-2">Set up your profile</h1>
        <p className="text-sm text-muted-foreground mb-8">
          {isOwner ? 'Tell developers about yourself and your domain.' : 'Let idea owners know what you can build.'}
        </p>
        <div className="bg-card border border-border rounded-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-mono-sm text-muted-foreground">BIO</label>
              <textarea
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder={isOwner ? 'Serial entrepreneur building in Fintech...' : 'Full-stack dev with 5 years experience...'}
                rows={3}
                className="w-full bg-input border border-border rounded-md px-3 py-2.5 text-sm outline-none focus:border-primary resize-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-mono-sm text-muted-foreground">LOCATION</label>
              <input
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="Pune, India"
                className="w-full bg-input border border-border rounded-md px-3 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            {!isOwner && (
              <div className="space-y-2">
                <label className="text-xs font-mono-sm text-muted-foreground">SKILLS</label>
                <div className="flex flex-wrap gap-2">
                  {SKILLS.map(s => (
                    <button
                      key={s} type="button"
                      onClick={() => setSelectedSkills(p => p.includes(s) ? p.filter(x => x !== s) : [...p, s])}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                        selectedSkills.includes(s)
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border text-muted-foreground hover:border-foreground/30'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-primary-foreground py-2.5 rounded-md text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              {isLoading ? 'Saving...' : "Let's go →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
