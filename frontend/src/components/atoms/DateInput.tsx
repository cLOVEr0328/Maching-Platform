import React from "react";

interface DateInputProps {
  label?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
  showCurrentData?: boolean;
}

const DateInput = ({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error,
  className = "",
  showCurrentData = true,
}: DateInputProps) => {
  const hasValue = value && value.trim() !== "";

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });
  };

  return (
    <div className={`flex flex-col space-y-3 ${className}`}>
      {label && (
        <div className="flex flex-row items-center justify-between">
          <label className="flex items-center text-sm font-semibold text-gray-800 tracking-wide">
            {label}
            {required && <span className="text-red-600 ml-1 font-bold">*</span>}
          </label>
          {showCurrentData && hasValue && (
            <div className="flex flex-row items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-red-700 bg-red-50 px-3 py-1 rounded-full border border-red-200 font-medium">
                設定済み
              </span>
            </div>
          )}
        </div>
      )}

      {showCurrentData && hasValue && (
        <div className="flex flex-row items-center text-sm text-gray-700 bg-gradient-to-r from-red-50 to-amber-50 p-3 rounded-lg border border-red-100 shadow-sm">
          <span className="font-semibold text-gray-800">現在の値: </span>
          <span className="font-medium text-red-700 ml-1">
            {formatDate(value)}
          </span>
        </div>
      )}

      <input
        type="date"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className={`w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-red-300 focus:border-red-400 transition-all duration-300 bg-white/80 backdrop-blur-sm ${
          error
            ? "border-red-500 bg-red-50/50"
            : "border-red-200 hover:border-red-300"
        } ${
          disabled ? "opacity-50 cursor-not-allowed bg-gray-100" : ""
        } ${className}`}
        style={{
          boxShadow: "0 2px 8px rgba(220, 38, 38, 0.1)",
        }}
      />

      {error && (
        <p className="text-sm text-red-600 font-medium bg-red-50 p-2 rounded-lg border border-red-200">
          {error}
        </p>
      )}
    </div>
  );
};

export default DateInput;
