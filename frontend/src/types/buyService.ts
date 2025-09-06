// Buy Service Form Types
export type Industry =
  typeof import("../constants/buyServiceOptions").INDUSTRIES[number];
export type RequestType =
  typeof import("../constants/buyServiceOptions").REQUEST_TYPES[number];
export type UseWebsite =
  typeof import("../constants/buyServiceOptions").USE_WEBSITES[number];
export type RequiredPage =
  typeof import("../constants/buyServiceOptions").REQUIRED_PAGES[number];
export type Color =
  typeof import("../constants/buyServiceOptions").COLORS[number];
export type RequiredSeller =
  typeof import("../constants/buyServiceOptions").REQUIRED_SELLER[number];
export type ProvidedBuyer =
  typeof import("../constants/buyServiceOptions").PROVIDED_BUYER[number];
export type FileFormat =
  typeof import("../constants/buyServiceOptions").FILE_FORMATS[number];

// Buy Service Request Form Data
export interface BuyServiceRequest {
  requestTitle: string;
  requestIndustry: Industry | "";
  requestType: RequestType[];
  useWebsites: UseWebsite[];
  requiredPages: RequiredPage[];
  numPage: number | "";
  targetAge: string;
  targetGender: string;
  color: Color | "";
  requiredSeller: RequiredSeller[];
  providedBuyer: ProvidedBuyer[];
  fileFormat: FileFormat[];
  requestDetail: string;
  requestAttachment: string;
  referenceUrl: string;
  budget: number | "";
  proposalDueDate: string;
  deliveryDate: string;
}

// Step component props
export interface StepProps {
  index: number;
  active: boolean;
  title: string;
  isLast?: boolean;
}

// Form validation result
export interface FormValidation {
  isValid: boolean;
  errors: string[];
}

// File upload state
export interface FileUploadState {
  files: File[];
  isDragOver: boolean;
  error?: string;
}
