import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Ban,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileEdit,
  XCircle,
} from 'lucide-react';
import { FollowUpStatus, QuoteStatus } from '../../types/solar';
import { SOLAR_EASE } from '../../motion/variants';

const QUOTE_STATUS_STYLES: Record<
  QuoteStatus,
  { bg: string; text: string; icon: React.ReactNode }
> = {
  Draft: {
    bg: 'bg-[#F1F5F9]',
    text: 'text-[#475569]',
    icon: <FileEdit className="w-3.5 h-3.5" />,
  },
  Pending: {
    bg: 'bg-[#FEF3C7]',
    text: 'text-[#92400E]',
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  Approved: {
    bg: 'bg-[#D1FAE5]',
    text: 'text-[#065F46]',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  Rejected: {
    bg: 'bg-[#FEE2E2]',
    text: 'text-[#991B1B]',
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
  Completed: {
    bg: 'bg-[#DBEAFE]',
    text: 'text-[#1E40AF]',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  Cancelled: {
    bg: 'bg-[#F1F5F9]',
    text: 'text-[#64748B]',
    icon: <Ban className="w-3.5 h-3.5" />,
  },
};

export const QuoteStatusBadge: React.FC<{ status: QuoteStatus; size?: 'sm' | 'md' }> = ({
  status,
  size = 'sm',
}) => {
  const style = QUOTE_STATUS_STYLES[status];
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={status}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.16, ease: SOLAR_EASE }}
        className={`inline-flex items-center gap-1.5 rounded-full font-medium transition-colors duration-200 ${
          style.bg
        } ${style.text} ${size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'}`}
      >
        {style.icon}
        <span>{status}</span>
      </motion.span>
    </AnimatePresence>
  );
};

const FOLLOWUP_STYLES: Record<
  FollowUpStatus,
  { bg: string; text: string; icon: React.ReactNode }
> = {
  'Due Today': {
    bg: 'bg-[#FEF3C7]',
    text: 'text-[#92400E]',
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  Overdue: {
    bg: 'bg-[#FEE2E2]',
    text: 'text-[#991B1B]',
    icon: <AlertCircle className="w-3.5 h-3.5" />,
  },
  Scheduled: {
    bg: 'bg-[#E8F0FF]',
    text: 'text-[#0842C0]',
    icon: <CalendarClock className="w-3.5 h-3.5" />,
  },
  Completed: {
    bg: 'bg-[#D1FAE5]',
    text: 'text-[#065F46]',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  None: {
    bg: 'bg-[#F1F5F9]',
    text: 'text-[#64748B]',
    icon: null,
  },
};

export const FollowUpBadge: React.FC<{ status: FollowUpStatus }> = ({ status }) => {
  const style = FOLLOWUP_STYLES[status];
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={status}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.16, ease: SOLAR_EASE }}
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${style.bg} ${style.text}`}
      >
        {style.icon}
        <span>{status}</span>
      </motion.span>
    </AnimatePresence>
  );
};
