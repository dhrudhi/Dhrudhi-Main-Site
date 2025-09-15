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
    
    try {
      // Prepare form data for Firebase Function
      const emailData = {
        name: formData.name,
        email: formData.email,
        phone: formData.company ? `Company: ${formData.company}` : undefined,
        message: `Project Type: ${formData.projectType}\n\n${formData.message}`,
      };

      // Send email using Firebase Function
      const response = await fetch('https://us-central1-dhrudhi-labs-website.cloudfunctions.net/sendEmail', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to send email');
      }

      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        company: '',
        projectType: '',
        message: ''
      });
    } catch (error) {
      console.error('Firebase Function Error:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSubmitStatus('idle'), 5000);
    }
  };

  return (
    <section id="contact" className="py-24 bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 relative overflow-hidden">
      {/* Aurora Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-slate-800/90 to-teal-900/95" />
        <div className="absolute top-1/4 left-10 w-80 h-80 bg-gradient-to-br from-teal-400/15 to-teal-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-gradient-to-br from-orange-400/15 to-orange-500/25 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-teal-400/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-20 max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: false, amount: 0.3, margin: "-100px" }}
          className="text-center mb-16"
        >
          <motion.div
            variants={fadeUp}
            className="mb-4"
          >
            <span className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 backdrop-blur-md text-white rounded-full text-sm font-semibold border border-white/40 shadow-lg">
              <Sparkles className="w-4 h-4" />
              Get In Touch
            </span>
          </motion.div>
          
          <motion.h2
            variants={fadeUp}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6"
          >
            Let's Build Something{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-orange-300 to-teal-200">
              Amazing
            </span>
          </motion.h2>
          
          <motion.p
            variants={fadeUp}
            className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed"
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
            viewport={{ once: false, amount: 0.3 }}
            className="space-y-8"
          >
            <div>
              <h3 className="text-2xl font-bold text-white mb-6">
                Connect With Dhrudhi Labs
              </h3>
              <p className="text-white/85 leading-relaxed mb-8">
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
                viewport={{ once: false, amount: 0.3 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-4 p-4 bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 hover:bg-white/15 transition-all duration-300 group shadow-lg"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <Mail className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-white font-semibold">Email Us</h4>
                  <p className="text-white/80">support@dhrudhi.in</p>
                </div>
              </motion.div>

              <motion.div
                variants={scaleIn}
                initial="initial"
                whileInView="animate"
                viewport={{ once: false, amount: 0.3 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-4 p-4 bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 hover:bg-white/15 transition-all duration-300 group shadow-lg"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-teal-600 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <Phone className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-white font-semibold">Response Time</h4>
                  <p className="text-white/80">Within 24 hours</p>
                </div>
              </motion.div>

              <motion.div
                variants={scaleIn}
                initial="initial"
                whileInView="animate"
                viewport={{ once: false, amount: 0.3 }}
                transition={{ delay: 0.4 }}
                className="flex items-center gap-4 p-4 bg-white/10 backdrop-blur-lg rounded-3xl border border-white/20 hover:bg-white/15 transition-all duration-300 group shadow-lg"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-teal-500 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-white font-semibold">Global Reach</h4>
                  <p className="text-white/80">Serving clients worldwide</p>
                </div>
              </motion.div>
            </div>

            {/* Why Choose Us */}
            <div className="mt-12">
              <h4 className="text-lg font-semibold text-white mb-4">Why Choose Dhrudhi Labs?</h4>
              <ul className="space-y-3 text-white/85">
                <li className="flex items-center gap-3 p-3 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 hover:bg-white/10 transition-all duration-300">
                  <Check className="w-5 h-5 text-teal-300 flex-shrink-0" />
                  Accessibility-first development approach
                </li>
                <li className="flex items-center gap-3 p-3 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 hover:bg-white/10 transition-all duration-300">
                  <Check className="w-5 h-5 text-teal-300 flex-shrink-0" />
                  Enterprise-grade security and scalability
                </li>
                <li className="flex items-center gap-3 p-3 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 hover:bg-white/10 transition-all duration-300">
                  <Check className="w-5 h-5 text-teal-300 flex-shrink-0" />
                  Custom solutions tailored to your needs
                </li>
                <li className="flex items-center gap-3 p-3 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 hover:bg-white/10 transition-all duration-300">
                  <Check className="w-5 h-5 text-teal-300 flex-shrink-0" />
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
            viewport={{ once: false, amount: 0.3 }}
          >
            {/* Enhanced Glassmorphism Form Container */}
            <div className="relative p-8 bg-white/15 backdrop-blur-xl border border-white/30 rounded-3xl shadow-2xl">
              {/* Background Pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/5 rounded-3xl" />
              <div className="absolute top-4 right-4 w-24 h-24 bg-teal-400/20 rounded-full blur-2xl" />
              
              {/* Form Header */}
              <div className="mb-8 relative z-10">
                <h3 className="text-2xl font-bold text-white mb-2">Start Your Project</h3>
                <p className="text-white/80">Tell us about your project and we'll get back to you soon.</p>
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
                    className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-300 focus:bg-white/15 hover:bg-white/12 transition-all duration-300 shadow-lg"
                    placeholder="Full Name"
                  />
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: formData.name ? 1 : 0 }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-teal-500 rounded-full flex items-center justify-center shadow-lg"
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
                    className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-300 focus:bg-white/15 hover:bg-white/12 transition-all duration-300 shadow-lg"
                    placeholder="Email Address"
                  />
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: formData.email.includes('@') ? 1 : 0 }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-teal-500 rounded-full flex items-center justify-center shadow-lg"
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
                    className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-300 focus:bg-white/15 hover:bg-white/12 transition-all duration-300 shadow-lg"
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
                    className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-300 focus:bg-white/15 hover:bg-white/12 transition-all duration-300 shadow-lg"
                  >
                    <option value="" disabled className="bg-slate-800 text-white">Select Project Type</option>
                    <option value="custom-app" className="bg-slate-800 text-white">Custom App Development</option>
                    <option value="accessibility-audit" className="bg-slate-800 text-white">Accessibility Audit</option>
                    <option value="technical-consulting" className="bg-slate-800 text-white">Technical Consulting</option>
                    <option value="maintenance" className="bg-slate-800 text-white">App Maintenance & Support</option>
                    <option value="other" className="bg-slate-800 text-white">Other</option>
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
                    className="w-full px-4 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-300 focus:bg-white/15 hover:bg-white/12 transition-all duration-300 resize-none shadow-lg"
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
                  className="w-full py-4 px-6 bg-gradient-to-r from-teal-500 to-orange-500 hover:from-teal-400 hover:to-orange-400 rounded-2xl text-white font-semibold transition-all duration-300 flex items-center justify-center gap-3 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-teal-400 via-orange-400 to-teal-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  {isSubmitting ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full relative z-10"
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
                      className="flex items-center gap-3 text-teal-200 bg-teal-500/20 backdrop-blur-sm border border-teal-400/30 rounded-3xl p-4 shadow-lg"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: 'spring' }}
                        className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center shadow-lg"
                      >
                        <Check className="w-5 h-5 text-white" />
                      </motion.div>
                      <div>
                        <div className="font-semibold">Message sent successfully!</div>
                        <div className="text-sm text-teal-300">We'll get back to you within 24 hours.</div>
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