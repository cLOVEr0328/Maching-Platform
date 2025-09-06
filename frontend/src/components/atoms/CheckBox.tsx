import React from "react";

interface CheckBoxProps {
  id?: string;
  name?: string;
  checked?: boolean;
  label?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}

const CheckBox: React.FC<CheckBoxProps> = ({
  id,
  name,
  checked = false,
  label,
  error,
  required = false,
  disabled = false,
  onChange,
  className = "",
}) => {
  return (
    <div
      className={`flex items-center cursor-pointer flex-row space-x-2 ${className}`}
    >
      <input
        type="checkbox"
        id={id}
        name={name}
        checked={checked}
        required={required}
        disabled={disabled}
        onChange={onChange}
        className="mt-0.5 h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
      />
      {label && (
        <label htmlFor={id} className="text-sm text-gray-700 cursor-pointer">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
};

export default CheckBox;
