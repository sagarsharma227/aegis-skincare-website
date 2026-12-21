import React from 'react';
import { Check, X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 right-4 sm:right-6 z-50 aegis-toast-enter"
    >
      <div className="bg-[#181A19] text-[#F7F5F0] border border-[#363C35] px-4 py-3 rounded-[4px] shadow-xl flex items-center gap-3 text-xs font-mono-spec">
        <div className="w-5 h-5 rounded-[3px] bg-[#314026] text-[#F7F5F0] flex items-center justify-center shrink-0">
          <Check className="w-3 h-3" aria-hidden="true" />
        </div>
        <span className="font-medium">{message}</span>
        <button
          type="button"
          onClick={onClose}
          className="text-[#9CAF88] hover:text-[#F7F5F0] p-1 ml-2 cursor-pointer"
          aria-label="Dismiss notification"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
