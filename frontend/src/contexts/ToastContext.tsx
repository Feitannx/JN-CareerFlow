import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

import { ToastContext, type Toast, type ToastType } from "./ToastContext";

import "./ToastContext.css";

const TOAST_DURATION = 6000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const removeToast = useCallback((id: number) => {
    const timer = timers.current.get(id);

    if (timer !== undefined) {
      clearTimeout(timer);
      timers.current.delete(id);
    }

    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastType, title: string, message?: string) => {
      const id = ++nextId.current;

      setToasts((previous) => [...previous, { id, type, title, message }]);

      const timer = setTimeout(() => {
        removeToast(id);
      }, TOAST_DURATION);

      timers.current.set(id, timer);
    },
    [removeToast],
  );

  useEffect(() => {
    const activeTimers = timers.current;

    return () => {
      activeTimers.forEach((timer) => clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  const getToastIcon = (type: ToastType) => {
    switch (type) {
      case "success":
        return <CheckCircle2 size={25} />;
      case "error":
        return <AlertCircle size={25} />;
      default:
        return <Info size={25} />;
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div className="toast-container" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast-notification ${toast.type}`}
            role={toast.type === "error" ? "alert" : "status"}
          >
            <div className="toast-icon">{getToastIcon(toast.type)}</div>

            <div className="toast-content">
              <strong>{toast.title}</strong>

              {toast.message && <p>{toast.message}</p>}
            </div>

            <button
              type="button"
              className="toast-close"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={19} />
            </button>

            <div className="toast-progress">
              <div className="toast-progress-bar" />
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
