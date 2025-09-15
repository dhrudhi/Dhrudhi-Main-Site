'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Phone, 
  MapPin, 
  ArrowUp,
  Github,
  Linkedin,
  Twitter,
  ExternalLink,
  Heart,
  Shield,
  FileText,
  Sparkles
} from 'lucide-react';
import { 
  fadeUp, 
  staggerContainer, 
  buttonPulse, 
  scaleIn 
} from '@/lib/motion';

interface FooterLink {
  name: string;
  href: string;
  external?: boolean;
}

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const footerLinks: Record<string, FooterLink[]> = {
    Services: [
      { name: 'Custom App Development', href: '#apps' },
      { name: 'Accessibility Audits', href: '#contact' },
      { name: 'Technical Consulting', href: '#contact' },
      { name: 'App Maintenance', href: '#contact' }
    ],
    Company: [
      { name: 'About Us', href: '#about' },
      { name: 'Our Apps', href: '#apps' },
      { name: 'Contact', href: '#contact' },
      { name: 'Blog', href: '#', external: true }
    ],
    Resources: [
      { name: 'Privacy Policy', href: '#', external: true },
      { name: 'Terms of Service', href: '#', external: true },
      { name: 'Accessibility Statement', href: '#', external: true },
      { name: 'Support', href: 'mailto:support@dhrudhi.in' }
    ]
  };

  const socialLinks = [
    { 
      name: 'GitHub', 
      icon: Github, 
      href: 'https://github.com/dhrudhilabs',
      color: 'hover:text-gray-900' 
    },
    { 
      name: 'LinkedIn', 
      icon: Linkedin, 
      href: 'https://linkedin.com/company/dhrudhilabs',
      color: 'hover:text-blue-600' 
    },
    { 
      name: 'Twitter', 
      icon: Twitter, 
      href: 'https://twitter.com/dhrudhilabs',
      color: 'hover:text-blue-400' 
    }
  ];

  return (
    <footer className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 text-white relative overflow-hidden">
      {/* Aurora Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-slate-800/90 to-teal-900/95" />
        <div className="absolute top-10 right-10 w-80 h-80 bg-gradient-to-br from-teal-400/12 to-teal-500/15 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-gradient-to-br from-orange-400/12 to-orange-500/18 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-teal-400/8 rounded-full blur-3xl" />
      </div>

      {/* Skip to Content Link */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary-500 text-white px-4 py-2 rounded-lg z-50 focus:outline-none focus:ring-2 focus:ring-primary-400"
      >
        Skip to main content
      </a>

      <div className="relative z-20" id="main-content">
        {/* Quick CTA Strip */}
        <div className="bg-gradient-to-r from-orange-500 via-teal-500 to-orange-600 py-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-600/90 to-teal-600/90" />
          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">Ready to Start Your Project?</h3>
                <p className="text-white/90 text-sm">Transform your ideas into accessible, innovative applications.</p>
              </div>
              <div className="flex gap-3">
                <motion.button
                  variants={buttonPulse}
                  whileHover="hover"
                  whileTap="tap"
                  onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-6 py-3 bg-white text-teal-700 rounded-2xl font-semibold transition-all duration-300 hover:bg-teal-50 shadow-lg"
                >
                  Start Project
                </motion.button>
                <motion.button
                  variants={buttonPulse}
                  whileHover="hover"
                  whileTap="tap"
                  onClick={() => document.getElementById('apps')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-6 py-3 border-2 border-white/80 text-white rounded-2xl font-semibold hover:bg-white hover:text-teal-700 transition-all duration-300"
                >
                  View Work
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-16 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 mb-12">
            {/* Company Info */}
            <div className="lg:col-span-1 space-y-6">
              <motion.div
                variants={scaleIn}
                initial="initial"
                whileInView="animate"
                viewport={{ once: false, amount: 0.3 }}
              >
                {/* Animated Logo */}
                <motion.div
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: false, amount: 0.3 }}
                  transition={{ duration: 2, ease: 'easeInOut' }}
                >
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-teal-300 via-orange-400 to-teal-400 bg-clip-text text-transparent mb-4 flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-teal-400" />
                    Dhrudhi Labs
                  </h3>
                </motion.div>
                <p className="text-white/85 leading-relaxed mb-6">
                  Building accessible technology that empowers everyone. 
                  We create innovative applications with accessibility at their core.
                </p>
                
                {/* Contact Info */}
                <div className="space-y-4">
                  <motion.a 
                    href="mailto:support@dhrudhi.in"
                    variants={buttonPulse}
                    whileHover="hover"
                    className="flex items-center gap-3 text-white/90 hover:text-teal-300 transition-colors group p-3 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 hover:bg-white/10"
                  >
                    <Mail className="w-5 h-5 group-hover:scale-110 transition-transform text-teal-400" />
                    support@dhrudhi.in
                  </motion.a>
                  <div className="flex items-center gap-3 text-white/80 p-3 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
                    <MapPin className="w-5 h-5 text-orange-400" />
                    Serving clients worldwide
                  </div>
                  <div className="flex items-center gap-3 text-white/80 p-3 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
                    <Shield className="w-5 h-5 text-teal-400" />
                    Enterprise-grade security
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Footer Links */}
            {Object.entries(footerLinks).map(([category, links], categoryIndex) => (
              <div key={category} className="space-y-6">
                <motion.h4
                  variants={fadeUp}
                  initial="initial"
                  whileInView="animate"
                  viewport={{ once: false, amount: 0.3 }}
                  transition={{ delay: categoryIndex * 0.1 }}
                  className="text-lg font-semibold text-white flex items-center gap-2"
                >
                  <div className="w-1 h-6 bg-gradient-to-b from-teal-400 to-orange-400 rounded-full" />
                  {category}
                </motion.h4>
                <motion.ul
                  variants={staggerContainer}
                  initial="initial"
                  whileInView="animate"
                  viewport={{ once: false, amount: 0.3 }}
                  className="space-y-3"
                >
                  {links.map((link, index) => (
                    <motion.li 
                      key={index}
                      variants={fadeUp}
                      transition={{ delay: index * 0.05 }}
                    >
                      <a
                        href={link.href}
                        className="text-white/80 hover:text-teal-300 transition-colors flex items-center gap-2 group p-2 rounded-xl hover:bg-white/5"
                        {...(link.external && { 
                          target: '_blank', 
                          rel: 'noopener noreferrer' 
                        })}
                      >
                        {link.name}
                        {link.external && (
                          <ExternalLink className="w-3 h-3 group-hover:scale-110 transition-transform text-orange-400" />
                        )}
                      </a>
                    </motion.li>
                  ))}
                </motion.ul>
              </div>
            ))}
          </div>


          {/* Bottom Section */}
          <div className="border-t border-white/10 pt-8">
            <motion.div
              variants={staggerContainer}
              initial="initial"
              whileInView="animate"
              viewport={{ once: false, amount: 0.3 }}
              className="flex flex-col lg:flex-row justify-between items-center gap-6"
            >
              {/* Copyright */}
              <motion.div
                variants={fadeUp}
                className="flex items-center gap-2 text-white/70 text-sm"
              >
                <span>© 2024 Dhrudhi Labs. Built with</span>
                <Heart className="w-4 h-4 text-orange-400 animate-pulse" />
                <span>for accessibility</span>
              </motion.div>

              {/* Social Links */}
              <motion.div
                variants={fadeUp}
                className="flex items-center gap-3"
              >
                {socialLinks.map((social, index) => (
                  <motion.a
                    key={index}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    variants={buttonPulse}
                    whileHover="hover"
                    whileTap="tap"
                    className="w-12 h-12 bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 rounded-2xl flex items-center justify-center transition-all duration-300 text-white/80 hover:text-teal-300 group shadow-lg"
                    aria-label={social.name}
                  >
                    <social.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  </motion.a>
                ))}
              </motion.div>

              {/* Accessibility Statement */}
              <motion.div
                variants={fadeUp}
                className="flex items-center gap-2 text-white/70 text-sm bg-teal-500/10 backdrop-blur-sm border border-teal-400/20 px-4 py-2 rounded-2xl"
              >
                <Shield className="w-4 h-4 text-teal-400" />
                <span>WCAG 2.1 AA Compliant</span>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Scroll to Top Button */}
        <motion.button
          onClick={scrollToTop}
          variants={buttonPulse}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover="hover"
          whileTap="tap"
          className="fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-r from-teal-500 to-orange-500 hover:from-teal-400 hover:to-orange-400 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-300 z-50 group relative overflow-hidden backdrop-blur-sm border border-white/20"
          aria-label="Scroll to top"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-teal-400 via-orange-400 to-teal-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full" />
          <ArrowUp className="w-6 h-6 relative z-10 group-hover:scale-110 transition-transform" />
        </motion.button>

        {/* Prominent Support Email */}
        <motion.div
          variants={fadeUp}
          initial="initial"
          whileInView="animate"
          viewport={{ once: false, amount: 0.3 }}
          className="bg-gradient-to-r from-slate-800 via-slate-900 to-slate-800 border-t border-white/5 py-6"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-white/90">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-teal-500/20 backdrop-blur-sm border border-teal-400/30 rounded-2xl flex items-center justify-center">
                  <Mail className="w-4 h-4 text-teal-400" />
                </div>
                <span className="text-sm font-medium">Need help? Contact us at</span>
              </div>
              <motion.a 
                href="mailto:support@dhrudhi.in"
                variants={buttonPulse}
                whileHover="hover"
                whileTap="tap"
                className="text-teal-300 hover:text-teal-200 font-semibold transition-colors underline decoration-teal-400/50 decoration-2 underline-offset-4 hover:decoration-teal-300 px-3 py-1 rounded-xl hover:bg-white/5"
              >
                support@dhrudhi.in
              </motion.a>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}