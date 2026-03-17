'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'next/navigation'

const schema = z.object({
  name: z.string().min(2, 'Name too short'),
  email: z.string().email('Invalid email'),
  password: z
    .string()
    .min(8, 'Min 8 characters')
    .regex(/[A-Z]/, 'Needs uppercase')
    .regex(/[0-9]/, 'Needs number')
    .regex(/[^A-Za-z0-9]/, 'Needs special character'),
  role: z.enum(['IDEA_OWNER', 'DEVELOPER']),
})
type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const router = useRouter()
  const { register: registerUser, isLoading, error } = useAuthStore()
  const [role, setRole] = useState<'IDEA_OWNER' | 'DEVELOPER'>('DEVELOPER')

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'DEVELOPER' },
  })

  const onSubmit = async (data: FormData) => {
    await registerUser(data.name, data.email, data.password, data.role)
    router.push('/onboarding')
  }

  const selectRole = (r: 'IDEA_OWNER' | 'DEVELOPER') => {
    setRole(r)
    setValue('role', r)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="font-mono text-xs tracking-widest text-muted-foreground hover:text-foreground">
            ← UNFOLD.DEV
          </Link>
          <h1 className="font-serif text-3xl mt-4 mb-2">Create your account</h1>
          <p className="text-sm text-muted-foreground">Join the network of builders</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-8 space-y-6">
          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3">
            {([
              { val: 'DEVELOPER', label: "I'm a developer", sub: 'Find ideas to build' },
              { val: 'IDEA_OWNER', label: 'I have an idea', sub: 'Find developers to build it' },
            ] as const).map((r) => (
              <button
                key={r.val}
                type="button"
                onClick={() => selectRole(r.val)}
                className={`p-4 rounded-lg border text-left transition-all ${
                  role === r.val
                    ? 'border-primary bg-primary/10'
                    : 'border-border hover:border-border/60'
                }`}
              >
                <p className="text-sm font-medium">{r.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{r.sub}</p>
              </button>
            ))}
          </div>

          {/* GitHub for developers */}
          {role === 'DEVELOPER' && (
            <a
              href={`${process.env.NEXT_PUBLIC_API_URL}/api/auth/github`}
              className="flex items-center justify-center gap-3 w-full border border-border rounded-md py-3 text-sm font-medium hover:bg-secondary transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
              Continue with GitHub
            </a>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {[
              { name: 'name' as const, label: 'FULL NAME', type: 'text', placeholder: 'Your name' },
              { name: 'email' as const, label: 'EMAIL', type: 'email', placeholder: 'you@example.com' },
              { name: 'password' as const, label: 'PASSWORD', type: 'password', placeholder: '••••••••' },
            ].map((f) => (
              <div key={f.name} className="space-y-1.5">
                <label className="text-xs font-mono-sm text-muted-foreground">{f.label}</label>
                <input
                  {...register(f.name)}
                  type={f.type}
                  placeholder={f.placeholder}
                  className="w-full bg-input border border-border rounded-md px-3 py-2.5 text-sm outline-none focus:border-primary transition-colors"
                />
                {errors[f.name] && (
                  <p className="text-xs text-red-400">{errors[f.name]?.message}</p>
                )}
              </div>
            ))}
            {error && <p className="text-xs text-red-400">{error}</p>}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-primary-foreground py-2.5 rounded-md text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isLoading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
        </div>
        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
