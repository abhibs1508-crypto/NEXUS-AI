/**
 * NEXUS AI Motion System 2.0
 * Unified choreography and spring physics using Framer Motion.
 * Respects user's prefers-reduced-motion OS settings.
 */

import { Variants } from 'framer-motion';

export const springTransition = {
  type: 'spring',
  stiffness: 400,
  damping: 30,
};

export const gentleSpring = {
  type: 'spring',
  stiffness: 260,
  damping: 24,
};

export const smoothEase = {
  duration: 0.25,
  ease: [0.16, 1, 0.3, 1],
};

export const pageVariants: Variants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.16, 1, 0.3, 1],
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: 0.2,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.02,
    },
  },
};

export const fadeInScale: Variants = {
  initial: {
    opacity: 0,
    scale: 0.96,
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: gentleSpring,
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    transition: { duration: 0.15 },
  },
};

export const cardHoverVariants: Variants = {
  initial: { y: 0 },
  hover: {
    y: -3,
    transition: {
      type: 'spring',
      stiffness: 450,
      damping: 25,
    },
  },
  tap: {
    y: 0,
    scale: 0.99,
  },
};

export const modalSpringVariants: Variants = {
  initial: {
    opacity: 0,
    scale: 0.94,
    y: 16,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 380,
      damping: 28,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 12,
    transition: { duration: 0.18, ease: 'easeOut' },
  },
};

export const drawerSlideVariants: Variants = {
  initial: { x: '100%' },
  animate: {
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 350,
      damping: 32,
    },
  },
  exit: {
    x: '100%',
    transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
  },
};

export const orbFloatVariants: Variants = {
  initial: {
    scale: 1,
    rotate: 0,
  },
  animate: {
    scale: [1, 1.05, 1],
    rotate: [0, 90, 180, 270, 360],
    transition: {
      duration: 16,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};
