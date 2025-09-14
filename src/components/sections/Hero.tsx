'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight, Play, Download, ChevronDown, Users, TrendingUp, Shield } from 'lucide-react';
import { heroCounters, apps, stats } from '@/data/apps';
import { 
  fadeUp, 
  staggerContainer, 
  buttonPulse, 
  scaleIn,
  counterUp,
  useReducedMotion 
} from '@/lib/motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  velocity: { x: number; y: number };
  opacity: number;
  color: string;
}

const generateParticles = (count: number): Particle[] => {
  if (typeof window === 'undefined') return [];
  
  const colors = ['#0FB1A3', '#FF8C42', '#072A3A'];
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size: Math.random() * 6 + 2,
    color: colors[Math.floor(Math.random() * colors.length)],
    velocity: {
      x: (Math.random() - 0.5) * 0.8,
      y: (Math.random() - 0.5) * 0.8,
    },
    opacity: Math.random() * 0.4 + 0.1,
  }));
};

export default function Hero() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const [mounted, setMounted] = useState(false);
  const [currentKeyword, setCurrentKeyword] = useState(0);
  const [currentAppIndex, setCurrentAppIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const phoneRef = useRef<HTMLDivElement>(null);
  const typewriterRef = useRef<NodeJS.Timeout | null>(null);
  
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const phoneRotateX = useSpring(mouseY, { stiffness: 60, damping: 25 });
  const phoneRotateY = useSpring(mouseX, { stiffness: 60, damping: 25 });

  const keywords = ['Accessibility', 'Community', 'Productivity'];
  const appScreenshots = apps.map(app => app.screenshots);

  // Simple and working typewriter effect
  const startTypewriter = useCallback(() => {
    if (typewriterRef.current) {
      clearTimeout(typewriterRef.current);
    }
    
    const currentWord = keywords[currentKeyword];
    setDisplayText('');
    setIsTyping(true);
    
    // Type each character
    for (let i = 0; i <= currentWord.length; i++) {
      setTimeout(() => {
        if (i === currentWord.length) {
          setIsTyping(false);
          // Wait then move to next word
          typewriterRef.current = setTimeout(() => {
            setCurrentKeyword((prev) => (prev + 1) % keywords.length);
          }, 2000);
        } else {
          setDisplayText(currentWord.slice(0, i + 1));
        }
      }, i * 120);
    }
  }, [currentKeyword, keywords]);

  useEffect(() => {
    setMounted(true);
    setParticles(generateParticles(40));
  }, []);

  // Start typewriter when mounted
  useEffect(() => {
    if (mounted) {
      const timer = setTimeout(() => {
        startTypewriter();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [mounted, startTypewriter]);
  
  // Restart typewriter when keyword changes
  useEffect(() => {
    if (mounted) {
      startTypewriter();
    }
  }, [currentKeyword, mounted, startTypewriter]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentAppIndex((prev) => (prev + 1) % appScreenshots.length);
    }, 3500);

    return () => clearInterval(interval);
  }, [appScreenshots.length]);
  
  // Cleanup typewriter on unmount
  useEffect(() => {
    return () => {
      if (typewriterRef.current) {
        clearTimeout(typewriterRef.current);
      }
    };
  }, []);

  const handleMouseMove = (event: React.MouseEvent) => {
    if (!phoneRef.current) return;
    
    const rect = phoneRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const deltaX = (event.clientX - centerX) / (rect.width * 2);
    const deltaY = (event.clientY - centerY) / (rect.height * 2);
    
    mouseX.set(deltaX * 15);
    mouseY.set(deltaY * -10);
  };

  const resetPhonePosition = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  if (!mounted) {
    return (
      <section className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="animate-pulse text-white text-xl">Loading...</div>
      </section>
    );
  }

  return (
    <>
      <section 
        className="relative min-h-screen overflow-hidden bg-slate-900"
        onMouseMove={handleMouseMove}
        onMouseLeave={resetPhonePosition}
      >
        {/* Multi-layer Background with High Contrast */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900" />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-teal-900/80 to-teal-800/60" />
        
        {/* Animated Background Blobs */}
        <div className="absolute inset-0">
          <motion.div
            className="absolute top-20 left-10 w-96 h-96 bg-gradient-to-br from-teal-500 to-teal-600 opacity-20 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              x: [0, 50, 0],
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute bottom-20 right-10 w-80 h-80 bg-gradient-to-br from-orange-500 to-orange-600 opacity-25 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.3, 1],
              x: [0, -30, 0],
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2,
            }}
          />
        </div>

        {/* Floating Particles */}
        <div className="absolute inset-0">
          {particles.map((particle) => (
            <motion.div
              key={particle.id}
              className="absolute rounded-full"
              style={{
                width: particle.size,
                height: particle.size,
                backgroundColor: particle.color,
                opacity: particle.opacity,
                left: particle.x,
                top: particle.y,
              }}
              animate={{
                x: [0, particle.velocity.x * 300],
                y: [0, particle.velocity.y * 300],
                opacity: [particle.opacity, particle.opacity * 0.3, particle.opacity],
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                ease: 'linear',
                delay: particle.id * 0.2,
              }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="relative z-20 flex items-center justify-between min-h-screen px-6 lg:px-8 max-w-7xl mx-auto">
          {/* Left Content */}
          <div className="flex-1 space-y-8 max-w-3xl">
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              <motion.span 
                variants={fadeUp}
                className="inline-block px-6 py-3 bg-white/20 backdrop-blur-md text-white rounded-full text-sm font-semibold border border-white/30 mb-8 shadow-lg"
              >
                ✨ Building the Future of Accessible Technology
              </motion.span>
              
              <motion.h1 
                id="hero-heading"
                variants={fadeUp}
                className="text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-tight"
              >
                We build apps that unlock{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-orange-400 to-teal-200">
                  possibility
                </span>
              </motion.h1>
              
              {/* Typewriter Effect for the 3 words */}
              <motion.div 
                variants={fadeUp}
                className="text-2xl md:text-3xl text-white mt-4 h-12 flex items-center"
              >
                <span className="mr-2">through</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-200 via-orange-400 to-teal-300 relative font-semibold">
                  {displayText || 'Accessibility'}
                  {(isTyping || !displayText) && (
                    <motion.span
                      className="inline-block w-0.5 h-8 bg-teal-300 ml-1"
                      animate={{ opacity: [1, 0, 1] }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                    />
                  )}
                </span>
              </motion.div>
              
              <motion.p 
                variants={fadeUp}
                className="text-xl text-white/90 leading-relaxed mt-8 max-w-2xl"
              >
                From Swara (AAC) to Society-grade solutions — accessible, private, and built for scale.
              </motion.p>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              variants={fadeUp}
              className="flex flex-col sm:flex-row gap-4"
            >
              <motion.button
                variants={buttonPulse}
                whileHover="hover"
                whileTap="tap"
                className="px-8 py-4 bg-gradient-to-r from-teal-500 to-orange-500 hover:from-teal-400 hover:to-orange-400 text-white rounded-2xl font-semibold flex items-center gap-3 shadow-xl transition-all duration-300 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-teal-300 via-orange-400 to-teal-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <Play className="w-5 h-5 relative z-10" />
                <span className="relative z-10">View Our Apps</span>
                <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform duration-300" />
              </motion.button>
              
              <motion.button
                variants={buttonPulse}
                whileHover="hover"
                whileTap="tap"
                className="px-8 py-4 border-2 border-white/50 hover:border-teal-300 text-white rounded-2xl font-semibold backdrop-blur-md hover:bg-white/20 transition-all duration-300 flex items-center gap-3 group shadow-lg"
              >
                <Download className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
                <span>Download Swara</span>
              </motion.button>
            </motion.div>
          </div>

          {/* Right Content - Phone Mockup */}
          <div className="hidden lg:block flex-1 flex justify-center">
            <motion.div
              ref={phoneRef}
              className="relative"
              style={{
                rotateX: phoneRotateX,
                rotateY: phoneRotateY,
                transformPerspective: 1000,
              }}
              initial={{ opacity: 0, scale: 0.8, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
            >
              <div className="relative bg-neutral-800/50 backdrop-blur-sm rounded-[3rem] p-3 shadow-2xl border border-white/10">
                <div className="bg-black rounded-[2.5rem] overflow-hidden relative">
                  {/* Phone Screen */}
                  <div className="relative h-[640px] w-[320px] bg-gradient-to-br from-slate-800 to-slate-700 overflow-hidden">
                    {/* Mock App Interface */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentAppIndex}
                        className="absolute inset-0 flex flex-col"
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.7, ease: "easeInOut" }}
                      >
                        {/* Status bar */}
                        <div className="bg-black/20 px-4 py-2 flex justify-between items-center text-white text-xs">
                          <span>9:41</span>
                          <div className="flex gap-1">
                            <div className="w-4 h-2 bg-green-400 rounded-sm" />
                            <div className="w-6 h-2 bg-white/80 rounded-sm" />
                          </div>
                        </div>
                        
                        {/* App content */}
                        <div className="flex-1 p-4 bg-white/5">
                          <div className="text-center mb-6">
                            <div className="text-white text-lg font-bold">
                              {apps[currentAppIndex]?.name || 'App Preview'}
                            </div>
                            <div className="text-white/70 text-sm mt-1">
                              {apps[currentAppIndex]?.tagline || 'Loading...'}
                            </div>
                          </div>
                          
                          {/* Mock interface elements */}
                          <div className="space-y-4">
                            <div className="bg-white/10 rounded-2xl p-4 text-white">
                              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-ember-500 rounded-xl" />
                                <div>
                                  <div className="text-sm font-medium">Feature Demo</div>
                                  <div className="text-xs text-white/60">Interactive Preview</div>
                                </div>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3">
                              <div className="bg-white/10 rounded-xl p-3 text-center">
                                <div className="text-ember-400 text-2xl font-bold">
                                  5K+
                                </div>
                                <div className="text-white/60 text-xs">
                                  Users
                                </div>
                              </div>
                              <div className="bg-white/10 rounded-xl p-3 text-center">
                                <div className="text-ember-400 text-2xl font-bold">
                                  98%
                                </div>
                                <div className="text-white/60 text-xs">
                                  Score
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Bottom navigation */}
                        <div className="bg-black/20 px-4 py-2">
                          <div className="flex justify-center">
                            <div className="w-32 h-1 bg-white/40 rounded-full" />
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                    
                    {/* App Indicator */}
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="bg-black/50 backdrop-blur-sm rounded-2xl p-3 border border-white/20">
                        <div className="text-white text-sm font-medium">
                          {apps[currentAppIndex]?.name || 'App Preview'}
                        </div>
                        <div className="text-white/70 text-xs mt-1">
                          {apps[currentAppIndex]?.tagline || 'Loading...'}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Phone notch */}
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl" />
                </div>
                
                {/* Phone glow effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-aurora-500/20 to-ember-500/20 rounded-[3rem] blur-xl -z-10 scale-110" />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white/80 flex flex-col items-center gap-2 z-20"
        >
          <span className="text-sm font-medium">Discover More</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="p-2 rounded-full border border-white/40 backdrop-blur-sm hover:border-aurora-300 transition-colors"
          >
            <ChevronDown className="w-5 h-5" />
          </motion.div>
        </motion.div>
      </section>

      {/* Animated Counters Section */}
      <section className="relative -mt-20 z-30 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl p-8 shadow-2xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
              {stats.map((stat, index) => {
                const icons = [Users, TrendingUp, Shield, Users];
                const IconComponent = icons[index];
                
                return (
                  <motion.div
                    key={stat.label}
                    variants={counterUp}
                    initial="initial"
                    whileInView="animate"
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="group"
                  >
                    <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-fast">
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                      className="text-3xl font-bold text-white mb-2"
                    >
                      {stat.value}{stat.suffix}
                    </motion.div>
                    <div className="text-neutral-300 text-sm font-medium uppercase tracking-wider">
                      {stat.label}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
