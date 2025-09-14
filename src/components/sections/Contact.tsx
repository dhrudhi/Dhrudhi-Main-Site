'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Check, X, Sparkles } from 'lucide-react';
import { 
  fadeUp, 
  staggerContainer, 
  buttonPulse, 
  scaleIn,
  fadeInLeft,
  fadeInRight 
} from '@/lib/motion';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    projectType: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        company: '',
        projectType: '',
        message: ''
      });
    } catch (error) {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSubmitStatus('idle'), 5000);
    }
  };

  return (
    <section id="contact" className="py-24 bg-gradient-to-br from-brand-midnight via-brand-deep to-brand-surface relative overflow-hidden">
      {/* Aurora Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-aurora-hero opacity-80" />
        <div className="absolute top-1/4 left-10 w-80 h-80 bg-teal-glow opacity-15 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-ember-glow opacity-20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-primary-400/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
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
            <span className="inline-flex items-center gap-2 px-6 py-3 bg-white/15 backdrop-blur-md text-brand-soft rounded-full text-sm font-semibold border border-white/30 shadow-lg">
              <Sparkles className="w-4 h-4" />
              Get In Touch
            </span>
          </motion.div>
          
          <motion.h2
            variants={fadeUp}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-brand-soft mb-6"
          >
            Let's Build Something{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-200 via-accent-300 to-primary-300">
              Amazing
            </span>
          </motion.h2>
          
          <motion.p
            variants={fadeUp}
            className="text-xl text-brand-soft/90 max-w-3xl mx-auto leading-relaxed"
          >
            Ready to bring your vision to life? Our team of experts is here to help you 
            create accessible, scalable, and innovative applications.
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <motion.div
            variants={fadeInLeft}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div>
              <h3 className="text-2xl font-bold text-brand-soft mb-6">
                Connect With Dhrudhi Labs
              </h3>
              <p className="text-brand-soft/85 leading-relaxed mb-8">
                Whether you need a custom application, technical consultation, or want to 
                learn more about our accessibility-first approach, we're here to help.
              </p>
            </div>

            {/* Contact Items */}
            <div className="space-y-6">
              <motion.div
                variants={scaleIn}
                initial="initial"
                whileInView="animate"
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-4 p-4 bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 hover:bg-white/15 transition-all duration-300 group shadow-lg"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <Mail className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-brand-soft font-semibold">Email Us</h4>
                  <p className="text-brand-soft/80">support@dhrudhi.in</p>
                </div>
              </motion.div>

              <motion.div
                variants={scaleIn}
                initial="initial"
                whileInView="animate"
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-4 p-4 bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 hover:bg-white/15 transition-all duration-300 group shadow-lg"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-accent-400 to-primary-600 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <Phone className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-brand-soft font-semibold">Response Time</h4>
                  <p className="text-brand-soft/80">Within 24 hours</p>
                </div>
              </motion.div>

              <motion.div
                variants={scaleIn}
                initial="initial"
                whileInView="animate"
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
                className="flex items-center gap-4 p-4 bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 hover:bg-white/15 transition-all duration-300 group shadow-lg"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-accent-500 to-primary-500 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-brand-soft font-semibold">Global Reach</h4>
                  <p className="text-brand-soft/80">Serving clients worldwide</p>
                </div>
              </motion.div>
            </div>

            {/* Why Choose Us */}
            <div className="mt-12">
              <h4 className="text-lg font-semibold text-brand-soft mb-4">Why Choose Dhrudhi Labs?</h4>
              <ul className="space-y-3 text-brand-soft/85">
                <li className="flex items-center gap-3 p-3 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 hover:bg-white/10 transition-all duration-300">
                  <Check className="w-5 h-5 text-primary-300 flex-shrink-0" />
                  Accessibility-first development approach
                </li>
                <li className="flex items-center gap-3 p-3 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 hover:bg-white/10 transition-all duration-300">
                  <Check className="w-5 h-5 text-primary-300 flex-shrink-0" />
                  Enterprise-grade security and scalability
                </li>
                <li className="flex items-center gap-3 p-3 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 hover:bg-white/10 transition-all duration-300">
                  <Check className="w-5 h-5 text-primary-300 flex-shrink-0" />
                  Custom solutions tailored to your needs
                </li>
                <li className="flex items-center gap-3 p-3 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 hover:bg-white/10 transition-all duration-300">
                  <Check className="w-5 h-5 text-primary-300 flex-shrink-0" />
                  Ongoing support and maintenance
                </li>
              </ul>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            variants={fadeInRight}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {/* Enhanced Glassmorphism Form Container */}
            <div className="relative p-8 bg-white/15 backdrop-blur-xl border border-white/30 rounded-3xl shadow-2xl">
              {/* Background Pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/5 rounded-3xl" />
              <div className="absolute top-4 right-4 w-24 h-24 bg-primary-400/20 rounded-full blur-2xl" />
              
              {/* Form Header */}
              <div className="mb-8 relative z-10">
                <h3 className="text-2xl font-bold text-brand-soft mb-2">Start Your Project</h3>
                <p className="text-brand-soft/80">Tell us about your project and we'll get back to you soon.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                {/* Name Field */}
                <div className="relative">
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-brand-soft placeholder-brand-soft/60 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-300 focus:bg-white/15 hover:bg-white/12 transition-all duration-300 shadow-lg"
                    placeholder="Full Name"
                  />
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: formData.name ? 1 : 0 }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center shadow-lg"
                  >
                    <Check className="w-4 h-4 text-white" />
                  </motion.div>
                </div>

                {/* Email Field */}
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-brand-soft placeholder-brand-soft/60 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-300 focus:bg-white/15 hover:bg-white/12 transition-all duration-300 shadow-lg"
                    placeholder="Email Address"
                  />
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: formData.email.includes('@') ? 1 : 0 }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center shadow-lg"
                  >
                    <Check className="w-4 h-4 text-white" />
                  </motion.div>
                </div>

                {/* Company Field */}
                <div className="relative">
                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-brand-soft placeholder-brand-soft/60 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-300 focus:bg-white/15 hover:bg-white/12 transition-all duration-300 shadow-lg"
                    placeholder="Company Name (Optional)"
                  />
                </div>

                {/* Project Type */}
                <div className="relative">
                  <select
                    name="projectType"
                    value={formData.projectType}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-brand-soft focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-300 focus:bg-white/15 hover:bg-white/12 transition-all duration-300 shadow-lg"
                  >
                    <option value="" disabled className="bg-brand-deep text-brand-soft">Select Project Type</option>
                    <option value="custom-app" className="bg-brand-deep text-brand-soft">Custom App Development</option>
                    <option value="accessibility-audit" className="bg-brand-deep text-brand-soft">Accessibility Audit</option>
                    <option value="technical-consulting" className="bg-brand-deep text-brand-soft">Technical Consulting</option>
                    <option value="maintenance" className="bg-brand-deep text-brand-soft">App Maintenance & Support</option>
                    <option value="other" className="bg-brand-deep text-brand-soft">Other</option>
                  </select>
                </div>

                {/* Message Field */}
                <div className="relative">
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={4}
                    className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-brand-soft placeholder-brand-soft/60 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-300 focus:bg-white/15 hover:bg-white/12 transition-all duration-300 resize-none shadow-lg"
                    placeholder="Tell us about your project vision, goals, and requirements..."
                  />
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  variants={buttonPulse}
                  whileHover="hover"
                  whileTap="tap"
                  className="w-full py-4 px-6 bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-400 hover:to-accent-400 rounded-2xl text-brand-soft font-semibold transition-all duration-300 flex items-center justify-center gap-3 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-400 via-accent-400 to-primary-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  {isSubmitting ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-2 border-brand-soft/30 border-t-brand-soft rounded-full relative z-10"
                      />
                      <span className="relative z-10">Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5 relative z-10" />
                      <span className="relative z-10">Send Message</span>
                    </>
                  )}
                </motion.button>

                {/* Status Messages */}
                <AnimatePresence>
                  {submitStatus === 'success' && (
                    <motion.div
                      initial={{ opacity: 0, y: 20, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.9 }}
                      className="flex items-center gap-3 text-primary-200 bg-primary-500/20 backdrop-blur-sm border border-primary-400/30 rounded-3xl p-4 shadow-lg"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: 'spring' }}
                        className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center shadow-lg"
                      >
                        <Check className="w-5 h-5 text-white" />
                      </motion.div>
                      <div>
                        <div className="font-semibold">Message sent successfully!</div>
                        <div className="text-sm text-primary-300">We'll get back to you within 24 hours.</div>
                      </div>
                    </motion.div>
                  )}

                  {submitStatus === 'error' && (
                    <motion.div
                      initial={{ opacity: 0, y: 20, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.9 }}
                      className="flex items-center gap-3 text-red-200 bg-red-500/20 backdrop-blur-sm border border-red-400/30 rounded-3xl p-4 shadow-lg"
                    >
                      <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center shadow-lg">
                        <X className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="font-semibold">Something went wrong</div>
                        <div className="text-sm text-red-300">Please try again or email us directly.</div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}