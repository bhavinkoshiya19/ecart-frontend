import { Check, X, CircleAlert } from 'lucide-react';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { dismissToast } from '../redux/slices/toastSlice.js';

function Toast({ toast }) {
  const dispatch = useDispatch();
  useEffect(() => {
    const timer = window.setTimeout(() => dispatch(dismissToast(toast.id)), 3600);
    return () => window.clearTimeout(timer);
  }, [dispatch, toast.id]);

  return (
    <div className={`toast toast-${toast.type}`} role="status">
      {toast.type === 'error' ? <CircleAlert size={18} /> : <Check size={18} />}
      <span>{toast.message}</span>
      <button aria-label="Dismiss notification" onClick={() => dispatch(dismissToast(toast.id))}><X size={16} /></button>
    </div>
  );
}

export default function ToastViewport() {
  const toasts = useSelector((state) => state.toast.items);
  return <div className="toast-viewport">{toasts.map((toast) => <Toast key={toast.id} toast={toast} />)}</div>;
}
