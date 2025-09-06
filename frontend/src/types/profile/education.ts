export interface EducationType {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string; // ISO date string (YYYY-MM-DD)
  endDate: string; // ISO date string (YYYY-MM-DD) or empty for present
  description: string;
}

// Additional types for lancer profile
export interface EducationHistoryType {
  education: EducationType[];
}
