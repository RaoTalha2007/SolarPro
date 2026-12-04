import React, { useEffect, useState } from 'react';
import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion';
import { SOLAR_EASE } from '../../motion/variants';

interface AnimatedNumberProps {
  value: string | number;
  className?: string;
}

/**
 * Cross-fade + subtle scale transition for live-updating calculator & quote values.
 */
export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({ value, className = '' }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={`inline-block tabular-nums ${className}`}>{value}</span>;
  }

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={String(value)}
        initial={{ opacity: 0, scale: 1.03, y: 2 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: -2 }}
        transition={{ duration: 0.18, ease: SOLAR_EASE }}
        className={`inline-block tabular-nums ${className}`}
      >
        {value}
      </motion.span>
    </AnimatePresence>
  );
};

interface CountUpNumberProps {
  value: number;
  formatter?: (val: number) => string;
  duration?: number;
  className?: string;
}

/**
 * Smooth ease-out count-up animation for Dashboard KPIs and summary totals.
 */
export const CountUpNumber: React.FC<CountUpNumberProps> = ({
  value,
  formatter = (v) => Math.round(v).toLocaleString(),
  duration = 0.55,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayValue(value);
      return;
    }

    const controls = animate(displayValue, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplayValue(latest),
    });

    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, prefersReduced, duration]);

  return <span className={`tabular-nums ${className}`}>{formatter(displayValue)}</span>;
};
