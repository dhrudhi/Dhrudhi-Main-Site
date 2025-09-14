# Dhrudhi Labs Design System
## Aurora Teal & Ember Orange Brand Guidelines

### Overview
This document outlines the comprehensive design system for Dhrudhi Labs, featuring the Aurora Teal & Ember Orange color palette with enterprise-grade accessibility and consistency.

---

## 🎨 Color Palette

### Aurora Teal Spectrum
```css
/* Primary Brand Colors */
--aurora-50: #F0FDFC   /* Soft Ice */
--aurora-100: #CCFBF1  /* Gentle Mist */
--aurora-200: #99F6E4  /* Light Cascade */
--aurora-300: #5EEAD4  /* Flowing Stream */
--aurora-400: #2DD4BF  /* Active Current */
--aurora-500: #14B8A6  /* Aurora Core (Primary) */
--aurora-600: #0D9488  /* Deep Current */
--aurora-700: #0F766E  /* Ocean Depth */
--aurora-800: #115E59  /* Midnight Depth */
--aurora-900: #134E4A  /* Deep Abyss */
--aurora-950: #042F2E  /* Absolute Deep */
```

### Ember Orange Spectrum
```css
/* Accent Brand Colors */
--ember-50: #FFF7ED   /* Soft Glow */
--ember-100: #FFEDD5  /* Warm Light */
--ember-200: #FED7AA  /* Gentle Flame */
--ember-300: #FDBA74  /* Dancing Fire */
--ember-400: #FB923C  /* Active Ember */
--ember-500: #F97316  /* Ember Core (Accent) */
--ember-600: #EA580C  /* Burning Coal */
--ember-700: #C2410C  /* Deep Fire */
--ember-800: #9A3412  /* Molten Core */
--ember-900: #7C2D12  /* Ancient Fire */
--ember-950: #431407  /* Charred Deep */
```

### Usage Guidelines

#### Primary Usage (Aurora Teal)
- **aurora-500**: Main brand actions, primary buttons, logos
- **aurora-600**: Hover states for primary elements
- **aurora-300**: Focus rings, active states
- **aurora-50**: Light backgrounds, subtle highlights
- **aurora-950**: Dark text on light backgrounds

#### Accent Usage (Ember Orange)
- **ember-500**: Call-to-action buttons, highlights, important alerts
- **ember-400**: Interactive elements, links, emphasis
- **ember-600**: Hover states for accent elements
- **ember-100**: Warm background highlights

---

## 📐 Typography

### Font Families
```css
font-family: 'Inter', system-ui, sans-serif;        /* Primary text */
font-family: 'JetBrains Mono', Consolas, monospace; /* Code/monospace */
```

### Type Scale
- **text-9xl**: 8rem (128px) - Hero headlines
- **text-8xl**: 6rem (96px) - Major headlines
- **text-7xl**: 4.5rem (72px) - Section titles
- **text-6xl**: 3.75rem (60px) - Page headlines
- **text-5xl**: 3rem (48px) - Component headlines
- **text-4xl**: 2.25rem (36px) - Subheadings
- **text-3xl**: 1.875rem (30px) - Card titles
- **text-2xl**: 1.5rem (24px) - Large text
- **text-xl**: 1.25rem (20px) - Lead text
- **text-lg**: 1.125rem (18px) - Body large
- **text-base**: 1rem (16px) - Body text
- **text-sm**: 0.875rem (14px) - Small text
- **text-xs**: 0.75rem (12px) - Caption text

---

## 🎬 Motion System

### Duration Values
```css
/* Animation Durations */
duration-instant: 0ms
duration-fast: 150ms     /* Micro-interactions */
duration-base: 250ms     /* Standard transitions */
duration-medium: 350ms   /* Component transitions */
duration-slow: 500ms     /* Page transitions */
duration-slower: 750ms   /* Complex animations */
duration-slowest: 1000ms /* Hero animations */
```

### Easing Functions
```css
/* Brand Easings */
timing-aurora: cubic-bezier(0.16, 1, 0.3, 1)         /* Smooth flow */
timing-ember: cubic-bezier(0.68, -0.55, 0.265, 1.55) /* Bouncy energy */
timing-enterprise: cubic-bezier(0.4, 0, 0.2, 1)      /* Professional */
```

### Animation Classes
```html
<!-- Entrance animations -->
<div class="animate-fade-in">Fade in</div>
<div class="animate-slide-up">Slide up</div>
<div class="animate-scale-in">Scale in</div>

<!-- Brand-specific animations -->
<div class="animate-aurora-glow">Aurora glow effect</div>
<div class="animate-ember-pulse">Ember pulse effect</div>

<!-- Continuous animations -->
<div class="animate-float">Floating element</div>
<div class="animate-gradient">Gradient animation</div>
```

