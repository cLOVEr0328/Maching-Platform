import React from "react";

interface TextAreaProps {
  id?: string;
  name?: string;
  value?: string;
  placeholder?: string;
  label?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  rows?: number;
  maxLength?: number;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  className?: string;
  showCharacterCount?: boolean;
}

const TextArea: React.FC<TextAreaProps> = ({
  id,
  name,
  value = "",
  placeholder,
  label,
  error,
  required = false,
  disabled = false,
  rows = 4,
  maxLength,
  onChange,
  onBlur,
  className = "",
  showCharacterCount = false,
}) => {
  const baseClasses =
    "w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 resize-none";
  const errorClasses = error ? "border-red-500" : "border-gray-300";
  const disabledClasses = disabled
    ? "opacity-50 cursor-not-allowed bg-gray-100"
    : "";

  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <textarea
        id={id}
        name={name}
        value={value}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        rows={rows}
        maxLength={maxLength}
        onChange={onChange}
        onBlur={onBlur}
        className={`${baseClasses} ${errorClasses} ${disabledClasses} ${className}`}
      />
      <div className="flex justify-between items-center">
        {error && <p className="text-xs text-red-600">{error}</p>}
        {showCharacterCount && maxLength && (
          <p className="text-xs text-gray-500 ml-auto">
            {value.length}/{maxLength} 文字
          </p>
        )}
      </div>
    </div>
  );
};

export default TextArea;
