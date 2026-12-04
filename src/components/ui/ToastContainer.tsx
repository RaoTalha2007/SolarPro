import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useSolarPro } from '../../context/SolarProContext';

const VARIANT_STYLES = {
  success: {
    border: 'border-[#10B981]/30',
    icon: <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />,
  },
  info: {
    border: 'border-[#0B5FFF]/30',
    icon: <Info className="w-5 h-5 text-[#0B5FFF] shrink-0" />,
  },
  warning: {
    border: 'border-[#F59E0B]/30',
    icon: <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0" />,
  },
  error: {
    border: 'border-[#EF4444]/30',
    icon: <XCircle className="w-5 h-5 text-[#EF4444] shrink-0" />,
  },
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useSolarPro();

  return (
    <div className="fixed top-4 right-4 z-[60] flex flex-col gap-2.5 w-[calc(100%-2rem)] max-w-sm pointer-events-none no-print">
      <AnimatePresence>
        {toasts.map((toast) => {
          const style = VARIANT_STYLES[toast.variant];
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto glass-strong rounded-xl px-4 py-3 border ${style.border} flex items-start gap-3`}
            >
              {style.icon}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#0F172A]">{toast.title}</p>
                {toast.description && (
                  <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-[#94A3B8] hover:text-[#0F172A] p-0.5 rounded cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
