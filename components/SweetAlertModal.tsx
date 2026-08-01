import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { BatikCloud } from './BatikOrnament';

export interface AlertConfig {
  isOpen: boolean;
  type: 'success' | 'warning' | 'error' | 'confirm';
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

interface SweetAlertModalProps {
  config: AlertConfig;
  onClose: () => void;
}

export const SweetAlertModal: React.FC<SweetAlertModalProps> = ({ config, onClose }) => {
  const getIcon = () => {
    switch (config.type) {
      case 'success':
        return (
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-emerald-50 border-2 border-emerald-500 scale-110">
            <CheckCircle2 className="h-10 w-10 text-emerald-500" />
          </div>
        );
      case 'warning':
        return (
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-amber-50 border-2 border-amber-400 scale-110 animate-bounce">
            <AlertTriangle className="h-10 w-10 text-amber-500" />
          </div>
        );
      case 'error':
        return (
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-50 border-2 border-red-500 scale-110">
            <XCircle className="h-10 w-10 text-red-600" />
          </div>
        );
      default:
        return (
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-50 border-2 border-blue-500 scale-110">
            <Info className="h-10 w-10 text-blue-600" />
          </div>
        );
    }
  };

  const handleConfirm = () => {
    config.onConfirm();
    onClose();
  };

  const handleCancel = () => {
    if (config.onCancel) {
      config.onCancel();
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {config.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto" id="sweet-alert-container">
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={config.type === 'confirm' ? undefined : handleCancel}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden relative border border-amber-300 z-10"
            id="sweet-alert-card"
          >
            {/* Top Sundanese Cloud Accent */}
            <div className="absolute top-0 right-0 p-2 opacity-15">
              <BatikCloud className="w-24 h-12 text-amber-600" />
            </div>

            <div className="p-6 text-center">
              {/* Icon */}
              <div className="mb-5">{getIcon()}</div>

              {/* Title */}
              <h3 className="text-xl font-serif font-bold text-blue-900 mb-2 leading-snug">
                {config.title}
              </h3>

              {/* Message */}
              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                {config.message}
              </p>

              {/* Buttons */}
              <div className="flex gap-3 justify-center">
                {config.type === 'confirm' && (
                  <button
                    onClick={handleCancel}
                    className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 bg-slate-50 hover:bg-slate-100 font-medium text-sm cursor-pointer transition-colors"
                    id="sweet-alert-btn-cancel"
                  >
                    {config.cancelText || 'Batal'}
                  </button>
                )}
                <button
                  onClick={handleConfirm}
                  className="px-6 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-950 text-amber-400 border border-amber-400 font-bold text-sm cursor-pointer transition-all shadow-md hover:scale-[1.02] duration-200"
                  id="sweet-alert-btn-confirm"
                >
                  {config.confirmText || 'OK'}
                </button>
              </div>
            </div>
            
            {/* Fine design touch: small Batik divider line at the bottom */}
            <div className="h-1 bg-amber-500 w-full" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
