'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Download, Play, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { apps } from '@/data/apps';
import { fadeInUp, staggerContainer } from '@/lib/utils';

const statusIcons = {
  live: CheckCircle,
  beta: AlertCircle,
  'coming-soon': Clock,
};

const statusColors = {
  live: 'bg-green-500 text-green-100',
  beta: 'bg-orange-500 text-orange-100',
  'coming-soon': 'bg-blue-500 text-blue-100',
};

export default function Apps() {
  const [hoveredApp, setHoveredApp] = useState<string | null>(null);

  return (
    <section id="apps" className="py-24 bg-gradient-to-br from-white via-slate-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-100px" }}
          className="text-center mb-16"
        >
          <motion.div
            variants={fadeInUp}
            className="mb-4"
          >
            <span className="inline-block px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
              Our Applications
            </span>
          </motion.div>
          
          <motion.h2
            variants={fadeInUp}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 mb-6"
          >
            Apps that{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
              Make a Difference
            </span>
          </motion.h2>
          
          <motion.p
            variants={fadeInUp}
            className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed"
          >
            From accessibility tools to enterprise solutions, our applications 
            are designed to solve real problems and improve lives.
          </motion.p>
        </motion.div>

        {/* Apps Carousel */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {apps.map((app, index) => {
            const StatusIcon = statusIcons[app.status];
            
            return (
              <motion.div
                key={app.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                onHoverStart={() => setHoveredApp(app.id)}
                onHoverEnd={() => setHoveredApp(null)}
                className="group relative"
              >
                <div className="relative h-full bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden">
                  {/* Flip Animation Container */}
                  <div className="relative h-96 perspective-1000">
                    {/* Front Side */}
                    <motion.div
                      animate={{
                        rotateY: hoveredApp === app.id ? 180 : 0
                      }}
                      transition={{ duration: 0.6 }}
                      className="absolute inset-0 backface-hidden"
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      <div className="p-8 h-full flex flex-col">
                        {/* Status Badge */}
                        <div className="flex items-center justify-between mb-6">
                          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${statusColors[app.status]}`}>
                            <StatusIcon className="w-4 h-4" />
                            {app.status === 'coming-soon' ? 'Coming Soon' : app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                          </div>
                        </div>

                        {/* App Icon */}
                        <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          <span className="text-white text-2xl font-bold">
                            {app.name.charAt(0)}
                          </span>
                        </div>

                        {/* Content */}
                        <div className="text-center flex-1 flex flex-col justify-center">
                          <h3 className="text-2xl font-bold text-slate-900 mb-2">
                            {app.name}
                          </h3>
                          
                          <p className="text-blue-600 font-semibold mb-4">
                            {app.tagline}
                          </p>
                          
                          <p className="text-slate-600 leading-relaxed mb-6">
                            {app.description}
                          </p>
                        </div>

                        {/* Category */}
                        <div className="text-center">
                          <span className="inline-block px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm font-medium">
                            {app.category}
                          </span>
                        </div>
                      </div>
                    </motion.div>

                    {/* Back Side */}
                    <motion.div
                      animate={{
                        rotateY: hoveredApp === app.id ? 0 : -180
                      }}
                      transition={{ duration: 0.6 }}
                      className="absolute inset-0 backface-hidden bg-gradient-to-br from-slate-900 to-blue-900"
                      style={{ 
                        backfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)'
                      }}
                    >
                      <div className="p-8 h-full flex flex-col text-white">
                        <h4 className="text-xl font-bold mb-6 text-center">Key Features</h4>
                        
                        <ul className="space-y-3 flex-1 mb-8">
                          {app.features.map((feature, idx) => (
                            <li key={idx} className="flex items-start gap-3">
                              <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0" />
                              <span className="text-slate-200">{feature}</span>
                            </li>
                          ))}
                        </ul>

                        {/* Action Buttons */}
                        <div className="space-y-3">
                          {app.downloadLink && (
                            <button className="w-full py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white font-semibold hover:bg-white/20 transition-all duration-300 flex items-center justify-center gap-2">
                              <Download className="w-4 h-4" />
                              Download
                            </button>
                          )}
                          
                          {app.demoLink && (
                            <button className="w-full py-3 bg-blue-500 hover:bg-blue-600 rounded-xl text-white font-semibold transition-all duration-300 flex items-center justify-center gap-2">
                              <Play className="w-4 h-4" />
                              View Demo
                            </button>
                          )}
                          
                          <button className="w-full py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white font-semibold hover:bg-white/20 transition-all duration-300 flex items-center justify-center gap-2">
                            <ExternalLink className="w-4 h-4" />
                            Learn More
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </div>

                {/* Hover Instruction */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ 
                    opacity: hoveredApp === app.id ? 0 : 1 
                  }}
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-slate-500 pointer-events-none"
                >
                  Hover to see features
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-center mt-16"
        >
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-8 text-white">
            <h3 className="text-2xl md:text-3xl font-bold mb-4">
              Need a Custom App?
            </h3>
            <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
              We create bespoke applications tailored to your specific needs. 
              From concept to deployment, we'll bring your vision to life.
            </p>
            <button 
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-4 bg-white text-blue-600 rounded-full font-semibold text-lg hover:bg-blue-50 transition-all duration-300 hover:scale-105 hover:shadow-xl"
            >
              Get Started Today
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}