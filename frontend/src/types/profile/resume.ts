export interface ResumeType {
  resume?: string;
  skillSheet?: string;
}

export interface DocumentType {
  id: string;
  name: string;
  url: string;
  type: "resume" | "skillSheet" | "portfolio" | "certificate";
  uploadedAt: Date;
  size: number;
}

// Additional types for resume management
export interface ResumeData {
  resume: string;
  skillSheet: string;
}

export interface DocumentUploadResponse {
  success: boolean;
  url: string;
  filename: string;
  message?: string;
}
