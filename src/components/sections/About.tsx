'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Award, Users, Code, Heart, Lightbulb, Target, ArrowRight, ExternalLink } from 'lucide-react';
import { 
  fadeUp, 
  staggerContainer, 
  buttonPulse, 
  scaleIn, 
  fadeInLeft,
  fadeInRight 
} from '@/lib/motion';

export default function About() {
  const stats = [
    { number: '50+', label: 'Apps Developed', icon: Code },
    { number: '10K+', label: 'Users Empowered', icon: Users },
    { number: '98%', label: 'Accessibility Score', icon: Award },
    { number: '5+', label: 'Years Experience', icon: Heart }
  ];

  const values = [
    {
      icon: Heart,
      title: 'Accessibility First',
      description: 'Every application we build prioritizes inclusive design, ensuring technology serves everyone regardless of their abilities.'
    },
    {
      icon: Lightbulb,
      title: 'Innovation Driven',
      description: 'We leverage cutting-edge technologies and methodologies to create solutions that push the boundaries of what\'s possible.'
    },
    {
      icon: Target,
      title: 'Impact Focused',
      description: 'Our mission goes beyond code - we\'re building tools that genuinely improve lives and create meaningful connections.'
    }
  ];

  const timeline = [
    {
      year: '2019',
      title: 'The Vision Born',
      description: 'Recognized the need for more accessible technology solutions after witnessing communication barriers in the community.'
    },
    {
      year: '2020',
      title: 'First AAC App',
      description: 'Developed our flagship communication app, revolutionizing how individuals with speech disabilities interact.'
    },
    {
      year: '2021',
      title: 'Enterprise Expansion',
      description: 'Extended our accessibility expertise to enterprise clients, helping organizations become more inclusive.'
    },
    {
      year: '2022',
      title: 'Global Recognition',
      description: 'Our work gained international attention for its impact on accessibility and user experience design.'
    },
    {
      year: '2024',
      title: 'Dhrudhi Labs',
      description: 'Established as a comprehensive development studio, continuing to push the boundaries of accessible technology.'
    }
  ];

  return (
    <section id="about" className="py-24 bg-gradient-to-br from-neutral-25 via-primary-50/20 to-accent-50/10 relative overflow-hidden">
      {/* Aurora Background Pattern */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-25/30 to-accent-25/20" />
        <div className="absolute top-20 right-10 w-80 h-80 bg-teal-glow opacity-8 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-ember-glow opacity-12 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary-100/10 rounded-full blur-2xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-100px" }}
          className="text-center mb-20"
        >
          <motion.div
            variants={fadeUp}
            className="mb-4"
          >
            <span className="inline-block px-6 py-3 bg-primary-100/80 backdrop-blur-sm text-primary-800 rounded-full text-sm font-semibold border border-primary-200/50 shadow-lg">
              About Dhrudhi Labs
            </span>
          </motion.div>
          
          <motion.h2
            variants={fadeUp}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-brand-deep mb-6"
          >
            Building Technology That{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 via-accent-500 to-primary-500">
              Empowers Everyone
            </span>
          </motion.h2>
          
          <motion.p
            variants={fadeUp}
            className="text-xl text-brand-deep/80 max-w-4xl mx-auto leading-relaxed"
          >
            At Dhrudhi Labs, we believe technology should be a bridge, not a barrier. 
            Our mission is to create accessible, innovative applications that empower individuals 
            and transform communities through inclusive design.
          </motion.p>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              variants={scaleIn}
              transition={{ delay: index * 0.1 }}
              className="text-center p-6 bg-white/90 backdrop-blur-lg rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 group border border-white/50 hover:scale-105"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-accent-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <stat.icon className="w-8 h-8 text-white" />
              </div>
              <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-primary-600 to-accent-500 mb-2">{stat.number}</div>
              <div className="text-brand-deep/80 font-semibold">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Story Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-20">
          {/* Left Column - Story */}
          <motion.div
            variants={fadeInLeft}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h3 className="text-3xl font-bold text-brand-deep mb-6">
              The Story Behind Dhrudhi Labs
            </h3>
            
            <div className="prose prose-lg text-brand-deep/75 space-y-4">
              <p>
                Founded with a vision to make technology truly inclusive, Dhrudhi Labs emerged 
                from a deep understanding of the challenges faced by individuals with disabilities 
                in accessing digital tools and communication platforms.
              </p>
              
              <p>
                Our journey began when we recognized that existing solutions often treated 
                accessibility as an afterthought. We knew there had to be a better way – 
                one where inclusive design wasn&apos;t just a feature, but the foundation of everything we build.
              </p>
              
              <p>
                Today, we&apos;re proud to be at the forefront of accessible technology development, 
                creating applications that don&apos;t just meet compliance standards, but genuinely 
                enhance the lives of users across all abilities and backgrounds.
              </p>
            </div>

            <motion.a
              href="#contact"
              variants={buttonPulse}
              whileHover="hover"
              whileTap="tap"
              className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold group bg-primary-50/50 hover:bg-primary-50 px-4 py-2 rounded-xl transition-all duration-300"
            >
              Learn about our process
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </motion.a>
          </motion.div>

          {/* Right Column - Values */}
          <motion.div
            variants={fadeInRight}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="space-y-8"
          >
            <h3 className="text-3xl font-bold text-brand-deep mb-6">
              Our Core Values
            </h3>
            
            {values.map((value, index) => (
              <motion.div
                key={index}
                variants={scaleIn}
                initial="initial"
                whileInView="animate"
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="flex gap-4 p-6 bg-white/90 backdrop-blur-lg rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 group border border-white/50 hover:scale-[1.02]"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <value.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-xl font-semibold text-brand-deep mb-2">{value.title}</h4>
                  <p className="text-brand-deep/70 leading-relaxed">{value.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Timeline */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="mb-20"
        >
          <motion.h3 
            variants={fadeUp}
            className="text-3xl font-bold text-brand-deep text-center mb-12"
          >
            Our Journey
          </motion.h3>
          
          <div className="relative">
            {/* Enhanced Timeline Line with animated gradient fill */}
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-brand-deep/20 rounded-full" />
            <motion.div 
              className="absolute left-1/2 transform -translate-x-1/2 w-1 bg-gradient-to-b from-primary-500 via-accent-400 to-primary-600 rounded-full shadow-lg"
              initial={{ height: 0, top: 0 }}
              whileInView={{ height: '100%' }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 2, ease: 'easeInOut', delay: 0.3 }}
            />
            
            <div className="space-y-16">
              {timeline.map((item, index) => {
                const isEven = index % 2 === 0;
                return (
                  <motion.div
                    key={index}
                    variants={isEven ? fadeInLeft : fadeInRight}
                    initial="initial"
                    whileInView="animate"
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ delay: index * 0.15, duration: 0.6 }}
                    className={`relative flex items-center ${
                      isEven ? 'flex-row-reverse' : ''
                    }`}
                  >
                    {/* Animated Timeline Node with Aurora styling */}
                    <motion.div 
                      className="absolute left-1/2 transform -translate-x-1/2 z-20"
                      initial={{ scale: 0, rotate: -180 }}
                      whileInView={{ scale: 1, rotate: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.15 + 0.3, duration: 0.5, type: 'spring' }}
                    >
                      <div className="w-8 h-8 bg-white border-4 border-primary-500 rounded-full shadow-xl flex items-center justify-center">
                        <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                      </div>
                    </motion.div>
                    
                    {/* Content */}
                    <div className={`w-5/12 ${isEven ? 'text-right pr-10' : 'pl-10'}`}>
                      <motion.div 
                        className="bg-white/95 backdrop-blur-lg p-8 rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-500 border border-white/50 group relative overflow-hidden"
                        whileHover={{ scale: 1.02, y: -5 }}
                        transition={{ type: 'spring', stiffness: 300 }}
                      >
                        {/* Background Gradient Effect */}
                        <div className="absolute inset-0 bg-gradient-to-br from-primary-50/50 via-transparent to-accent-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl" />
                        
                        <div className="relative z-10">
                          {/* Year Badge */}
                          <div className="inline-flex items-center gap-2 mb-4">
                            <div className={`w-3 h-3 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 shadow-lg`} />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 via-accent-500 to-primary-600 font-bold text-xl">
                              {item.year}
                            </span>
                          </div>
                          
                          <h4 className="text-2xl font-bold text-brand-deep mb-4 group-hover:text-primary-700 transition-colors">
                            {item.title}
                          </h4>
                          
                          <p className="text-brand-deep/80 leading-relaxed text-lg group-hover:text-brand-deep/90 transition-colors">
                            {item.description}
                          </p>
                          
                          {/* Decorative Line */}
                          <motion.div 
                            className="mt-4 h-0.5 bg-gradient-to-r from-primary-400 to-accent-400 rounded-full"
                            initial={{ width: 0 }}
                            whileInView={{ width: '60%' }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.15 + 0.6, duration: 0.8 }}
                          />
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center bg-gradient-to-r from-primary-600 via-accent-500 to-primary-600 rounded-3xl p-12 text-white relative overflow-hidden shadow-2xl"
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent" />
          <div className="absolute top-4 right-4 w-32 h-32 bg-accent-400/20 rounded-full blur-2xl" />
          <div className="absolute bottom-4 left-4 w-24 h-24 bg-primary-400/20 rounded-full blur-xl" />
          
          <div className="relative z-10">
            <h3 className="text-3xl md:text-4xl font-bold mb-6 text-brand-soft">
              Ready to Make a Difference Together?
            </h3>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto leading-relaxed">
              Join us in creating technology that breaks barriers and builds bridges. 
              Let&apos;s discuss how we can bring your vision to life.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.a
                href="#contact"
                variants={buttonPulse}
                whileHover="hover"
                whileTap="tap"
                className="px-8 py-4 bg-brand-soft text-primary-700 rounded-2xl font-semibold hover:bg-white transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
              >
                Start a Project
                <ArrowRight className="w-5 h-5" />
              </motion.a>
              <motion.a
                href="#apps"
                variants={buttonPulse}
                whileHover="hover"
                whileTap="tap"
                className="px-8 py-4 border-2 border-white/80 text-white rounded-2xl font-semibold hover:bg-white hover:text-primary-700 transition-all duration-300 flex items-center justify-center gap-2 backdrop-blur-sm"
              >
                View Our Work
                <ExternalLink className="w-5 h-5" />
              </motion.a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}