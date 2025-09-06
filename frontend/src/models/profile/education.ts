import {
  EducationType,
  EducationHistoryType,
} from "../../types/profile/education";

export class EducationModel {
  private items: EducationType[] = [];

  constructor(initial: EducationType[] = []) {
    this.items = [...initial];
  }

  getData(): EducationHistoryType {
    return { education: [...this.items] };
  }

  list(): EducationType[] {
    return [...this.items];
  }

  add(education: Omit<EducationType, "id">): EducationType {
    const created: EducationType = { id: this.generateId(), ...education };
    this.items.push(created);
    return created;
  }

  update(id: string, updates: Partial<Omit<EducationType, "id">>): void {
    this.items = this.items.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    );
  }

  remove(id: string): void {
    this.items = this.items.filter((e) => e.id !== id);
  }

  validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.items.length === 0) {
      errors.push("At least one education entry is recommended");
    }

    this.items.forEach((item, index) => {
      if (!item.institution.trim()) {
        errors.push(`Education ${index + 1}: Institution is required`);
      }
      if (!item.degree.trim()) {
        errors.push(`Education ${index + 1}: Degree is required`);
      }
      if (!item.field.trim()) {
        errors.push(`Education ${index + 1}: Field of study is required`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }
}
