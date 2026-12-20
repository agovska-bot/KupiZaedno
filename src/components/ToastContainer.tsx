import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2.5 sm:max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" />
          ) : toast.tone === 'warning' ? (
            <AlertTriangle className="w-5 h-5 text-[#E86A4A] shrink-0" />
          ) : (
            <Info className="w-5 h-5 text-[#3B82F6] shrink-0" />
          );

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 bg-[#1B3B5C] text-white px-4 py-3 rounded-xl shadow-lg shadow-slate-900/15 border border-white/10 transition-all duration-200"
          >
            {icon}
            <p className="text-sm font-medium leading-snug flex-1">{toast.text}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-white/70 hover:text-white p-0.5 rounded-lg transition-colors"
              aria-label="Затвори известување"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
