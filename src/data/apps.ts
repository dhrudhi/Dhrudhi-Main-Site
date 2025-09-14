export interface App {
  id: string;
  name: string;
  tagline: string;
  description: string;
  status: 'live' | 'beta' | 'coming-soon';
  category: 'AAC' | 'Finance' | 'Productivity';
  logo: string;
  image?: string;
  screenshots: string[];
  features: string[];
  outcomes?: { value: string; metric: string }[];
  downloadLink?: string;
  demoLink?: string;
}

export const apps: App[] = [
  {
    id: 'swara-aac',
    name: 'Swara',
    tagline: 'Voice for the voiceless',
    description: 'Revolutionary Augmentative and Alternative Communication app helping non-verbal individuals communicate through pictograms and voice synthesis.',
    status: 'live',
    category: 'AAC',
    logo: '/images/swara-logo.png',
    image: '/images/swara-preview.webp',
    screenshots: [
      '/images/swara-home.png',
      '/images/swara-grid.png',
      '/images/swara-favorites.png',
    ],
    features: [
      'Offline communication boards',
      'Voice synthesis',
      'Customizable categories',
      'Accessibility compliant',
      'Multi-language support'
    ],
    outcomes: [
      { value: '5K+', metric: 'Users' },
      { value: '98%', metric: 'Score' }
    ],
    downloadLink: '#',
    demoLink: '#'
  },
  {
    id: 'society-expense',
    name: 'Society Pro',
    tagline: 'Community management simplified',
    description: 'Comprehensive expense management solution for residential societies with financial transparency and automated reporting.',
    status: 'beta',
    category: 'Finance',
    logo: '/images/society-logo.png',
    image: '/images/society-preview.webp',
    screenshots: [
      '/images/society-dashboard.png',
      '/images/society-expenses.png',
      '/images/society-reports.png',
    ],
    features: [
      'Expense tracking',
      'Automated reports',
      'Member management',
      'Payment integration',
      'Maintenance scheduling'
    ],
    outcomes: [
      { value: '200+', metric: 'Societies' },
      { value: '95%', metric: 'Satisfaction' }
    ],
    demoLink: '#'
  },
  {
    id: 'personal-tracker',
    name: 'Personal+',
    tagline: 'Your digital wellness companion',
    description: 'Advanced personal productivity and health tracking application with AI-powered insights for better lifestyle management.',
    status: 'coming-soon',
    category: 'Productivity',
    logo: '/images/personal-logo.png',
    image: '/images/personal-preview.webp',
    screenshots: [
      '/images/personal-dashboard.png',
      '/images/personal-health.png',
      '/images/personal-goals.png',
    ],
    features: [
      'Health monitoring',
      'Goal tracking',
      'AI insights',
      'Habit formation',
      'Progress analytics'
    ],
    outcomes: [
      { value: '90%', metric: 'Goal Success' },
      { value: '4.8★', metric: 'Beta Rating' }
    ]
  }
];

export const testimonials = [
  {
    id: '1',
    name: 'Sarah Johnson',
    role: 'Special Education Teacher',
    company: 'Lincoln Elementary',
    content: 'Swara has transformed how my students communicate. The intuitive design and offline capabilities make it perfect for classroom use.',
    avatar: '/images/testimonial-1.jpg',
    rating: 5
  },
  {
    id: '2',
    name: 'Raj Patel',
    role: 'Society Secretary',
    company: 'Green Valley Apartments',
    content: 'Society Pro has made our community management so much easier. Financial transparency has never been this simple.',
    avatar: '/images/testimonial-2.jpg',
    rating: 5
  },
  {
    id: '3',
    name: 'Dr. Emily Chen',
    role: 'Wellness Coach',
    company: 'Mindful Health Center',
    content: 'The Personal+ beta has exceeded our expectations. Our clients love the AI-powered insights and goal tracking features.',
    avatar: '/images/testimonial-3.jpg',
    rating: 5
  }
];

export const stats = [
  {
    label: 'Active Users',
    value: 50000,
    suffix: '+',
    description: 'People using our apps daily'
  },
  {
    label: 'Apps Built',
    value: 15,
    suffix: '+',
    description: 'Custom and first-party applications'
  },
  {
    label: 'Uptime',
    value: 99.9,
    suffix: '%',
    description: 'Reliable service availability'
  },
  {
    label: 'Countries',
    value: 25,
    suffix: '+',
    description: 'Global reach and accessibility'
  }
];

// Hero Section Counters
export const heroCounters = [
  {
    label: 'Active Users',
    value: '10K+',
    description: 'People empowered daily'
  },
  {
    label: 'Accessibility Score', 
    value: '98%',
    description: 'WCAG compliance rate'
  },
  {
    label: 'Uptime Guarantee',
    value: '99.9%',
    description: 'Enterprise reliability'
  }
];
