import { Variants } from 'framer-motion';

export const SOLAR_EASE = [0.16, 1, 0.3, 1] as const;

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: SOLAR_EASE },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: { duration: 0.14, ease: 'easeIn' },
  },
};

export function createStaggerContainer(
  staggerChildren = 0.045,
  delayChildren = 0.02
): Variants {
  return {
    hidden: {},
    show: {
      transition: {
        staggerChildren,
        delayChildren,
      },
    },
  };
}

export const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: SOLAR_EASE },
  },
};

export const kpiCardVariants: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.24, ease: SOLAR_EASE },
  },
};

export const stickyBarVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: SOLAR_EASE, delay: 0.08 },
  },
  exit: {
    opacity: 0,
    y: 20,
    transition: { duration: 0.18 },
  },
};

export const modalBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.18 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

export const modalPanelVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 14 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.22, ease: SOLAR_EASE },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 12,
    transition: { duration: 0.16, ease: 'easeIn' },
  },
};

export const errorShakeAnimation = {
  x: [0, -5, 5, -4, 4, 0],
  transition: { duration: 0.32 },
};

export const buttonTap = {
  scale: 0.97,
};
