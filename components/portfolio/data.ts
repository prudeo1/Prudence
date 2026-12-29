export type PortfolioMode = 'dev' | 'motion' | 'business'

export type Project = {
  title: string
  category: string
  year: string
  note: string
}

export const projects: Project[] = [
  { title: 'Good Form', category: 'Brand / Motion', year: '2026', note: 'A sharper identity for a better kind of everyday.' },
  { title: 'Off Script', category: 'Creative Development', year: '2026', note: 'A playful launch moment built to stop the scroll.' },
  { title: 'Sundays Studio', category: 'Motion System', year: '2025', note: 'A flexible motion toolkit for a growing studio.' },
  { title: 'Common Ground', category: 'Digital Experience', year: '2025', note: 'A welcoming digital home for a local community.' },
  { title: 'Better By Nature', category: 'Brand / Campaign', year: '2025', note: 'Bright packaging for a new wave of daily rituals.' },
  { title: 'Form / Function', category: 'Product Design', year: '2025', note: 'A focused product experience with room to grow.' },
  { title: 'Full Bloom', category: 'Art Direction', year: '2024', note: 'A joyful campaign system built around one big idea.' },
  { title: 'Sunday Supply', category: 'E-commerce', year: '2024', note: 'An easier way to shop good things, thoughtfully.' },
  { title: 'Big Little Energy', category: 'Motion / Social', year: '2024', note: 'Small-format motion with a big personality.' },
  { title: 'The Good Edit', category: 'Editorial Design', year: '2024', note: 'A fresh digital edition for curious people.' },
  { title: 'New Ritual', category: 'Identity / Web', year: '2023', note: 'A calmer corner of the internet for daily resets.' },
  { title: 'Nice Things', category: 'Creative Direction', year: '2023', note: 'A tight launch package for a very nice idea.' },
  { title: 'Motion Clip 13', category: 'Motion / Video', year: '2026', note: 'An additional motion clip from the portfolio reel.' },
  { title: 'Motion Clip 14', category: 'Motion / Video', year: '2026', note: 'An additional motion clip from the portfolio reel.' },
]

export const projectVideos = [
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/14-snwDDWzjdHRKc4AtmpPlfbVJXAeLmL.mp4',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/13-ujl030XjAofbcTb8ygYuQq0iTp8FAX.mp4',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/12-9TcOA4dhuSLxvZKLKujsf9PIKp4AeY.mp4',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/11-bxKLFr6EZICOfrSt375LAosWjtXJyq.mp4',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/10-xMNTQZrleItGLMTO6ICvDJa0RGEAFa.mp4',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/3-pQrzfdSrk3kUPvpz1T6IYn8LaNE7v2.mp4',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/4-HYICn9tJGrrG5YkeKJ7D4JXK6uaweB.mp4',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/5-3vcJt4MVHjsZR0pjnJRbofF73jC7uU.mp4',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/6-PehdGGoQ5UnNFAbFrjE0Paj4j6FOmQ.mp4',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/first-rerb5tiD4iogZSeqifvr7ogNixGo45.mp4',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/2-ppo7cMilPQVnfF40PSMb9ccATn0Fpv.mp4',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/7-X3RaTlol671clxNnjw2w4smwJ2Zlmm.mp4',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/8-0Kv4LE2BELtSWQblv8ivSHNN07Ta5t.mp4',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/9-7w9wweVNOXrAS6H9CSmfmPi04WskXw.mp4',
]

export const tiers = ['ALL', 'WEB DESIGN', 'MOTION & 3D', 'WEB3', 'BRAND'] as const
export type Tier = (typeof tiers)[number]

export type Site = {
  name: string
  category: Exclude<Tier, 'ALL'>
  stack: string[]
  tint: string
  year: string
  note: string
  url?: string
  previewImage?: string
}

export const sites: Site[] = [
  {
    name: 'NEO Golf Club',
    category: 'WEB DESIGN',
    stack: ['Golf', 'Web Design'],
    tint: '#8ea3b7',
    year: '2026',
    note: 'A modern creative lifestyle club built around golf.',
    url: 'https://neo-golf.vercel.app/',
    previewImage: '/site-neo-golf.png',
  },
  {
    name: 'CineMind',
    category: 'MOTION & 3D',
    stack: ['AI', 'Film', 'Recommendations'],
    tint: '#ff3b22',
    year: '2025',
    note: 'A smarter way to discover your next favorite film.',
    url: 'https://c-inemind.vercel.app/',
    previewImage: '/site-cinemind.png',
  },
  {
    name: 'Compute AI',
    category: 'WEB3',
    stack: ['AI', 'Distributed Compute', 'Web3'],
    tint: '#8ea3b7',
    year: '2025',
    note: 'Autonomous AI agents for distributed computing.',
    url: 'https://compute-ai-kohl.vercel.app/',
    previewImage: '/site-compute-ai.png',
  },
  {
    name: 'Dialed Coffee',
    category: 'WEB DESIGN',
    stack: ['Coffee', 'E-commerce', 'Brand'],
    tint: '#e9eef6',
    year: '2026',
    note: 'Performance cold brew, packaged for all-day focus.',
    url: 'https://dialedcoffee.com/',
    previewImage: '/site-dialed-coffee.png',
  },
  {
    name: '3D Island',
    category: 'MOTION & 3D',
    stack: ['3D', 'WebGL', 'Character Creator'],
    tint: '#e9eef6',
    year: '2025',
    note: 'A playful character creator set on a low-poly island.',
    url: 'https://3d-island-pearl.vercel.app/',
    previewImage: '/site-3d-island.png',
  },
  {
    name: 'Cashout Pro',
    category: 'WEB3',
    stack: ['Fintech', 'Payments', 'Dashboard'],
    tint: '#8ea3b7',
    year: '2025',
    note: 'A multi-region wallet with transparent transaction tracking.',
    url: 'https://cashoutpro.vercel.app/',
    previewImage: '/site-cashout-pro.png',
  },
  {
    name: 'Cult Cookie',
    category: 'BRAND',
    stack: ['Brand', 'Community', 'Web Design'],
    tint: '#e9eef6',
    year: '2025',
    note: 'A bold, playful identity for a cookie-loving community.',
    url: 'https://cookie-cult.vercel.app/',
    previewImage: '/site-cult-cookie.webp',
  },
  {
    name: 'Igl Links',
    category: 'WEB DESIGN',
    stack: ['Agriculture', 'Brand', 'Web Design'],
    tint: '#e9eef6',
    year: '2025',
    note: 'A digital home for agricultural services and innovation.',
    url: 'https://iglinks.vercel.app/',
    previewImage: '/site-iglinks.webp',
  },
  {
    name: 'Mr. P Portfolio',
    category: 'MOTION & 3D',
    stack: ['Portfolio', 'Design', 'Development'],
    tint: '#8ea3b7',
    year: '2026',
    note: 'A portfolio showcasing digital experiences and creative work.',
    url: 'https://mr-p-portfolio.netlify.app/',
    previewImage: '/site-mr-p-portfolio.png',
  },
]
