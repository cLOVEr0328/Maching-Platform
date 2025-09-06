import { SkillItemType } from "../../types/profile/toolLanguage";

export class ToolLanguageModel {
  private languages: SkillItemType[] = [];
  private tools: SkillItemType[] = [];

  constructor(
    initialData: { languages?: SkillItemType[]; tools?: SkillItemType[] } = {}
  ) {
    this.languages = [...(initialData.languages || [])];
    this.tools = [...(initialData.tools || [])];
  }

  listLanguages(): SkillItemType[] {
    return [...this.languages];
  }

  listTools(): SkillItemType[] {
    return [...this.tools];
  }

  addLanguage(name: string, years: string = "0"): SkillItemType {
    const item: SkillItemType = {
      id: this.generateId(),
      name: name.trim(),
      level: "中級",
      years,
    };
    this.languages.push(item);
    return item;
  }

  addTool(name: string, years: string = "0"): SkillItemType {
    const item: SkillItemType = {
      id: this.generateId(),
      name: name.trim(),
      level: "中級",
      years,
    };
    this.tools.push(item);
    return item;
  }

  updateLanguage(
    id: string,
    updates: Partial<Omit<SkillItemType, "id" | "name">>
  ): void {
    this.languages = this.languages.map((l) =>
      l.id === id ? { ...l, ...updates } : l
    );
  }

  updateTool(
    id: string,
    updates: Partial<Omit<SkillItemType, "id" | "name">>
  ): void {
    this.tools = this.tools.map((t) =>
      t.id === id ? { ...t, ...updates } : t
    );
  }

  removeLanguage(id: string): void {
    this.languages = this.languages.filter((l) => l.id !== id);
  }

  removeTool(id: string): void {
    this.tools = this.tools.filter((t) => t.id !== id);
  }

  getData(): { languages: SkillItemType[]; tools: SkillItemType[] } {
    return {
      languages: [...this.languages],
      tools: [...this.tools],
    };
  }

  setData(data: {
    languages?: SkillItemType[];
    tools?: SkillItemType[];
  }): void {
    if (data.languages) this.languages = [...data.languages];
    if (data.tools) this.tools = [...data.tools];
  }

  validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.languages.length === 0 && this.tools.length === 0) {
      errors.push("At least one language or tool is recommended");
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
