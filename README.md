# Dhrudhi Labs - Next.js Landing Page

A modern, animated, and fully responsive landing page for Dhrudhi Labs built with Next.js, Tailwind CSS, and Framer Motion.

## ✨ Features

- **Hero Section**: Fullscreen gradient background with animated particles, typewriter animation, and rotating app mockups
- **Values Section**: 3D tilt cards showcasing core values (Accessibility, Scalability, Security)
- **Impact Section**: Animated counters with testimonial carousel
- **Responsive Design**: Optimized for all device sizes
- **Accessibility First**: WCAG compliant with reduced motion support
- **Performance Optimized**: Using Next.js 15, optimized images, and lazy loading

## 🚀 Tech Stack

- **Framework**: Next.js 15 with TypeScript
- **Styling**: Tailwind CSS with custom animations
- **Animations**: Framer Motion for smooth interactions
- **Icons**: Lucide React
- **Fonts**: Inter (Google Fonts)

## 📦 Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js 13+ app directory
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Homepage
├── components/
│   ├── sections/          # Page sections
│   │   ├── Hero.tsx       # Hero section with animations
│   │   ├── Values.tsx     # 3D tilt value cards
│   │   └── Impact.tsx     # Stats and testimonials
│   └── ui/                # Reusable UI components
├── data/
│   └── apps.ts            # App data and testimonials
├── lib/
│   └── utils.ts           # Utility functions and animations
public/
└── images/                # Static images and assets
```

## 🎨 Customization

### Colors
Update the color scheme in `tailwind.config.ts`:

```typescript
colors: {
  primary: {
    500: '#3b82f6',  // Your primary blue
    // ... other shades
  }
}
```

### Content
- **Apps Data**: Edit `src/data/apps.ts` to update app information
- **Testimonials**: Modify testimonials array in the same file
- **Stats**: Update the stats array with your metrics

## 🌟 Components Overview

### Hero Section
- Animated gradient background with particles
- Typewriter effect cycling through keywords
- Floating phone mockup with rotating screenshots
- Call-to-action buttons with hover effects

### Values Section
- 3D tilt cards on hover
- Gradient icon backgrounds
- Animated feature lists
- Staggered entrance animations

### Impact Section
- Animated counter components
- Testimonial carousel with fade transitions
- Background blur effects
- Responsive stat grid

## 📱 Responsive Design

The website is fully responsive with breakpoints:
- **Mobile**: 320px - 768px
- **Tablet**: 768px - 1024px
- **Desktop**: 1024px+
- **Large**: 1280px+

## ♿ Accessibility

- **WCAG 2.1 AA compliant**
- **Keyboard navigation**
- **Screen reader support**
- **Reduced motion support**
- **High contrast support**
- **Focus indicators**

## 🚀 Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Connect to Vercel
3. Deploy automatically

### Manual Build
```bash
npm run build
npm run start
```

## 🔧 Development Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

## 📞 Support

For questions or support:
- **Email**: support@dhrudhi.in
- **Website**: [dhrudhi.in](https://dhrudhi.in)

---

Built with ❤️ by the Dhrudhi Labs team
