import React, { useEffect, useState } from "react";
import { CheckCircle, XCircle, AlertCircle, X } from "lucide-react";

interface ToastProps {
  type: "success" | "error" | "warning" | "info";
  message: string;
  isVisible: boolean;
  onClose: () => void;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({
  type,
  message,
  isVisible,
  onClose,
  duration = 5000,
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (isVisible) {
      console.log(isExiting);
      setShouldRender(true);
      setIsExiting(false);
      // Small delay to ensure DOM is ready for a
      const timer = setTimeout(() => {
        setIsAnimating(true);
      }, 10);
      return () => clearTimeout(timer);
    } else {
      setIsAnimating(false);
      setIsExiting(true);
      // Delay hiding to allow exit animation
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  if (!shouldRender) return null;

  const getIcon = () => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-5 h-5 text-green-300" />;
      case "error":
        return <XCircle className="w-5 h-5 text-red-300" />;
      case "warning":
        return <AlertCircle className="w-5 h-5 text-yellow-300" />;
      case "info":
        return <AlertCircle className="w-5 h-5 text-blue-300" />;
      default:
        return null;
    }
  };

  const getBackgroundColor = () => {
    switch (type) {
      case "success":
        return "bg-green-700 border-green-600";
      case "error":
        return "bg-red-700 border-red-600";
      case "warning":
        return "bg-yellow-700 border-yellow-600";
      case "info":
        return "bg-blue-700 border-blue-600";
      default:
        return "bg-gray-700 border-gray-600";
    }
  };

  const getTextColor = () => {
    switch (type) {
      case "success":
        return "text-green-100";
      case "error":
        return "text-red-100";
      case "warning":
        return "text-yellow-100";
      case "info":
        return "text-blue-100";
      default:
        return "text-gray-100";
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50">
      <div
        className={`
          flex items-center space-x-3 p-4 rounded-lg border shadow-lg max-w-sm
          transform transition-all duration-300 ease-out
          ${getBackgroundColor()}
          ${
            isAnimating
              ? "translate-x-0 opacity-100 scale-100"
              : "translate-x-full opacity-0 scale-95"
          }
          hover:scale-105 hover:shadow-xl
        `}
      >
        <div className="flex-shrink-0 animate-pulse">{getIcon()}</div>
        <p className={`text-sm font-medium ${getTextColor()} flex-1`}>
          {message}
        </p>
        <button
          onClick={onClose}
          className="ml-auto text-gray-300 hover:text-gray-100 transition-colors duration-200 hover:scale-110 flex-shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
