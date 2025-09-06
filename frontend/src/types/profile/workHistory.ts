export interface JobWithYearsType {
  job: string;
  years: string;
}

export interface WorkExperienceType {
  id: string;
  isFreelancer: boolean;
  department: string;
  startYear: string;
  startMonth: string;
  endYear: string;
  endMonth: string;
  isOngoing: boolean;
  position: string;
  description: string;
  jobTypes: string[];
}

// Additional types for lancer profile
export interface WorkHistoryType {
  experiencedOccupations: JobWithYearsType[];
  companyExperiences: WorkExperienceType[];
}
