import {
  JobWithYearsType,
  WorkExperienceType,
  WorkHistoryType,
} from "../../types/profile/workHistory";

export class WorkHistoryModel {
  private experienced: JobWithYearsType[] = [];
  private companyExperiences: WorkExperienceType[] = [];

  constructor(initialData: Partial<WorkHistoryType> = {}) {
    this.experienced = [...(initialData.experiencedOccupations || [])];
    this.companyExperiences = [...(initialData.companyExperiences || [])];
  }

  getData(): WorkHistoryType {
    return {
      experiencedOccupations: [...this.experienced],
      companyExperiences: [...this.companyExperiences],
    };
  }

  listExperienced(): JobWithYearsType[] {
    return [...this.experienced];
  }

  setExperienced(list: JobWithYearsType[]): void {
    this.experienced = [...list];
  }

  addExperienced(job: string, years: string): JobWithYearsType {
    const item: JobWithYearsType = { job, years };
    this.experienced.push(item);
    return item;
  }

  removeExperiencedByIndex(index: number): void {
    this.experienced = this.experienced.filter((_, i) => i !== index);
  }

  listCompanyExperiences(): WorkExperienceType[] {
    return [...this.companyExperiences];
  }

  addCompanyExperience(
    exp: Omit<WorkExperienceType, "id">
  ): WorkExperienceType {
    const created: WorkExperienceType = { id: this.generateId(), ...exp };
    this.companyExperiences.push(created);
    return created;
  }

  updateCompanyExperience(
    id: string,
    field: keyof WorkExperienceType,
    value: string | boolean | string[]
  ): void {
    this.companyExperiences = this.companyExperiences.map((experience) => {
      if (experience.id !== id) return experience;

      // Narrow by field to ensure correct value type
      if (field === "isFreelancer" || field === "isOngoing") {
        if (typeof value === "boolean") {
          return { ...experience, [field]: value } as WorkExperienceType;
        }
        return experience;
      }

      if (
        field === "department" ||
        field === "startYear" ||
        field === "startMonth" ||
        field === "endYear" ||
        field === "endMonth" ||
        field === "position" ||
        field === "description"
      ) {
        if (typeof value === "string") {
          return { ...experience, [field]: value } as WorkExperienceType;
        }
        return experience;
      }

      if (field === "jobTypes") {
        if (Array.isArray(value)) {
          return { ...experience, jobTypes: value } as WorkExperienceType;
        }
        return experience;
      }

      return experience;
    });
  }

  removeCompanyExperience(id: string): void {
    this.companyExperiences = this.companyExperiences.filter(
      (e) => e.id !== id
    );
  }

  validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.experienced.length === 0 && this.companyExperiences.length === 0) {
      errors.push("At least one work experience is recommended");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }
}
