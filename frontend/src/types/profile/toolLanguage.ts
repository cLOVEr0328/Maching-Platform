export interface SkillItemType {
  id: string;
  name: string;
  level: "初級" | "中級" | "上級" | "エキスパート";
  years: string;
  notes?: string;
}

// Additional types for lancer profile
export interface ToolLanguageType {
  languages: SkillItemType[];
  tools: SkillItemType[];
}
