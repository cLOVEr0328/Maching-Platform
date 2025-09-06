import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { RootState } from "../store/store";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://192.168.137.84:4000";

// Types
export interface JobWithYears {
  job: string;
  years: string;
}

export interface WorkExperience {
  isFreelancer: boolean;
  department: string;
  startYear: string;
  startMonth: string;
  endYear: string;
  endMonth: string;
  isOngoing: boolean;
  position: string;
  description: string;
}

export interface ExperienceData {
  experiencedOccupations: JobWithYears[];
  companyExperiences: WorkExperience[];
}

// Type for updating company experience fields
export type WorkExperienceFieldValue = string | boolean;

export interface UpdateCompanyExperiencePayload {
  index: number;
  field: keyof WorkExperience;
  value: WorkExperienceFieldValue;
}

interface ExperienceState {
  data: ExperienceData;
  originalData: ExperienceData;
  hasChanges: boolean;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: ExperienceState = {
  data: {
    experiencedOccupations: [],
    companyExperiences: [],
  },
  originalData: {
    experiencedOccupations: [],
    companyExperiences: [],
  },
  hasChanges: false,
  status: "idle",
  error: null,
};

// Helper function to get userId from localStorage
const getUserIdFromStorage = (): string => {
  try {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      throw new Error("No user data found");
    }
    const user = JSON.parse(userStr);
    if (!user.id) {
      throw new Error("No user ID found");
    }
    return user.id;
  } catch (error) {
    console.error("Failed to get user ID from storage", error);
    throw new Error("Failed to get user ID from storage");
  }
};

// Async thunks
export const getExperience = createAsyncThunk<
  ExperienceData,
  void,
  { rejectValue: string; state: RootState }
>("experience/get", async (_, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      return rejectWithValue("No authentication token found");
    }

    const userId = getUserIdFromStorage();

    const response = await axios.get<ExperienceData>(
      `${API_BASE_URL}/api/profile/experience/${userId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        withCredentials: false,
      }
    );

    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        const data = error.response.data as
          | { message?: string; error?: string }
          | string;
        const message =
          typeof data === "string"
            ? data
            : data?.message || data?.error || "Failed to load experience data";
        return rejectWithValue(message);
      }
      if (error.request) {
        return rejectWithValue("Network error. Please check your connection.");
      }
    }
    return rejectWithValue("Failed to load experience data. Please try again.");
  }
});

export const saveExperience = createAsyncThunk<
  ExperienceData,
  ExperienceData,
  { rejectValue: string; state: RootState }
>("experience/save", async (data, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      return rejectWithValue("No authentication token found");
    }

    const userId = getUserIdFromStorage();

    const response = await axios.post<ExperienceData>(
      `${API_BASE_URL}/api/profile/experience`,
      { ...data, userId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        withCredentials: false,
      }
    );

    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        const data = error.response.data as
          | { message?: string; error?: string }
          | string;
        const message =
          typeof data === "string"
            ? data
            : data?.message || data?.error || "Failed to save experience data";
        return rejectWithValue(message);
      }
      if (error.request) {
        return rejectWithValue("Network error. Please check your connection.");
      }
    }
    return rejectWithValue("Failed to save experience data. Please try again.");
  }
});

// Slice
const experienceSlice = createSlice({
  name: "experience",
  initialState,
  reducers: {
    initializeData(state, action: PayloadAction<ExperienceData>) {
      state.data = { ...initialState.data, ...action.payload };
      state.originalData = { ...initialState.data, ...action.payload };
      state.hasChanges = false;
      state.error = null;
    },
    updateExperiencedOccupations(state, action: PayloadAction<JobWithYears[]>) {
      state.data.experiencedOccupations = action.payload;
      state.hasChanges =
        JSON.stringify(state.originalData.experiencedOccupations) !==
        JSON.stringify(action.payload);
    },
    updateCompanyExperiences(state, action: PayloadAction<WorkExperience[]>) {
      state.data.companyExperiences = action.payload;
      state.hasChanges =
        JSON.stringify(state.originalData.companyExperiences) !==
        JSON.stringify(action.payload);
    },
    addCompanyExperience(state, action: PayloadAction<WorkExperience>) {
      state.data.companyExperiences.push(action.payload);
      state.hasChanges = true;
    },
    updateCompanyExperience(
      state,
      action: PayloadAction<UpdateCompanyExperiencePayload>
    ) {
      const { index, field, value } = action.payload;
      if (index >= 0 && index < state.data.companyExperiences.length) {
        (
          state.data.companyExperiences[index] as Record<
            keyof WorkExperience,
            WorkExperienceFieldValue
          >
        )[field] = value;
        state.hasChanges = true;
      }
    },
    deleteCompanyExperience(state, action: PayloadAction<number>) {
      const index = action.payload;
      if (index >= 0 && index < state.data.companyExperiences.length) {
        state.data.companyExperiences.splice(index, 1);
        state.hasChanges = true;
      }
    },
    resetChanges(state) {
      state.data = { ...state.originalData };
      state.hasChanges = false;
      state.error = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get experience
      .addCase(getExperience.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        getExperience.fulfilled,
        (state, action: PayloadAction<ExperienceData>) => {
          state.status = "succeeded";
          state.data = action.payload;
          state.originalData = action.payload;
          state.hasChanges = false;
          state.error = null;
        }
      )
      .addCase(getExperience.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Failed to load experience data";
      })
      // Save experience
      .addCase(saveExperience.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        saveExperience.fulfilled,
        (state, action: PayloadAction<ExperienceData>) => {
          state.status = "succeeded";
          state.data = action.payload;
          state.originalData = action.payload;
          state.hasChanges = false;
          state.error = null;
        }
      )
      .addCase(saveExperience.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Failed to save experience data";
      });
  },
});

// Actions
export const {
  initializeData,
  updateExperiencedOccupations,
  updateCompanyExperiences,
  addCompanyExperience,
  updateCompanyExperience,
  deleteCompanyExperience,
  resetChanges,
  clearError,
} = experienceSlice.actions;

// Selectors
export const selectExperience = (state: RootState) => state.experience;
export const selectExperienceData = (state: RootState) => state.experience.data;
export const selectExperiencedOccupations = (state: RootState) =>
  state.experience.data.experiencedOccupations;
export const selectCompanyExperiences = (state: RootState) =>
  state.experience.data.companyExperiences;
export const selectExperienceHasChanges = (state: RootState) =>
  state.experience.hasChanges;
export const selectExperienceStatus = (state: RootState) =>
  state.experience.status;
export const selectExperienceError = (state: RootState) =>
  state.experience.error;
export const selectIsExperienceLoading = (state: RootState) =>
  state.experience.status === "loading";

export default experienceSlice.reducer;
