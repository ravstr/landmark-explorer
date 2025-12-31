import { useEffect } from "react";

interface ErrorNotificationProps {
  message: string;
  onClose: () => void;
  duration?: number;
}

export default function ErrorNotification({ message, onClose, duration = 5000 }: ErrorNotificationProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-4 py-3 rounded-lg shadow-lg z-50 animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className="flex items-center">
        <i className="material-icons mr-2">error</i>
        <span>{message}</span>
        <button 
          className="ml-4 text-white hover:text-gray-200"
          onClick={onClose}
          aria-label="Close"
        >
          <i className="material-icons text-sm">close</i>
        </button>
      </div>
    </div>
  );
}
