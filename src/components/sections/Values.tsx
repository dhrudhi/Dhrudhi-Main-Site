'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Zap, Users, Accessibility, Lock, Smartphone } from 'lucide-react';
import { fadeInUp, staggerContainer } from '@/lib/utils';

const values = [
  {
    icon: Accessibility,
    title: 'Accessible-First Design',
    description: 'WCAG 2.1 AA compliant applications ensuring everyone can use our technology, regardless of their abilities.',
    features: ['Screen Reader Support', 'Voice Navigation', 'High Contrast Mode', 'Keyboard Navigation'],
    gradient: 'from-blue-500 to-purple-600',
    bgGradient: 'from-blue-50 to-purple-50',
  },
  {
    icon: Zap,
    title: 'Scalable Architecture',
    description: 'Built to handle millions of users with cloud-native infrastructure and modern development practices.',
    features: ['Microservices', 'Auto-scaling', 'Global CDN', 'Real-time Updates'],
    gradient: 'from-purple-500 to-pink-600',
    bgGradient: 'from-purple-50 to-pink-50',
  },
  {
    icon: Shield,
    title: 'Enterprise-Grade Security',
    description: 'Bank-level security with end-to-end encryption, compliance certifications, and regular audits.',
    features: ['E2E Encryption', 'SOC 2 Certified', 'GDPR Compliant', '99.9% Uptime SLA'],
    gradient: 'from-green-500 to-blue-600',
    bgGradient: 'from-green-50 to-blue-50',
  },
];

export default function Values() {
  return (
    <section className="py-24 bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: false, amount: 0.3, margin: "-100px" }}
          className="text-center mb-16"
        >
          <motion.div
            variants={fadeInUp}
            className="mb-4"
          >
            <span className="inline-block px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
              Our Core Values
            </span>
          </motion.div>
          
          <motion.h2
            variants={fadeInUp}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 mb-6"
          >
            Built for{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
              Everyone
            </span>
          </motion.h2>
          
          <motion.p
            variants={fadeInUp}
            className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed"
          >
            We believe technology should be inclusive, secure, and scalable. 
            Every decision we make is guided by these fundamental principles.
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {values.map((value, index) => (
            <motion.div
              key={value.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              whileHover={{ 
                y: -10,
                rotateX: 5,
                rotateY: 5,
                scale: 1.02
              }}
              className="group relative"
            >
              <div className={`relative p-8 rounded-3xl bg-gradient-to-br ${value.bgGradient} border border-white/20 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-300`}>
                {/* Animated Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Icon */}
                <div className={`relative z-10 w-16 h-16 bg-gradient-to-br ${value.gradient} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  <value.icon className="w-8 h-8 text-white" />
                </div>

                {/* Content */}
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold text-slate-900 mb-4 group-hover:text-slate-800 transition-colors">
                    {value.title}
                  </h3>
                  
                  <p className="text-slate-600 mb-6 leading-relaxed">
                    {value.description}
                  </p>

                  {/* Features */}
                  <ul className="space-y-2">
                    {value.features.map((feature, idx) => (
                      <motion.li
                        key={feature}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: false, amount: 0.3 }}
                        transition={{ delay: 0.5 + idx * 0.1 }}
                        className="flex items-center text-slate-700 text-sm"
                      >
                        <div className={`w-2 h-2 bg-gradient-to-r ${value.gradient} rounded-full mr-3 flex-shrink-0`} />
                        {feature}
                      </motion.li>
                    ))}
                  </ul>
                </div>

                {/* Decorative Elements */}
                <div className="absolute top-4 right-4 w-20 h-20 bg-gradient-to-br from-white/30 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute bottom-4 left-4 w-12 h-12 bg-gradient-to-br from-white/20 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}