'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface FloatingShape {
  id: number;
  size: number;
  x: number;
  delay: number;
  duration: number;
  opacity: number;
  color: string;
}

const BackgroundShapes: React.FC = () => {
  const [isClient, setIsClient] = useState(false);
  const [windowHeight, setWindowHeight] = useState(1200); // Default fallback
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // Mark as client-side to prevent hydration issues
    setIsClient(true);
    
    // Set initial window height and listen for resize
    const updateHeight = () => setWindowHeight(window.innerHeight);
    updateHeight();
    window.addEventListener('resize', updateHeight);

    // Check for reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    
    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    
    mediaQuery.addEventListener('change', handleChange);
    
    return () => {
      window.removeEventListener('resize', updateHeight);
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  // Generate random shapes that will fall from top
  const shapes = useMemo((): FloatingShape[] => {
    const shapeCount = 15; // More shapes for better visibility
    const colors = [
      'rgba(20, 184, 166, 0.25)', // More visible teal
      'rgba(249, 115, 22, 0.2)', // More visible orange
      'rgba(20, 184, 166, 0.15)', // Medium teal
      'rgba(249, 115, 22, 0.3)', // Strong orange
      'rgba(148, 163, 184, 0.12)', // Visible gray
      'rgba(20, 184, 166, 0.35)', // Strongest teal
      'rgba(139, 92, 246, 0.15)', // Purple accent
      'rgba(34, 197, 94, 0.18)', // Green accent
    ];

    return Array.from({ length: shapeCount }, (_, i) => ({
      id: i,
      size: Math.random() * 100 + 20, // 20px to 120px (larger for visibility)
      x: Math.random() * 100, // 0% to 100% of screen width
      delay: Math.random() * 15, // Stagger the start times over 15s
      duration: Math.random() * 15 + 20, // 20s to 35s for faster, more noticeable movement
      opacity: Math.random() * 0.4 + 0.15, // 0.15 to 0.55 opacity (more visible)
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
  }, []);

  // Don't render if user prefers reduced motion or on server
  if (prefersReducedMotion || !isClient) {
    return null;
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {shapes.map((shape) => (
        <motion.div
          key={shape.id}
          className="absolute rounded-full"
          style={{
            width: shape.size,
            height: shape.size,
            left: `${shape.x}%`,
          }}
          initial={{
            y: -shape.size - 50, // Start above screen
            x: 0,
            rotate: 0,
            scale: 0.5,
          }}
          animate={{
            y: windowHeight + shape.size + 100, // Fall to below screen
            x: [-25, 25, -20, 20, 0], // More noticeable horizontal drift
            rotate: [0, 180, 360], // Smooth rotation
            scale: [0.7, 1.2, 0.9, 1.1, 0.8], // More dynamic breathing effect
          }}
          transition={{
            duration: shape.duration,
            delay: shape.delay,
            repeat: Infinity,
            ease: "linear",
            x: {
              duration: shape.duration * 0.8, // More noticeable horizontal movement
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
            },
            rotate: {
              duration: shape.duration * 1.0, // Faster rotation
              repeat: Infinity,
              ease: "linear",
            },
            scale: {
              duration: shape.duration * 0.6, // More dynamic breathing
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
            },
          }}
        >
          {/* Main shape with gradient */}
          <div
            className="absolute inset-0 rounded-full blur-sm"
            style={{
              background: `radial-gradient(circle, ${shape.color} 0%, transparent 70%)`,
              opacity: shape.opacity,
            }}
          />
          {/* Glowing ring effect */}
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle, transparent 60%, ${shape.color} 80%, transparent 90%)`,
              opacity: shape.opacity * 0.5,
            }}
            animate={{
              opacity: [shape.opacity * 0.3, shape.opacity * 0.8, shape.opacity * 0.3],
              scale: [0.8, 1.1, 0.8],
            }}
            transition={{
              duration: shape.duration * 0.3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          {/* Center sparkle */}
          {shape.size > 60 && (
            <motion.div
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
              style={{
                background: shape.color.replace(/[0-9.]+\)$/, '0.8)'),
                filter: 'blur(0.5px)',
              }}
              animate={{
                scale: [0, 1, 0],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: Math.random() * 2,
                ease: "easeInOut",
              }}
            />
          )}
        </motion.div>
      ))}
    </div>
  );
};

export default BackgroundShapes;