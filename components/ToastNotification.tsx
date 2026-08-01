import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, AlertTriangle, X, Info } from 'lucide-react';

export interface Toast {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  message: string;
  duration?: number;
}

interface ToastNotificationProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
};

const ToastCard: React.FC<{ toast: Toast; onDismiss: (id: string) => void }> = ({ toast, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, toast.duration || 4000);

    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onDismiss]);

  const getTheme = () => {
    switch (toast.type) {
      case 'success':
        return {
          bg: 'bg-white border-emerald-500 text-emerald-800',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
          bar: 'bg-emerald-500'
        };
      case 'warning':
        return {
          bg: 'bg-white border-amber-500 text-amber-900',
          icon: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
          bar: 'bg-amber-500'
        };
      case 'error':
        return {
          bg: 'bg-red-50 border-red-500 text-red-900',
          icon: <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />,
          bar: 'bg-red-500'
        };
      default:
        return {
          bg: 'bg-white border-blue-600 text-blue-900',
          icon: <Info className="w-5 h-5 text-blue-600 shrink-0" />,
          bar: 'bg-blue-600'
        };
    }
  };

  const theme = getTheme();

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: 10 }}
      layout
      className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-lg ${theme.bg} overflow-hidden relative`}
      id={`toast-${toast.id}`}
    >
      <div className="mt-0.5">{theme.icon}</div>
      <div className="flex-1 text-sm font-medium pr-4 leading-relaxed">{toast.message}</div>
      <button
        onClick={() => onDismiss(toast.id)}
        className="text-gray-400 hover:text-gray-600 transition-colors p-0.5 hover:bg-gray-100 rounded-lg shrink-0"
        aria-label="Tutup"
        id={`toast-close-${toast.id}`}
      >
        <X className="w-4 h-4" />
      </button>
      
      {/* Self-dismissing visual progress bar */}
      <motion.div
        initial={{ width: '100%' }}
        animate={{ width: '0%' }}
        transition={{ duration: (toast.duration || 4000) / 1000, ease: 'linear' }}
        className={`absolute bottom-0 left-0 h-1 ${theme.bar}`}
      />
    </motion.div>
  );
};