---

## 🧩 Components

### Buttons

#### Primary Button
```html
<button class="px-6 py-3 bg-aurora-500 hover:bg-aurora-600 text-white rounded-xl font-semibold transition-all duration-base shadow-lg hover:shadow-xl">
  Primary Action
</button>
```

#### Accent Button  
```html
<button class="px-6 py-3 bg-ember-500 hover:bg-ember-600 text-white rounded-xl font-semibold transition-all duration-base shadow-lg hover:shadow-xl">
  Accent Action
</button>
```

#### Gradient Button
```html
<button class="px-6 py-3 bg-gradient-to-r from-aurora-500 to-ember-500 hover:from-aurora-400 hover:to-ember-400 text-white rounded-xl font-semibold transition-all duration-base shadow-lg hover:shadow-xl">
  Gradient Action
</button>
```

#### Ghost Button
```html
<button class="px-6 py-3 border-2 border-aurora-300 text-aurora-700 hover:bg-aurora-50 rounded-xl font-semibold transition-all duration-base">
  Ghost Action
</button>
```

### Cards

#### Standard Card
```html
<div class="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-base border border-neutral-200 p-6">
  <h3 class="text-xl font-bold text-neutral-900 mb-3">Card Title</h3>
  <p class="text-neutral-600">Card content goes here.</p>
</div>
```

#### Glassmorphic Card
```html
<div class="bg-white/10 backdrop-blur-lg rounded-2xl shadow-xl border border-white/20 p-6">
  <h3 class="text-xl font-bold text-white mb-3">Glass Card</h3>
  <p class="text-white/80">Glassmorphic card content.</p>
</div>
```

#### Interactive Flip Card
```html
<div class="perspective-1000 group">
  <div class="relative w-full h-64 transition-transform duration-500 transform-style-preserve-3d group-hover:rotate-y-180">
    <!-- Front -->
    <div class="absolute inset-0 backface-hidden bg-white rounded-2xl shadow-lg p-6">
      <h3 class="text-xl font-bold">Front Content</h3>
    </div>
    <!-- Back -->
    <div class="absolute inset-0 backface-hidden rotate-y-180 bg-aurora-500 rounded-2xl shadow-lg p-6 text-white">
      <h3 class="text-xl font-bold">Back Content</h3>
    </div>
  </div>
</div>
```

### Form Elements

#### Input Field
```html
<div class="space-y-2">
  <label class="block text-sm font-medium text-neutral-700">Label</label>
  <input 
    type="text" 
    class="w-full px-4 py-3 border border-neutral-300 rounded-xl focus:ring-2 focus:ring-aurora-500 focus:border-aurora-500 transition-all duration-base"
    placeholder="Enter text..."
  />
</div>
```

#### Aurora Focus Input
```html
<input 
  type="text" 
  class="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/30 rounded-xl text-white placeholder-white/60 focus:ring-2 focus:ring-aurora-300 focus:border-aurora-300 transition-all duration-base"
  placeholder="Aurora styled input..."
/>
```

---

## 🎭 Background Patterns

### Gradient Backgrounds
```html
<!-- Aurora gradients -->
<div class="bg-aurora-light">Light aurora background</div>
<div class="bg-aurora-medium">Medium aurora background</div>
<div class="bg-aurora-dark">Dark aurora background</div>
<div class="bg-aurora-hero">Hero section aurora background</div>

<!-- Ember gradients -->
<div class="bg-ember-light">Light ember background</div>
<div class="bg-ember-medium">Medium ember background</div>
<div class="bg-ember-dark">Dark ember background</div>

<!-- Combined gradients -->
<div class="bg-gradient-to-r from-aurora-500 via-ember-500 to-aurora-600">
  Aurora to Ember gradient
</div>
```

### Glow Effects
```html
<!-- Aurora glow -->
<div class="shadow-aurora-glow bg-aurora-500 rounded-2xl p-6">
  Element with Aurora glow
</div>

<!-- Ember glow -->
<div class="shadow-ember-glow bg-ember-500 rounded-2xl p-6">
  Element with Ember glow
</div>
```

---

## ♿ Accessibility Guidelines

### Color Contrast
- **AA Compliance**: Minimum 4.5:1 contrast ratio for normal text
- **AAA Compliance**: Minimum 7:1 contrast ratio for enhanced accessibility
- **Large Text**: Minimum 3:1 contrast ratio for text 18pt+ or 14pt+ bold

