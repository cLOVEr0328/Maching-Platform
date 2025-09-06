import {
  OperatingConditionItem,
  OperatingConditionsData,
} from "../../types/profile/operatingConditions";

export class OperatingConditionsModel {
  private data: OperatingConditionsData;

  constructor(initialData: Partial<OperatingConditionsData> = {}) {
    this.data = {
      operatingConditions: [],
      ...initialData,
    };
  }

  getData(): OperatingConditionsData {
    return { ...this.data };
  }

  getOperatingConditions(): OperatingConditionItem[] {
    return [...this.data.operatingConditions];
  }

  addOperatingCondition(condition: OperatingConditionItem): void {
    this.data.operatingConditions.push(condition);
  }

  updateOperatingCondition(
    index: number,
    updates: Partial<OperatingConditionItem>
  ): void {
    if (index >= 0 && index < this.data.operatingConditions.length) {
      this.data.operatingConditions[index] = {
        ...this.data.operatingConditions[index],
        ...updates,
      };
    }
  }

  removeOperatingCondition(index: number): void {
    if (index >= 0 && index < this.data.operatingConditions.length) {
      this.data.operatingConditions.splice(index, 1);
    }
  }

  setOperatingConditions(conditions: OperatingConditionItem[]): void {
    this.data.operatingConditions = [...conditions];
  }

  validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.data.operatingConditions.length === 0) {
      errors.push("At least one operating condition is required");
    }

    this.data.operatingConditions.forEach((condition, index) => {
      if (condition.workingDaysPerWeek === 0) {
        errors.push(
          `Operating condition ${index + 1}: Working days per week is required`
        );
      }
      if (condition.dailyOperatingHours === 0) {
        errors.push(
          `Operating condition ${index + 1}: Daily operating hours is required`
        );
      }
      if (
        !condition.operatingCost.hourlyRate &&
        !condition.operatingCost.monthlyPrice
      ) {
        errors.push(
          `Operating condition ${
            index + 1
          }: Either hourly rate or monthly price is required`
        );
      }
      if (!condition.workplacePreference) {
        errors.push(
          `Operating condition ${index + 1}: Workplace preference is required`
        );
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  toJSON(): OperatingConditionsData {
    return { ...this.data };
  }

  fromJSON(data: OperatingConditionsData): void {
    this.data = { ...data };
  }
}
