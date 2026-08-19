import React from 'react';
import { AlertTriangle, Power, Trash2, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: React.ReactNode;
  confirmText: string;
  type: 'delete' | 'deactivate' | 'reactivate';
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText,
  type,
}) => {
  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'delete':
        return <Trash2 className="w-5 h-5 text-rose-400" />;
      case 'deactivate':
        return <Power className="w-5 h-5 text-amber-400" />;
      case 'reactivate':
        return <Power className="w-5 h-5 text-emerald-400" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-amber-400" />;
    }
  };

  const getButtonClass = () => {
    switch (type) {
      case 'delete':
        return 'bg-rose-600 hover:bg-rose-500 text-white shadow-xs';
      case 'deactivate':
        return 'bg-amber-600 hover:bg-amber-500 text-white shadow-xs';
      case 'reactivate':
        return 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs';
      default:
        return 'bg-zinc-100 hover:bg-white text-zinc-950 shadow-xs';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl text-zinc-100 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-950/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-zinc-800/80 border border-zinc-700/60">
              {getIcon()}
            </div>
            <h3 className="text-sm font-medium text-zinc-100">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 text-xs text-zinc-300 space-y-3">
          <p className="leading-relaxed">{description}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 p-4 border-t border-zinc-800 bg-zinc-950/40">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-200 bg-zinc-900 hover:bg-zinc-800 rounded-xl border border-zinc-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 text-xs font-medium rounded-xl transition-all cursor-pointer ${getButtonClass()}`}
          >
            {confirmText}
          </button>
        </div>

      </div>
    </div>
  );
};
