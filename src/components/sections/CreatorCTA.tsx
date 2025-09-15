'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Rocket, 
  Code, 
  Users, 
  ArrowRight, 
  CheckCircle,
  Sparkles,
  Building
} from 'lucide-react';
import { 
  fadeUp, 
  staggerContainer, 
  buttonPulse,
  glowPulse,
  scaleIn 
} from '@/lib/motion';

export default function CreatorCTA() {
  const features = [
    {
      icon: Code,
      title: 'White-label Solutions',
      description: 'Fully customizable apps with your branding and requirements'
    },
    {
      icon: Rocket,
      title: 'Rapid Development',
      description: 'From concept to deployment in weeks, not months'
    },
    {
      icon: Users,
      title: 'Ongoing Support',
      description: '24/7 technical support and maintenance included'
    },
    {
      icon: Building,
      title: 'Enterprise Ready',
      description: 'Scalable, secure, and compliant with industry standards'
    }
  ];

  const benefits = [
    'Complete source code ownership',
    'WCAG 2.1 AA accessibility compliance',
    'Cloud infrastructure & deployment',
    'API integration & documentation',
    '90-day warranty on all deliverables',
    'Agile development methodology'
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-orange-600/90 via-teal-600/80 to-orange-700/90" />
        <div className="absolute top-10 left-10 w-96 h-96 bg-teal-400/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-orange-400/40 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/10 rounded-full blur-2xl" />
        
        {/* Floating Elements */}
        <motion.div
          animate={{ 
            y: [0, -20, 0],
            rotate: [0, 5, 0]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-20 right-1/4 w-12 h-12 bg-white/20 rounded-2xl backdrop-blur-sm"
        />
        <motion.div
          animate={{ 
            y: [0, 15, 0],
            rotate: [0, -3, 0]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
          className="absolute bottom-32 left-1/4 w-8 h-8 bg-white/25 rounded-xl backdrop-blur-sm"
        />
      </div>

      <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: false, amount: 0.3 }}
          className="text-center mb-16"
        >
          <motion.div 
            variants={fadeUp}
            className="mb-6"
          >
            <span className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-md text-white rounded-full text-sm font-semibold border border-white/30 shadow-lg">
              <Sparkles className="w-4 h-4" />
              Custom Development Services
            </span>
          </motion.div>
          
          <motion.h2 
            variants={fadeUp}
            id="creator-cta-heading"
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6"
          >
            Build with Dhrudhi —{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-white to-yellow-200">
              White-label & Custom Apps
            </span>
          </motion.h2>
          
          <motion.p 
            variants={fadeUp}
            className="text-xl text-white/90 max-w-4xl mx-auto leading-relaxed"
          >
            Partner with us to create cutting-edge applications tailored to your business needs. 
            From MVP to enterprise solutions, we deliver accessible, scalable technology with your brand.
          </motion.p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: false, amount: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={scaleIn}
              transition={{ delay: index * 0.1 }}
              className="group text-center"
            >
              <div className="bg-white/15 backdrop-blur-lg rounded-3xl p-6 hover:bg-white/25 transition-all duration-500 border border-white/20 hover:scale-105 shadow-xl">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-white/80 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Benefits & CTA Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Benefits List */}
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: false, amount: 0.3 }}
            className="space-y-6"
          >
            <motion.h3 
              variants={fadeUp}
              className="text-3xl font-bold text-white mb-8"
            >
              What You Get
            </motion.h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  variants={fadeUp}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3 p-3 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20"
                >
                  <CheckCircle className="w-5 h-5 text-yellow-300 flex-shrink-0" />
                  <span className="text-white/90 text-sm font-medium">{benefit}</span>
                </motion.div>
              ))}
            </div>

            {/* Testimonial Quote */}
            <motion.div 
              variants={fadeUp}
              className="bg-white/10 backdrop-blur-lg rounded-3xl p-6 mt-8 border border-white/20"
            >
              <blockquote className="text-white/90 italic mb-4 text-lg">
                "Dhrudhi Labs transformed our concept into a market-ready application in just 8 weeks. 
                Their accessibility-first approach gave us a competitive advantage."
              </blockquote>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">SM</span>
                </div>
                <div>
                  <div className="text-white font-semibold">Sarah Mitchell</div>
                  <div className="text-white/70 text-sm">CTO, TechStart Inc.</div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* CTA Card */}
          <motion.div
            variants={scaleIn}
            initial="initial"
            whileInView="animate"
            viewport={{ once: false, amount: 0.3 }}
            className="bg-white/15 backdrop-blur-xl rounded-3xl p-8 border border-white/30 shadow-2xl"
          >
            <div className="text-center">
              <h3 className="text-3xl font-bold text-white mb-6">
                Ready to Start Building?
              </h3>
              <p className="text-white/80 mb-8 leading-relaxed">
                Get a free scoping call to discuss your project requirements, timeline, and investment. 
                No commitment required.
              </p>

              {/* Pricing Highlight */}
              <div className="bg-white/10 rounded-2xl p-4 mb-8 border border-white/20">
                <div className="text-white/70 text-sm mb-1">Starting from</div>
                <div className="text-3xl font-bold text-white">$15K</div>
                <div className="text-white/70 text-sm">Complete app development</div>
              </div>

              {/* Pulsing CTA Button */}
              <motion.button
                variants={buttonPulse}
                whileHover="hover"
                whileTap="tap"
                className="px-8 py-4 bg-white text-teal-700 rounded-2xl font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-3 shadow-xl group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-100 to-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <Calendar className="w-5 h-5 relative z-10" />
                <span className="relative z-10">Get a Free Scoping Call</span>
                <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
              </motion.button>

              <motion.div
                variants={glowPulse}
                animate="animate"
                className="mt-4 text-white/60 text-sm"
              >
                ⚡ Usually respond within 2 hours
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Bottom Stats */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: false, amount: 0.3 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
        >
          {[
            { number: '50+', label: 'Custom Apps Built' },
            { number: '98%', label: 'Client Satisfaction' },
            { number: '8 weeks', label: 'Average Delivery' },
            { number: '24/7', label: 'Support Included' }
          ].map((stat, index) => (
            <motion.div
              key={index}
              variants={fadeUp}
              transition={{ delay: index * 0.1 }}
              className="group"
            >
              <div className="text-3xl md:text-4xl font-bold text-white mb-2 group-hover:scale-110 transition-transform duration-300">
                {stat.number}
              </div>
              <div className="text-white/80 text-sm font-medium">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// Missing Calendar import - using a placeholder
const Calendar = ({ className }: { className: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);