import { BasicInfoModel } from "./basicInfo";
import { WorkHistoryModel } from "./workHistory";
import { EducationModel } from "./education";
import { ToolLanguageModel } from "./toolLanguage";
import { OperatingConditionsModel } from "./operatingConditions";
import { ResumeModel } from "./resume";

import type {
  BasicInfoType,
  WorkHistoryType,
  EducationType,
  ToolLanguageType,
  OperatingConditionsType,
  ResumeType,
} from "../../types/profile";

// Composite interface for the complete profile
export interface LancerProfileData {
  basicInfo?: BasicInfoType;
  workHistory?: WorkHistoryType;
  education?: EducationType[];
  toolLanguage?: ToolLanguageType;
  operatingConditions?: OperatingConditionsType;
  resume?: ResumeType;
}

export class LancerProfileModel {
  private basicInfo: BasicInfoModel;
  private workHistory: WorkHistoryModel;
  private education: EducationModel;
  private toolLanguage: ToolLanguageModel;
  private operatingConditions: OperatingConditionsModel;
  private resume: ResumeModel;

  constructor(initialData: LancerProfileData = {}) {
    this.basicInfo = new BasicInfoModel(initialData.basicInfo);
    this.workHistory = new WorkHistoryModel(initialData.workHistory);
    this.education = new EducationModel(initialData.education);
    this.toolLanguage = new ToolLanguageModel(initialData.toolLanguage);
    this.operatingConditions = new OperatingConditionsModel(
      initialData.operatingConditions
    );
    this.resume = new ResumeModel(initialData.resume);
  }

  // Getter methods for individual sections
  getBasicInfo(): BasicInfoModel {
    return this.basicInfo;
  }

  getWorkHistory(): WorkHistoryModel {
    return this.workHistory;
  }

  getEducation(): EducationModel {
    return this.education;
  }

  getToolLanguage(): ToolLanguageModel {
    return this.toolLanguage;
  }

  getOperatingConditions(): OperatingConditionsModel {
    return this.operatingConditions;
  }

  getResume(): ResumeModel {
    return this.resume;
  }

  // Data export methods
  getAllData(): LancerProfileData {
    return {
      basicInfo: this.basicInfo.getData(),
      workHistory: this.workHistory.getData(),
      education: this.education.list(),
      toolLanguage: this.toolLanguage.getData(),
      operatingConditions: this.operatingConditions.getData(),
      resume: this.resume.getData(),
    };
  }

  // Validation methods
  validateAll(): { isValid: boolean; errors: Record<string, string[]> } {
    const basicInfoValidation = this.basicInfo.validate();
    const workHistoryValidation = this.workHistory.validate();
    const educationValidation = this.education.validate();
    const toolLanguageValidation = this.toolLanguage.validate();
    const operatingConditionsValidation = this.operatingConditions.validate();
    const resumeValidation = this.resume.validate();

    const errors: Record<string, string[]> = {};

    if (!basicInfoValidation.isValid) {
      // Convert Record<string, string[]> to string[] by flattening all error messages
      const basicInfoErrors: string[] = [];
      Object.values(basicInfoValidation.errors).forEach((errorArray) => {
        basicInfoErrors.push(...errorArray);
      });
      errors.basicInfo = basicInfoErrors;
    }

    if (!workHistoryValidation.isValid) {
      errors.workHistory = workHistoryValidation.errors;
    }

    if (!educationValidation.isValid) {
      errors.education = educationValidation.errors;
    }

    if (!toolLanguageValidation.isValid) {
      errors.toolLanguage = toolLanguageValidation.errors;
    }

    if (!operatingConditionsValidation.isValid) {
      errors.operatingConditions = operatingConditionsValidation.errors;
    }

    if (!resumeValidation.isValid) {
      errors.resume = resumeValidation.errors;
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  // Convenience methods
  getFullName(): string {
    return this.basicInfo.getFullName();
  }

  getDisplayName(): string {
    return this.basicInfo.getDisplayName();
  }

  getAvatarUrl(): string {
    const data = this.basicInfo.getData();
    const avatar = data.avatar || "";

    // If avatar is default_avatar.png, return the local frontend path
    if (avatar === "default_avatar.png") {
      return "/img/avatar/default-avatar.png";
    }

    return avatar || "/img/avatar/default-avatar.png";
  }

  // Section completion check methods
  hasBasicInfo(): boolean {
    const data = this.basicInfo.getData();
    return !!(data.firstName && data.lastName && data.displayName);
  }

  hasWorkHistory(): boolean {
    const data = this.workHistory.getData();
    return !!(
      data.experiencedOccupations.length || data.companyExperiences.length
    );
  }

  hasEducation(): boolean {
    return this.education.list().length > 0;
  }

  hasToolLanguage(): boolean {
    const data = this.toolLanguage.getData();
    return !!(data.languages.length || data.tools.length);
  }

  hasOperatingConditions(): boolean {
    const data = this.operatingConditions.getData();
    return data.operatingConditions.length > 0;
  }

  hasResume(): boolean {
    return this.resume.hasAnyDocument();
  }

  // Progress calculation
  getCompletionPercentage(): number {
    const sections = [
      this.hasBasicInfo(),
      this.hasWorkHistory(),
      this.hasEducation(),
      this.hasToolLanguage(),
      this.hasOperatingConditions(),
      this.hasResume(),
    ];

    const completedSections = sections.filter(Boolean).length;
    return Math.round((completedSections / sections.length) * 100);
  }

  // Update methods for individual sections
  updateBasicInfo(data: Partial<BasicInfoType>): void {
    this.basicInfo.updateBasicInfo(data);
  }

  updateWorkHistory(data: Partial<WorkHistoryType>): void {
    // Create a new WorkHistoryModel instance with the updated data
    this.workHistory = new WorkHistoryModel(data);
  }

  updateEducation(education: EducationType[]): void {
    this.education = new EducationModel(education);
  }

  updateToolLanguage(data: Partial<ToolLanguageType>): void {
    this.toolLanguage = new ToolLanguageModel(data);
  }

  updateOperatingConditions(data: Partial<OperatingConditionsType>): void {
    this.operatingConditions = new OperatingConditionsModel(data);
  }

  updateResume(data: Partial<ResumeType>): void {
    this.resume.updateResume(data);
  }

  // JSON serialization
  toJSON(): LancerProfileData {
    return this.getAllData();
  }

  fromJSON(data: LancerProfileData): void {
    if (data.basicInfo) this.basicInfo = new BasicInfoModel(data.basicInfo);
    if (data.workHistory)
      this.workHistory = new WorkHistoryModel(data.workHistory);
    if (data.education) this.education = new EducationModel(data.education);
    if (data.toolLanguage)
      this.toolLanguage = new ToolLanguageModel(data.toolLanguage);
    if (data.operatingConditions)
      this.operatingConditions = new OperatingConditionsModel(
        data.operatingConditions
      );
    if (data.resume) this.resume = new ResumeModel(data.resume);
  }
}
