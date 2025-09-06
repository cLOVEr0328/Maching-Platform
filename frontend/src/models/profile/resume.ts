import { ResumeType } from "../../types/profile/resume";

export class ResumeModel {
  private data: ResumeType;

  constructor(
    initialData: Partial<
      ResumeType & { resumeUrl?: string; skillSheetUrl?: string }
    > = {}
  ) {
    // Normalize incoming data to ResumeType shape (resume, skillSheet)
    const normalized: ResumeType = {
      resume:
        (initialData as { resume?: string; resumeUrl?: string }).resume ??
        (initialData as { resumeUrl?: string }).resumeUrl ??
        "",
      skillSheet:
        (initialData as { skillSheet?: string; skillSheetUrl?: string })
          .skillSheet ??
        (initialData as { skillSheetUrl?: string }).skillSheetUrl ??
        "",
    };

    this.data = {
      resume: "",
      skillSheet: "",
      ...normalized,
    };
  }

  getData(): ResumeType {
    return { ...this.data };
  }

  getResumeUrl(): string {
    return this.data.resume || "";
  }

  getSkillSheetUrl(): string {
    return this.data.skillSheet || "";
  }

  setResumeUrl(url: string): void {
    this.data.resume = url;
  }

  setSkillSheetUrl(url: string): void {
    this.data.skillSheet = url;
  }

  updateResume(
    data: Partial<ResumeType & { resumeUrl?: string; skillSheetUrl?: string }>
  ): void {
    // Accept both legacy keys and normalized keys
    const next: Partial<ResumeType> = { ...data } as Partial<ResumeType>;
    if ((data as { resumeUrl?: string }).resumeUrl !== undefined) {
      next.resume = (data as { resumeUrl?: string }).resumeUrl;
    }
    if ((data as { skillSheetUrl?: string }).skillSheetUrl !== undefined) {
      next.skillSheet = (data as { skillSheetUrl?: string }).skillSheetUrl;
    }

    this.data = {
      ...this.data,
      ...next,
    };
  }

  hasResume(): boolean {
    return !!this.data.resume;
  }

  hasSkillSheet(): boolean {
    return !!this.data.skillSheet;
  }

  hasAnyDocument(): boolean {
    return this.hasResume() || this.hasSkillSheet();
  }

  validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Basic validation - at least one document should be present
    if (!this.hasAnyDocument()) {
      errors.push(
        "少なくとも1つのドキュメント（履歴書またはスキルシート）の登録を推奨します"
      );
    }

    // URL validation if URLs are provided
    if (this.data.resume && !this.isValidUrl(this.data.resume)) {
      errors.push("履歴書のURLが正しくありません");
    }

    if (this.data.skillSheet && !this.isValidUrl(this.data.skillSheet)) {
      errors.push("スキルシートのURLが正しくありません");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  toJSON(): ResumeType {
    return { ...this.data };
  }

  fromJSON(
    data: ResumeType & { resumeUrl?: string; skillSheetUrl?: string }
  ): void {
    // Normalize on input as well
    this.data = {
      resume: data.resume ?? data.resumeUrl ?? "",
      skillSheet: data.skillSheet ?? data.skillSheetUrl ?? "",
    };
  }
}
