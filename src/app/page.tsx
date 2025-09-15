'use client';

import { useEffect } from 'react';
import Header from '@/components/navigation/Header';
import Hero from '@/components/sections/Hero';
import Impact from '@/components/sections/Impact';
import Apps from '@/components/sections/Apps';
import About from '@/components/sections/About';
import CreatorCTA from '@/components/sections/CreatorCTA';
import Testimonials from '@/components/sections/Testimonials';
import Contact from '@/components/sections/Contact';
import Footer from '@/components/sections/Footer';

export default function Home() {
  useEffect(() => {
    // Force scroll to top on page load
    const scrollToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    };
    
    // Scroll to top immediately
    scrollToTop();
    
    // Also scroll to top after a brief delay to ensure everything is loaded
    const timeout = setTimeout(scrollToTop, 100);
    
    return () => clearTimeout(timeout);
  }, []);
  return (
    <>
      {/* Skip to Content Link */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 px-4 py-2 bg-primary-600 text-white rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 transition-all duration-200"
      >
        Skip to main content
      </a>
      
      <Header />
      <main id="main-content" className="min-h-screen">
        {/* Hero Section */}
        <section id="hero" aria-labelledby="hero-heading">
          <Hero />
        </section>
        
        {/* Impact & Metrics */}
        <section id="impact" aria-labelledby="impact-heading">
          <Impact />
        </section>
        
        {/* Our Applications */}
        <section id="apps" aria-labelledby="apps-heading">
          <Apps />
        </section>
        
        {/* About Us */}
        <section id="about" aria-labelledby="about-heading">
          <About />
        </section>
        
        {/* Custom Development Services */}
        <section id="creator-cta" aria-labelledby="creator-heading">
          <CreatorCTA />
        </section>
        
        {/* Testimonials */}
        <section id="testimonials" aria-labelledby="testimonials-heading">
          <Testimonials />
        </section>
        
        {/* Contact */}
        <section id="contact" aria-labelledby="contact-heading">
          <Contact />
        </section>
        
        <Footer />
      </main>
    </>
  );
}
