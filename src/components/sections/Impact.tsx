'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { stats, testimonials } from '@/data/apps';
import { 
  fadeUp, 
  staggerContainer, 
  counterUp, 
  scaleIn,
  useReducedMotion 
} from '@/lib/motion';

interface AnimatedCounterProps {
  end: number;
  duration?: number;
  suffix?: string;
}

const AnimatedCounter: React.FC<AnimatedCounterProps> = ({ 
  end, 
  duration = 2000,
  suffix = '' 
}) => {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!hasAnimated && !reduceMotion) {
      const increment = end / (duration / 16);
      let current = 0;
      
      const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
          setCount(end);
          clearInterval(timer);
        } else {
          setCount(Math.floor(current));
        }
      }, 16);

      setHasAnimated(true);
      return () => clearInterval(timer);
    } else {
      setCount(end);
    }
  }, [end, duration, hasAnimated, reduceMotion]);

  return <span>{count.toLocaleString()}{suffix}</span>;
};

export default function Impact() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-rotate testimonials
  useEffect(() => {
    if (isPaused) return;
    
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => 
        prev === testimonials.length - 1 ? 0 : prev + 1
      );
    }, 5000);

    return () => clearInterval(interval);
  }, [isPaused]);

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => 
      prev === testimonials.length - 1 ? 0 : prev + 1
    );
  };

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => 
      prev === 0 ? testimonials.length - 1 : prev - 1
    );
  };

  return (
    <section className="py-20 bg-gradient-to-br from-primary-50/50 via-neutral-25 to-accent-50/30 relative overflow-hidden">
      {/* Aurora Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-10 w-80 h-80 bg-teal-glow opacity-10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-ember-glow opacity-15 rounded-full blur-3xl animate-pulse" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Impact Stats */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="mb-20"
        >
          <motion.div 
            variants={fadeUp}
            className="text-center mb-12"
          >
            <span className="inline-block px-6 py-3 bg-primary-100/80 backdrop-blur-sm text-primary-800 rounded-full text-sm font-semibold border border-primary-200/50 shadow-lg mb-4">
              Our Impact
            </span>
            <h2 id="impact-heading" className="text-4xl md:text-5xl font-bold text-brand-deep mb-4">
              Measurable Results That{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 via-accent-500 to-primary-500">
                Matter
              </span>
            </h2>
            <p className="text-xl text-brand-deep/70 max-w-3xl mx-auto">
              Numbers that reflect our commitment to accessibility, innovation, and user satisfaction.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                variants={counterUp}
                whileInView="animate"
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group text-center"
              >
                <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/50 group-hover:shadow-2xl transition-all duration-500 group-hover:scale-105">
                  <div className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-primary-600 to-accent-500 mb-2">
                    <AnimatedCounter 
                      end={stat.value} 
                      suffix={stat.suffix} 
                    />
                  </div>
                  <h3 className="text-lg font-semibold text-brand-deep mb-2">
                    {stat.label}
                  </h3>
                  <p className="text-sm text-brand-deep/60">
                    {stat.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Testimonials Carousel */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="text-center"
        >
          <motion.div 
            variants={fadeUp}
            className="mb-12"
          >
            <span className="inline-block px-6 py-3 bg-accent-100/80 backdrop-blur-sm text-accent-800 rounded-full text-sm font-semibold border border-accent-200/50 shadow-lg mb-4">
              Testimonials
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-brand-deep mb-4">
              What Our{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-600 via-primary-500 to-accent-500">
                Users Say
              </span>
            </h2>
          </motion.div>

          <div 
            className="relative max-w-4xl mx-auto"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTestimonial}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="bg-white/90 backdrop-blur-lg rounded-3xl p-8 md:p-12 shadow-2xl border border-white/50 relative"
              >
                {/* Quote Icon */}
                <div className="absolute top-6 left-6 w-12 h-12 bg-gradient-to-br from-primary-500 to-accent-500 rounded-full flex items-center justify-center">
                  <Quote className="w-6 h-6 text-white" />
                </div>

                {/* Rating Stars */}
                <div className="flex justify-center mb-6 mt-4">
                  {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-accent-500 fill-current" />
                  ))}
                </div>

                {/* Testimonial Content */}
                <blockquote className="text-xl md:text-2xl text-brand-deep leading-relaxed mb-8 italic">
                  "{testimonials[currentTestimonial].content}"
                </blockquote>

                {/* Author Info */}
                <div className="flex items-center justify-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-white text-xl font-bold">
                      {testimonials[currentTestimonial].name.charAt(0)}
                    </span>
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-brand-deep text-lg">
                      {testimonials[currentTestimonial].name}
                    </div>
                    <div className="text-brand-deep/70">
                      {testimonials[currentTestimonial].role}
                    </div>
                    <div className="text-primary-600 text-sm font-medium">
                      {testimonials[currentTestimonial].company}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation Controls */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                onClick={prevTestimonial}
                className="w-12 h-12 bg-white/80 backdrop-blur-sm border border-white/50 rounded-full flex items-center justify-center text-brand-deep hover:bg-primary-50 hover:border-primary-200 transition-all duration-300 shadow-lg hover:shadow-xl"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex gap-2">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentTestimonial(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === currentTestimonial
                        ? 'bg-primary-500 w-8'
                        : 'bg-brand-deep/20 hover:bg-brand-deep/40'
                    }`}
                    aria-label={`Go to testimonial ${index + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={nextTestimonial}
                className="w-12 h-12 bg-white/80 backdrop-blur-sm border border-white/50 rounded-full flex items-center justify-center text-brand-deep hover:bg-primary-50 hover:border-primary-200 transition-all duration-300 shadow-lg hover:shadow-xl"
                aria-label="Next testimonial"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
