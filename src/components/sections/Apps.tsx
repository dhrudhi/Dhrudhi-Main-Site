'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Download, Play, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { apps } from '@/data/apps';
import { 
  fadeUp, 
  staggerContainer, 
  cardTilt, 
  buttonPulse, 
  scaleIn 
} from '@/lib/motion';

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
    <section id="apps" className="py-24 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 relative overflow-hidden">
      {/* Aurora Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-20 right-20 w-96 h-96 bg-gradient-to-br from-teal-400/10 to-teal-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-gradient-to-br from-orange-400/10 to-orange-500/20 rounded-full blur-3xl" />
      </div>
      <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: "-100px" }}
          className="text-center mb-16"
        >
          <motion.div
            variants={fadeUp}
            className="mb-4"
          >
            <span className="inline-block px-6 py-3 bg-teal-100/80 backdrop-blur-sm text-teal-800 rounded-full text-sm font-semibold border border-teal-200/50 shadow-lg">
              Our Applications
            </span>
          </motion.div>
          
          <motion.h2
            variants={fadeUp}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6"
          >
            Apps that{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-orange-300 to-teal-200">
              Make a Difference
            </span>
          </motion.h2>
          
          <motion.p
            variants={fadeUp}
            className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed"
          >
            From accessibility tools to enterprise solutions, our applications 
            are designed to solve real problems and improve lives.
          </motion.p>
        </motion.div>

        {/* Interactive App Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {apps.map((app, index) => {
            const StatusIcon = statusIcons[app.status];
            
            return (
              <motion.div
                key={app.id}
                variants={scaleIn}
                initial="initial"
                whileInView="animate"
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                onHoverStart={() => setHoveredApp(app.id)}
                onHoverEnd={() => setHoveredApp(null)}
                className="group relative perspective-1000"
                style={{ perspective: '1000px' }}
              >
                <motion.div
                  variants={cardTilt}
                  whileHover="hover"
                  className="relative h-[500px] w-full"
                >
                  {/* Card Container */}
                  <div className="relative h-full w-full transform-style-preserve-3d transition-transform duration-700 hover:duration-500">
                    
                    {/* Front Side */}
                    <div className={`absolute inset-0 backface-hidden rounded-3xl bg-gradient-to-br from-white/10 to-slate-800/50 backdrop-blur-lg border border-white/20 shadow-xl ${
                      hoveredApp === app.id ? 'transform rotate-y-180' : ''
                    }`}>
                      <div className="p-8 h-full flex flex-col">
                        {/* Status Badge & Category */}
                        <div className="flex items-center justify-between mb-6">
                          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${
                            app.status === 'live' ? 'bg-teal-100 text-teal-700 border border-teal-200' :
                            app.status === 'beta' ? 'bg-orange-100 text-orange-700 border border-orange-200' :
                            'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}>
                            <StatusIcon className="w-3 h-3" />
                            {app.status === 'coming-soon' ? 'Coming Soon' : app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                          </div>
                          <span className="text-xs font-medium text-white/80 bg-white/20 px-2 py-1 rounded-full">
                            {app.category}
                          </span>
                        </div>

                        {/* App Icon with Aurora Gradient */}
                        <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-teal-500 to-orange-500 rounded-3xl shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                          <span className="text-white text-2xl font-bold">
                            {app.name.charAt(0)}
                          </span>
                        </div>

                        {/* Content */}
                        <div className="text-center flex-1 flex flex-col justify-center">
                          <h3 className="text-2xl font-bold text-white mb-3">
                            {app.name}
                          </h3>
                          
                          <p className="text-teal-300 font-semibold mb-4">
                            {app.tagline}
                          </p>
                          
                          <p className="text-white/80 leading-relaxed mb-6 text-sm">
                            {app.description}
                          </p>
                        </div>

                        {/* Outcomes Preview */}
                        {app.outcomes && (
                          <div className="grid grid-cols-2 gap-3 mt-auto">
                            {app.outcomes.map((outcome, idx) => (
                              <div key={idx} className="bg-white/10 rounded-xl p-3 text-center border border-white/20">
                                <div className="text-teal-300 text-lg font-bold">
                                  {outcome.value}
                                </div>
                                <div className="text-white/80 text-xs">
                                  {outcome.metric}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Back Side */}
                    <div className={`absolute inset-0 backface-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 border border-teal-800/30 shadow-xl transform rotate-y-180 ${
                      hoveredApp === app.id ? 'transform rotate-y-0' : ''
                    }`}>
                      <div className="p-8 h-full flex flex-col text-white">
                        <div className="text-center mb-6">
                          <h4 className="text-xl font-bold text-teal-200 mb-2">Key Features</h4>
                          <div className="w-12 h-0.5 bg-gradient-to-r from-teal-400 to-orange-400 mx-auto rounded" />
                        </div>
                        
                        <ul className="space-y-4 flex-1 mb-8">
                          {app.features.slice(0, 4).map((feature, idx) => (
                            <motion.li 
                              key={idx} 
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.1 }}
                              className="flex items-start gap-3"
                            >
                              <div className="w-2 h-2 bg-teal-400 rounded-full mt-2 flex-shrink-0" />
                              <span className="text-teal-100 text-sm">{feature}</span>
                            </motion.li>
                          ))}
                        </ul>

                        {/* Action Buttons */}
                        <div className="space-y-3">
                          {app.downloadLink && (
                            <motion.button 
                              variants={buttonPulse}
                              whileHover="hover"
                              whileTap="tap"
                              className="w-full py-3 bg-teal-600 hover:bg-teal-500 rounded-xl text-white font-semibold transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
                            >
                              <Download className="w-4 h-4" />
                              Download App
                            </motion.button>
                          )}
                          
                          {app.demoLink && (
                            <motion.button 
                              variants={buttonPulse}
                              whileHover="hover"
                              whileTap="tap"
                              className="w-full py-3 bg-orange-500 hover:bg-orange-400 rounded-xl text-white font-semibold transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
                            >
                              <Play className="w-4 h-4" />
                              View Demo
                            </motion.button>
                          )}
                          
                          <motion.button 
                            variants={buttonPulse}
                            whileHover="hover"
                            whileTap="tap"
                            className="w-full py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white font-semibold hover:bg-white/20 transition-all duration-300 flex items-center justify-center gap-2"
                          >
                            <ExternalLink className="w-4 h-4" />
                            Learn More
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Interaction Hint */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ 
                    opacity: hoveredApp === app.id ? 0 : 0.7 
                  }}
                  transition={{ duration: 0.3 }}
                  className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs text-white/70 pointer-events-none bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full border border-white/20"
                >
                  Hover to explore
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Call to Action */}
        <motion.div
          variants={fadeUp}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="text-center mt-20"
        >
          <div className="bg-gradient-to-r from-teal-600 via-orange-500 to-teal-600 rounded-3xl p-8 md:p-12 text-white shadow-2xl relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/5 to-transparent" />
            <div className="absolute top-4 right-4 w-32 h-32 bg-orange-400/20 rounded-full blur-2xl" />
            <div className="absolute bottom-4 left-4 w-24 h-24 bg-teal-400/20 rounded-full blur-xl" />
            
            <div className="relative z-10">
              <h3 className="text-3xl md:text-4xl font-bold mb-4 text-white">
                Need a Custom App?
              </h3>
              <p className="text-teal-100 mb-8 max-w-2xl mx-auto leading-relaxed">
                We create bespoke applications tailored to your specific needs. 
                From concept to deployment, we'll bring your vision to life with accessibility at the core.
              </p>
              <motion.button 
                variants={buttonPulse}
                whileHover="hover"
                whileTap="tap"
                onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 bg-white text-teal-700 rounded-2xl font-semibold text-lg hover:bg-teal-50 transition-all duration-300 shadow-lg"
              >
                Get Started Today
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}