### Focus Management
```css
/* Focus ring specification */
:focus-visible {
  outline: 2px solid var(--aurora-500);
  outline-offset: 2px;
  border-radius: 0.125rem;
}
```

### Reduced Motion Support
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

### Keyboard Navigation
- All interactive elements must be keyboard accessible
- Focus indicators must be clearly visible
- Tab order should be logical and intuitive
- Skip links provided for main content areas

---

## 🔧 Utility Classes

### Spacing Utilities
```html
<!-- Aurora-themed spacing -->
<div class="space-aurora-sm">Small aurora spacing</div>
<div class="space-aurora-md">Medium aurora spacing</div>
<div class="space-aurora-lg">Large aurora spacing</div>
```

### Text Colors
```html
<!-- Aurora text colors -->
<p class="text-aurora-500">Primary aurora text</p>
<p class="text-aurora-300">Light aurora text</p>
<p class="text-aurora-700">Dark aurora text</p>

<!-- Ember text colors -->
<p class="text-ember-500">Primary ember text</p>
<p class="text-ember-300">Light ember text</p>
<p class="text-ember-700">Dark ember text</p>

<!-- Gradient text -->
<h1 class="text-transparent bg-clip-text bg-gradient-to-r from-aurora-500 to-ember-500">
  Gradient text
</h1>
```

---

## 📱 Responsive Design

### Breakpoints
```css
/* Tailwind breakpoints used */
xs: '475px'   /* Extra small devices */
sm: '640px'   /* Small devices */
md: '768px'   /* Medium devices */
lg: '1024px'  /* Large devices */
xl: '1280px'  /* Extra large devices */
2xl: '1536px' /* 2X large devices */
```

### Usage Examples
```html
<!-- Responsive text sizing -->
<h1 class="text-4xl md:text-5xl lg:text-6xl font-bold">
  Responsive heading
</h1>

<!-- Responsive spacing -->
<div class="p-4 md:p-6 lg:p-8">
  Responsive padding
</div>

<!-- Responsive grid -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  Responsive grid
</div>
```

---

## 🚀 Performance Guidelines

### Image Optimization
```jsx
import Image from 'next/image';

// Optimized images
<Image
  src="/images/hero-image.webp"
  alt="Description"
  width={800}
  height={600}
  priority={true} // For above-the-fold images
  loading="lazy"  // For below-the-fold images
/>
```

### Lazy Loading
```html
<!-- Lazy load images -->
<img 
  src="placeholder.jpg" 
  data-src="actual-image.jpg" 
  loading="lazy"
  decoding="async"
  alt="Description"
/>
```

---

## 🎯 Brand Voice & Tone

### Voice Characteristics
- **Professional** yet **approachable**
- **Inclusive** and **empowering**
- **Clear** and **accessible**
- **Innovation-focused** but **human-centered**

### Tone Guidelines
- Use active voice whenever possible
- Avoid jargon and technical terms unless necessary
- Emphasize benefits and outcomes over features
- Maintain optimism and possibility-focused language

---

## 📋 Component Checklist

When creating new components, ensure:
- [ ] Uses Aurora/Ember color palette
- [ ] Implements proper focus states
- [ ] Supports reduced motion preferences
- [ ] Meets WCAG AA contrast requirements
- [ ] Includes proper ARIA labels
- [ ] Works with keyboard navigation
- [ ] Responsive across all breakpoints
- [ ] Uses semantic HTML elements
- [ ] Includes loading and error states
- [ ] Follows brand animation patterns

---

## 🔍 Testing Guidelines

### Accessibility Testing
- Use axe-core for automated accessibility testing
- Test with screen readers (NVDA, VoiceOver)
- Verify keyboard navigation functionality
- Check color contrast ratios with tools like Colour Contrast Analyser

### Performance Testing
- Run Lighthouse audits regularly
- Monitor Core Web Vitals
- Test on various devices and network conditions
- Optimize images and assets

---

## 📚 Resources

### Design Tools
- [Figma Community File](link-to-figma) - Complete component library
- [Color Palette Generator](link-to-tool) - Aurora/Ember variations
- [Accessibility Checker](https://webaim.org/resources/contrastchecker/) - Contrast validation

### Development Resources
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Framer Motion Guide](https://www.framer.com/motion/)
- [Next.js Image Optimization](https://nextjs.org/docs/basic-features/image-optimization)
- [WCAG Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

---

*Last Updated: January 2024*
*Version: 2.0.0*