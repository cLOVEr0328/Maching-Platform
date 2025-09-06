import React from "react";

interface SelectOption<T = string | number> {
  value: T;
  label: string;
}

interface SelectProps<T = string | number>
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "onChange"> {
  options: SelectOption<T>[];
  value: T;
  onChange?: (value: T) => void;
  placeholder?: string;
}

const Select = <T extends string | number = string>({
  options,
  value,
  onChange,
  className = "",
  placeholder,
  disabled,
  ...rest
}: SelectProps<T>) => {
  return (
    <select
      className={`w-full border rounded-md p-2 ${
        disabled ? "bg-gray-100 cursor-not-allowed" : ""
      } ${className}`}
      value={value}
      onChange={(e) => {
        const newValue = e.target.value;
        if (onChange) {
          // Convert to number if the value is numeric, otherwise keep as string
          const convertedValue = isNaN(Number(newValue))
            ? newValue
            : Number(newValue);
          onChange(convertedValue as T);
        }
      }}
      disabled={disabled}
      {...rest}
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((opt) => (
        <option key={String(opt.value)} value={String(opt.value)}>
          {opt.label}
        </option>
      ))}
    </select>
  );
};

export default Select;
