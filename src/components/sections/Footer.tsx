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
  FileText
} from 'lucide-react';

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
    <footer className="bg-slate-900 text-white relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
        <div className="absolute top-10 right-10 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        {/* Main Footer Content */}
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-16 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 mb-12">
            {/* Company Info */}
            <div className="lg:col-span-1 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">
                  Dhrudhi Labs
                </h3>
                <p className="text-slate-300 leading-relaxed mb-6">
                  Building accessible technology that empowers everyone. 
                  We create innovative applications with accessibility at their core.
                </p>
                
                {/* Contact Info */}
                <div className="space-y-3">
                  <a 
                    href="mailto:support@dhrudhi.in"
                    className="flex items-center gap-3 text-slate-300 hover:text-blue-400 transition-colors group"
                  >
                    <Mail className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    support@dhrudhi.in
                  </a>
                  <div className="flex items-center gap-3 text-slate-300">
                    <MapPin className="w-5 h-5" />
                    Serving clients worldwide
                  </div>
                  <div className="flex items-center gap-3 text-slate-300">
                    <Shield className="w-5 h-5" />
                    Enterprise-grade security
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Footer Links */}
            {Object.entries(footerLinks).map(([category, links], categoryIndex) => (
              <div key={category} className="space-y-6">
                <motion.h4
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: categoryIndex * 0.1 }}
                  className="text-lg font-semibold text-white"
                >
                  {category}
                </motion.h4>
                <motion.ul
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: categoryIndex * 0.1 + 0.1 }}
                  className="space-y-3"
                >
                  {links.map((link, index) => (
                    <li key={index}>
                      <a
                        href={link.href}
                        className="text-slate-300 hover:text-blue-400 transition-colors flex items-center gap-2 group"
                        {...(link.external && { 
                          target: '_blank', 
                          rel: 'noopener noreferrer' 
                        })}
                      >
                        {link.name}
                        {link.external && (
                          <ExternalLink className="w-3 h-3 group-hover:scale-110 transition-transform" />
                        )}
                      </a>
                    </li>
                  ))}
                </motion.ul>
              </div>
            ))}
          </div>

          {/* Newsletter/CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="border-t border-slate-700 pt-12 mb-12"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <h4 className="text-2xl font-bold text-white mb-4">
                  Ready to Start Your Project?
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  Let's discuss how we can bring your vision to life with 
                  accessible, innovative technology solutions.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 lg:justify-end">
                <motion.a
                  href="#contact"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-2xl font-semibold transition-all duration-300 text-center"
                >
                  Get Started
                </motion.a>
                <motion.a
                  href="#apps"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 border border-slate-600 hover:border-slate-400 rounded-2xl font-semibold transition-all duration-300 text-center hover:bg-slate-800"
                >
                  View Our Work
                </motion.a>
              </div>
            </div>
          </motion.div>

          {/* Bottom Section */}
          <div className="border-t border-slate-700 pt-8">
            <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
              {/* Copyright */}
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="flex items-center gap-2 text-slate-400 text-sm"
              >
                <span>© 2024 Dhrudhi Labs. Built with</span>
                <Heart className="w-4 h-4 text-red-400" />
                <span>for accessibility</span>
              </motion.div>

              {/* Social Links */}
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="flex items-center gap-4"
              >
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-10 h-10 bg-slate-800 hover:bg-slate-700 rounded-2xl flex items-center justify-center transition-all duration-300 text-slate-400 ${social.color} group`}
                    aria-label={social.name}
                  >
                    <social.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  </a>
                ))}
              </motion.div>

              {/* Accessibility Statement */}
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="flex items-center gap-2 text-slate-400 text-sm"
              >
                <Shield className="w-4 h-4" />
                <span>WCAG 2.1 AA Compliant</span>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Scroll to Top Button */}
        <motion.button
          onClick={scrollToTop}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="fixed bottom-8 right-8 w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-full flex items-center justify-center text-white shadow-lg transition-all duration-300 z-50"
          aria-label="Scroll to top"
        >
          <ArrowUp className="w-6 h-6" />
        </motion.button>

        {/* Prominent Support Email */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-slate-800 py-4"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center">
            <div className="flex items-center justify-center gap-2 text-slate-300">
              <Mail className="w-5 h-5" />
              <span className="text-sm">Need help? Contact us at</span>
              <a 
                href="mailto:support@dhrudhi.in"
                className="text-blue-400 hover:text-blue-300 font-semibold transition-colors underline decoration-dotted underline-offset-2"
              >
                support@dhrudhi.in
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}