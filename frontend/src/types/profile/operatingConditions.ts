import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://192.168.137.84:4000";

export type WorkingDaysPerWeek = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type DailyOperatingHours = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type OperatingHoursPreferenceStringArray = string[];

export type WorkplacePreference = "完全リモート" | "部分リモート" | "完全出社";

export interface OperatingCost {
  hourlyRate?: number; // yen/hour as number
  monthlyPrice?: number; // yen/month as number
}

export interface OperatingConditionItem {
  workingDaysPerWeek: WorkingDaysPerWeek | 0;
  dailyOperatingHours: DailyOperatingHours | 0;
  operatingCost: OperatingCost; // Either hourly or monthly required (enforced in UI)
  operatingHoursPreference: OperatingHoursPreferenceStringArray;
  workplacePreference: WorkplacePreference | "";
}

export interface OperatingConditionsData {
  operatingConditions: OperatingConditionItem[];
}

// Type aliases for backward compatibility
export type OperatingConditionsType = OperatingConditionsData;
export type OperatingCostType = OperatingCost;
export type OperatingHoursPreferenceType = OperatingHoursPreferenceStringArray;

interface OperatingConditionsState {
  data: OperatingConditionsData;
  loading: boolean;
  error: string | null;
}

const initialState: OperatingConditionsState = {
  data: {
    operatingConditions: [],
  },
  loading: false,
  error: null,
};

const extractErrorMessage = (err: unknown): string => {
  if (typeof err === "string") return err;
  if (
    typeof err === "object" &&
    err !== null &&
    "response" in err &&
    typeof (err as { response?: unknown }).response === "object" &&
    (err as { response?: unknown }).response !== null
  ) {
    const response = (err as { response?: { data?: unknown } }).response;
    const data = response?.data as
      | { message?: unknown; error?: unknown }
      | undefined;
    const message =
      (typeof data?.message === "string" && data?.message) ||
      (typeof data?.error === "string" && data?.error);
    if (message) return message;
  }
  if (err instanceof Error) return err.message;
  try {
    return JSON.stringify(err);
  } catch {
    return "Unknown error";
  }
};

export const getOperatingConditions = createAsyncThunk(
  "operating/get",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No authentication token");
      const res = await axios.get(`${API_BASE_URL}/api/profile/operating`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data as OperatingConditionsData;
    } catch (e: unknown) {
      return rejectWithValue(extractErrorMessage(e));
    }
  }
);

export const saveOperatingConditions = createAsyncThunk(
  "operating/save",
  async (data: OperatingConditionsData, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return rejectWithValue("No authentication token found");

      const res = await axios.post(
        `${API_BASE_URL}/api/profile/operating`,
        data,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return res.data as OperatingConditionsData;
    } catch (e: unknown) {
      return rejectWithValue(extractErrorMessage(e));
    }
  }
);

const slice = createSlice({
  name: "operatingConditions",
  initialState,
  reducers: {
    addOperatingCondition: (
      state,
      action: PayloadAction<OperatingConditionItem>
    ) => {
      state.data.operatingConditions.push(action.payload);
    },
    updateOperatingCondition: (
      state,
      action: PayloadAction<{
        index: number;
        updates: Partial<OperatingConditionItem>;
      }>
    ) => {
      const { index, updates } = action.payload;
      if (index >= 0 && index < state.data.operatingConditions.length) {
        state.data.operatingConditions[index] = {
          ...state.data.operatingConditions[index],
          ...updates,
        };
      }
    },
    removeOperatingCondition: (state, action: PayloadAction<number>) => {
      const index = action.payload;
      if (index >= 0 && index < state.data.operatingConditions.length) {
        state.data.operatingConditions.splice(index, 1);
      }
    },
    setOperatingConditions: (
      state,
      action: PayloadAction<OperatingConditionItem[]>
    ) => {
      state.data.operatingConditions = action.payload;
    },
    initializeData: (state, action: PayloadAction<OperatingConditionsData>) => {
      state.data = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getOperatingConditions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getOperatingConditions.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.error = null;
      })
      .addCase(getOperatingConditions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(saveOperatingConditions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveOperatingConditions.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.error = null;
      })
      .addCase(saveOperatingConditions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  addOperatingCondition,
  updateOperatingCondition,
  removeOperatingCondition,
  setOperatingConditions,
  initializeData,
  clearError,
} = slice.actions;

export default slice.reducer;
