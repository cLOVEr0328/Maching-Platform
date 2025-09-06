// Lancer Profile Types - Main composition file
// This file imports and composes types from specific domain files to avoid duplication

import type { BasicInfoType, ExperiencedOccupationType } from "./basicInfo";
import type { EducationType } from "./education";
import type { WorkExperienceType, JobWithYearsType } from "./workHistory";
import type { SkillItemType } from "./toolLanguage";
import type { OperatingConditionsType } from "./operatingConditions";
import type { ResumeType } from "./resume";

// Main Lancer Profile interface that composes all profile sections
export interface LancerProfile {
  // Basic info
  avatar?: string;
  firstName: string;
  lastName: string;
  displayName: string;
  gender: string;
  postalCode: string;
  address: string;
  phone: string;
  language?: string[];
  occupation?: string;
  businessArea?: string[];
  appealWord?: string;
  selfIntroduction?: string;

  // Experience
  experiencedOccupations?: JobWithYearsType[];
  companyExperiences?: WorkExperienceType[];

  // Education
  education?: EducationType[];

  // Tools and Languages
  languages?: SkillItemType[];
  tools?: SkillItemType[];

  // Operating conditions
  operatingConditions?: OperatingConditionsType;

  // Resume and skill sheet
  resumeUrl?: string;
  skillSheetUrl?: string;

  // Timestamps
  createdAt?: string;
  updatedAt?: string;
}

// Re-export specific types for convenience
export type {
  BasicInfoType,
  ExperiencedOccupationType,
  EducationType,
  WorkExperienceType,
  JobWithYearsType,
  SkillItemType,
  OperatingConditionsType,
  ResumeType,
};

// Legacy type aliases for backward compatibility
export type ExperiencedOccupation = JobWithYearsType;
export type CompanyExperience = WorkExperienceType;
export type Education = EducationType;
export type Language = SkillItemType;
export type Tool = SkillItemType;
export type OperatingConditions = OperatingConditionsType;
export type OperatingCost = import("./operatingConditions").OperatingCostType;
export type OperatingHoursPreference =
  import("./operatingConditions").OperatingHoursPreferenceType;
