export interface BasicInfoType {
  avatar?: string;
  firstName: string;
  lastName: string;
  displayName: string;
  gender: "男性" | "女性" | "その他" | string;
  postalCode: string;
  address: string;
  phone: string;
  language?: string[];
  occupation?: string;
  businessArea?: string[];
  appealWord?: string;
  selfIntroduction?: string;
}

export interface BusinessAreaType {
  id: string;
  name: string;
  category: string;
}

export interface LanguageType {
  code: string;
  name: string;
  proficiency: "basic" | "conversational" | "fluent" | "native";
}

export interface FormFieldType {
  name: string;
  label: string;
  type:
    | "text"
    | "email"
    | "password"
    | "number"
    | "tel"
    | "url"
    | "date"
    | "textarea"
    | "select"
    | "checkbox"
    | "file";
  required?: boolean;
  placeholder?: string;
  options?: string[];
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    custom?: (value: string | number | boolean) => string | null;
  };
}

export interface BasicInfoUpdateType {
  field: keyof BasicInfoType;
  value: string | string[];
  section: string;
}

export interface BasicInfoValidationType {
  isValid: boolean;
  errors: Record<string, string[]>;
  warnings: Record<string, string[]>;
}

export interface BasicInfoSaveRequestType {
  BasicInfoType: BasicInfoType;
  userId: string;
  timestamp: Date;
}

export interface BasicInfoSaveResponseType {
  success: boolean;
  message: string;
  updatedAt: Date;
  errors?: Record<string, string[]>;
}

export type BasicInfoFieldValue = string | string[];

// Additional types for lancer profile
export interface ExperiencedOccupationType {
  job: string;
  years: string;
}
