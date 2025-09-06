export type TabType =
  | "basic-information"
  | "work-history"
  | "educational-background"
  | "tools-and-languages"
  | "skills-and-expertise"
  | "qualifications"
  | "awards"
  | "operating-conditions"
  | "resume";

export interface TabConfig {
  id: TabType;
  label: string;
  icon: React.ReactNode;
  component: React.ComponentType<Record<string, unknown>>;
}
