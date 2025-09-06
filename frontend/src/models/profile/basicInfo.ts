import { BasicInfoType } from "../../types/profile/basicInfo";

export class BasicInfoModel {
  private data: BasicInfoType;
  constructor(initialData: Partial<BasicInfoType> = {}) {
    this.data = {
      avatar: "",
      firstName: "",
      lastName: "",
      displayName: "",
      gender: "",
      postalCode: "",
      address: "",
      phone: "",
      language: [],
      occupation: "",
      businessArea: [],
      appealWord: "",
      selfIntroduction: "",
      ...initialData,
    };
  }

  getData(): BasicInfoType {
    return { ...this.data };
  }

  getFullName(): string {
    return `${this.data.firstName} ${this.data.lastName}`.trim();
  }

  getDisplayName(): string {
    return this.data.displayName || this.getFullName();
  }

  updateField<K extends keyof BasicInfoType>(
    field: K,
    value: BasicInfoType[K]
  ): void {
    this.data = {
      ...this.data,
      [field]: value,
    };
  }

  updateBasicInfo(data: Partial<BasicInfoType>): void {
    this.data = {
      ...this.data,
      ...data,
    };
  }

  addBusinessArea(area: string): void {
    if (!this.data.businessArea?.includes(area)) {
      this.data.businessArea?.push(area);
    }
  }

  removeBusinessArea(area: string): void {
    this.data.businessArea = this.data.businessArea?.filter((b) => b !== area);
  }

  addLanguage(language: string): void {
    if (!this.data.language?.includes(language)) {
      this.data.language?.push(language);
    }
  }

  removeLanguage(language: string): void {
    this.data.language = this.data.language?.filter((l) => l !== language);
  }

  validate(): { isValid: boolean; errors: Record<string, string[]> } {
    const errors: Record<string, string[]> = {};

    if (!this.data.firstName.trim()) {
      errors.firstName = ["First name is required"];
    }

    if (!this.data.lastName.trim()) {
      errors.lastName = ["Last name is required"];
    }

    if (this.data.appealWord && this.data.appealWord.length > 50) {
      errors.appealWord = ["Appeal word must be 50 characters or less"];
    }

    if (
      this.data.selfIntroduction &&
      this.data.selfIntroduction.length > 1000
    ) {
      errors.selfIntroduction = [
        "Self introduction must be 1000 characters or less",
      ];
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  toJSON(): BasicInfoType {
    return { ...this.data };
  }

  fromJSON(data: BasicInfoType): void {
    this.data = { ...data };
  }
}
