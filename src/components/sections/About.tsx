'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Award, Users, Code, Heart, Lightbulb, Target, ArrowRight, ExternalLink } from 'lucide-react';
import { fadeInUp, staggerContainer } from '@/lib/utils';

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
    <section id="about" className="py-24 bg-slate-50 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-blue-50 to-purple-50 opacity-50" />
        <div className="absolute top-20 right-10 w-64 h-64 bg-blue-100 rounded-full blur-3xl opacity-30" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-purple-100 rounded-full blur-3xl opacity-20" />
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
            variants={fadeInUp}
            className="mb-4"
          >
            <span className="inline-block px-4 py-2 bg-blue-100 text-blue-600 rounded-full text-sm font-semibold">
              About Dhrudhi Labs
            </span>
          </motion.div>
          
          <motion.h2
            variants={fadeInUp}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 mb-6"
          >
            Building Technology That{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
              Empowers Everyone
            </span>
          </motion.h2>
          
          <motion.p
            variants={fadeInUp}
            className="text-xl text-slate-600 max-w-4xl mx-auto leading-relaxed"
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
              variants={fadeInUp}
              className="text-center p-6 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 group"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <stat.icon className="w-8 h-8 text-white" />
              </div>
              <div className="text-3xl font-bold text-slate-900 mb-2">{stat.number}</div>
              <div className="text-slate-600 font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Story Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-20">
          {/* Left Column - Story */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <h3 className="text-3xl font-bold text-slate-900 mb-6">
              The Story Behind Dhrudhi Labs
            </h3>
            
            <div className="prose prose-lg text-slate-600 space-y-4">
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
              whileHover={{ x: 5 }}
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold group"
            >
              Learn about our process
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </motion.a>
          </motion.div>

          {/* Right Column - Values */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <h3 className="text-3xl font-bold text-slate-900 mb-6">
              Our Core Values
            </h3>
            
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-4 p-6 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 group"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <value.icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-xl font-semibold text-slate-900 mb-2">{value.title}</h4>
                  <p className="text-slate-600 leading-relaxed">{value.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Timeline */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-20"
        >
          <h3 className="text-3xl font-bold text-slate-900 text-center mb-12">
            Our Journey
          </h3>
          
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full" />
            
            <div className="space-y-12">
              {timeline.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className={`relative flex items-center ${
                    index % 2 === 0 ? 'flex-row-reverse' : ''
                  }`}
                >
                  {/* Timeline Node */}
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white border-4 border-blue-500 rounded-full z-10" />
                  
                  {/* Content */}
                  <div className={`w-5/12 ${index % 2 === 0 ? 'text-right pr-8' : 'pl-8'}`}>
                    <div className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
                      <div className="text-blue-600 font-bold text-lg mb-2">{item.year}</div>
                      <h4 className="text-xl font-semibold text-slate-900 mb-3">{item.title}</h4>
                      <p className="text-slate-600 leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-white"
        >
          <h3 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Make a Difference Together?
          </h3>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join us in creating technology that breaks barriers and builds bridges. 
            Let&apos;s discuss how we can bring your vision to life.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.a
              href="#contact"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 bg-white text-blue-600 rounded-2xl font-semibold hover:bg-blue-50 transition-all duration-300 flex items-center justify-center gap-2"
            >
              Start a Project
              <ArrowRight className="w-5 h-5" />
            </motion.a>
            <motion.a
              href="#apps"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 border-2 border-white text-white rounded-2xl font-semibold hover:bg-white hover:text-blue-600 transition-all duration-300 flex items-center justify-center gap-2"
            >
              View Our Work
              <ExternalLink className="w-5 h-5" />
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}