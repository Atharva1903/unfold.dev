import { PrismaClient, UserRole, IdeaStatus } from './generated/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding Unfold.dev development database...')

  // Seed idea owner
  const ownerPassword = await bcrypt.hash('Password123!', 12)
  const owner = await prisma.user.upsert({
    where: { email: 'owner@unfold.dev' },
    update: {},
    create: {
      name: 'Julian Thorne',
      email: 'owner@unfold.dev',
      passwordHash: ownerPassword,
      role: UserRole.IDEA_OWNER,
      bio: 'Serial entrepreneur with 2 exits. Building in Fintech and AI.',
      domain: 'Fintech',
      location: 'Mumbai, India',
      emailVerified: true,
    },
  })

  // Seed developer
  const devPassword = await bcrypt.hash('Password123!', 12)
  const developer = await prisma.user.upsert({
    where: { email: 'dev@unfold.dev' },
    update: {},
    create: {
      name: 'Alex Rivera',
      email: 'dev@unfold.dev',
      passwordHash: devPassword,
      role: UserRole.DEVELOPER,
      bio: 'Full-stack developer with 5 years of experience in React and Node.js.',
      skills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Rust'],
      githubUrl: 'https://github.com/alexrivera',
      portfolioUrl: 'https://alexrivera.dev',
      location: 'Pune, India',
      emailVerified: true,
      isAvailable: true,
    },
  })

  // Seed sample ideas
  await prisma.idea.upsert({
    where: { id: 'seed-idea-001' },
    update: {},
    create: {
      id: 'seed-idea-001',
      ownerId: owner.id,
      title: 'Neo-Banking for Sub-Saharan Creative Economies',
      teaser: 'Building a high-throughput settlement layer for digital asset creators. Requires Rust experience and deep understanding of liquidity pools.',
      fullDescription: 'Full confidential description — only visible after NDA signing. This is a revolutionary approach to decentralizing credit scoring for creative economies...',
      domain: 'Fintech',
      tags: ['Rust', 'DeFi', 'Banking', 'Web3', 'PostgreSQL'],
      status: IdeaStatus.OPEN,
      teamSizeTarget: 4,
    },
  })

  await prisma.idea.upsert({
    where: { id: 'seed-idea-002' },
    update: {},
    create: {
      id: 'seed-idea-002',
      ownerId: owner.id,
      title: 'Autonomous Agent Orchestration Framework',
      teaser: 'Standardizing how LLM agents interact with local file systems. Looking for contributors with experience in LangChain and Python.',
      fullDescription: 'Full confidential description — only visible after NDA signing. An open-source framework for managing complex multi-agent workflows...',
      domain: 'AI/ML',
      tags: ['Python', 'LangChain', 'LLM', 'Open Source', 'FastAPI'],
      status: IdeaStatus.OPEN,
      teamSizeTarget: 3,
    },
  })

  console.log('✅ Seed complete!')
  console.log('')
  console.log('Test accounts:')
  console.log('  Owner  → owner@unfold.dev / Password123!')
  console.log('  Dev    → dev@unfold.dev   / Password123!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
