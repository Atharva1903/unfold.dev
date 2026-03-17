import Link from 'next/link'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-border">
        <span className="font-mono text-sm font-medium tracking-widest text-foreground">
          UNFOLD.DEV
        </span>
        <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <Link href="#how-it-works" className="hover:text-foreground transition-colors">
            How it works
          </Link>
          <Link href="#for-developers" className="hover:text-foreground transition-colors">
            For Developers
          </Link>
          <Link href="#pricing" className="hover:text-foreground transition-colors">
            Pricing
          </Link>
        </div>
        <Link
          href="/register"
          className="bg-primary text-primary-foreground text-sm px-5 py-2 rounded-md hover:opacity-90 transition-opacity font-medium"
        >
          Get Started
        </Link>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24">
        <h1 className="font-serif text-5xl md:text-7xl leading-tight mb-6 max-w-4xl">
          Your idea.{' '}
          <span className="text-muted-foreground">The right team.</span>{' '}
          <span className="italic text-primary">Built right.</span>
        </h1>
        <p className="font-mono-sm text-muted-foreground mb-12 tracking-widest">
          POST YOUR IDEA. SIGN AN NDA. BUILD TOGETHER.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/register?role=owner"
            className="flex items-center gap-2 border border-foreground/30 text-foreground px-8 py-3 rounded-md hover:border-foreground/60 transition-colors font-medium"
          >
            I have an idea →
          </Link>
          <Link
            href="/login?github=true"
            className="flex items-center gap-2 bg-secondary text-secondary-foreground px-8 py-3 rounded-md hover:bg-secondary/80 transition-colors font-medium"
          >
            I&apos;m a developer
          </Link>
        </div>
      </section>

      {/* Stats bar */}
      <div className="border-t border-border py-6 px-8">
        <div className="flex items-center justify-center gap-12 text-center">
          {[
            { val: '1,240', label: 'IDEAS POSTED' },
            { val: '850', label: 'DEVELOPERS' },
            { val: '420', label: 'PROJECTS LAUNCHED' },
          ].map((s) => (
            <div key={s.label}>
              <span className="font-mono font-medium text-primary text-lg">{s.val}</span>
              <span className="font-mono-sm text-muted-foreground ml-2">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <section id="how-it-works" className="border-t border-border px-8 py-20">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          {[
            {
              icon: '🔒',
              label: 'SECURITY',
              title: 'NDA-protected ideas',
              desc: 'Your intellectual property is secured from day one with automated legal frameworks and encrypted document storage.',
            },
            {
              icon: '👥',
              label: 'NETWORK',
              title: 'Curated developer matching',
              desc: 'Every developer is manually vetted for technical excellence, past performance, and high-level communication skills.',
            },
            {
              icon: '📋',
              label: 'WORKFLOW',
              title: 'Built-in project management',
              desc: 'Track milestones, assign tasks, and ship production-ready code within our unified secure dashboard.',
            },
          ].map((f) => (
            <div key={f.label} className="space-y-3">
              <span className="font-mono-sm text-muted-foreground">{f.label}</span>
              <h3 className="text-lg font-medium text-foreground">{f.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border px-8 py-20 text-center">
        <div className="max-w-2xl mx-auto bg-card border border-border rounded-xl p-12">
          <h2 className="font-serif text-3xl mb-3">Ready to build your next big thing?</h2>
          <p className="font-mono-sm text-muted-foreground mb-8">
            JOIN THE EXCLUSIVE NETWORK OF BUILDERS.
          </p>
          <Link
            href="/register"
            className="inline-block bg-primary text-primary-foreground px-8 py-3 rounded-md hover:opacity-90 transition-opacity font-medium"
          >
            Get Started Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border px-8 py-8 flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center gap-2 mb-4 md:mb-0">
          <span className="font-mono text-xs font-medium text-foreground">UNFOLD.DEV</span>
          <span>© 2026 Unfold Labs Inc.</span>
        </div>
        <div className="flex gap-6">
          {['Privacy', 'Terms', 'Twitter', 'Contact'].map((l) => (
            <Link key={l} href="#" className="hover:text-foreground transition-colors">
              {l}
            </Link>
          ))}
        </div>
      </footer>
    </main>
  )
}
