import React from "react";

interface InputProps<T = string> {
  type?:
    | "text"
    | "email"
    | "password"
    | "number"
    | "tel"
    | "url"
    | "date"
    | "file";
  id?: string;
  name?: string;
  value?: T;
  placeholder?: string;
  label?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  accept?: string;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  className?: string;
  maxLength?: number;
  min?: string | number;
  max?: string | number;
}

const Input = <T extends string | number = string>({
  type = "text",
  id,
  name,
  value,
  placeholder,
  label,
  error,
  required = false,
  disabled = false,
  icon,
  iconPosition = "left",
  onChange,
  onBlur,
  className = "",
  maxLength,
  min,
  max,
  accept,
}: InputProps<T>) => {
  const baseClasses =
    "w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-red-300 focus:border-red-400 transition-all duration-300 bg-white/80 backdrop-blur-sm";
  const errorClasses = error
    ? "border-red-500 bg-red-50/50"
    : "border-red-200 hover:border-red-300";
  const disabledClasses = disabled
    ? "opacity-50 cursor-not-allowed bg-gray-100"
    : "";

  // Add padding for icon
  const iconPaddingClasses = icon
    ? iconPosition === "left"
      ? "pl-10"
      : "pr-10"
    : "";

  return (
    <div className="flex flex-col space-y-1">
      {label && (
        <label
          htmlFor={id}
          className="flex items-center text-sm font-semibold text-gray-800 tracking-wide"
        >
          {label}
          {required && <span className="text-red-600 ml-1 font-bold">*</span>}
        </label>
      )}
      <div className="relative flex flex-row">
        {icon && iconPosition === "left" && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <div className="text-gray-400">{icon}</div>
          </div>
        )}
        <input
          type={type}
          id={id}
          name={name}
          value={value}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          onChange={onChange}
          onBlur={onBlur}
          maxLength={maxLength}
          min={min}
          max={max}
          accept={accept}
          className={`${baseClasses} ${errorClasses} ${disabledClasses} ${iconPaddingClasses} ${className}`}
          style={{
            boxShadow: "0 2px 8px rgba(220, 38, 38, 0.1)",
          }}
        />
        {icon && iconPosition === "right" && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <div className="text-gray-400">{icon}</div>
          </div>
        )}
      </div>
      {error && (
        <p className="text-sm text-red-600 font-medium bg-red-50 p-2 rounded-lg border border-red-200">
          {error}
        </p>
      )}
    </div>
  );
};

export default Input;
