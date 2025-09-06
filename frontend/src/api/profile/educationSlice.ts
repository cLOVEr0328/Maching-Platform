import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { RootState } from "../store/store";
import { EducationType } from "../../types/profile/education";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://192.168.137.84:4000";

// Types
export interface EducationData {
  education: EducationType[];
}

interface EducationState {
  data: EducationData;
  originalData: EducationData;
  hasChanges: boolean;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: EducationState = {
  data: {
    education: [],
  },
  originalData: {
    education: [],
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
  } catch {
    throw new Error("Failed to get user ID from storage");
  }
};

// Async thunks
export const getEducation = createAsyncThunk<
  EducationData,
  void,
  { rejectValue: string; state: RootState }
>("education/get", async (_, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      return rejectWithValue("No authentication token found");
    }

    const userId = getUserIdFromStorage();

    const response = await axios.get<EducationData>(
      `${API_BASE_URL}/api/profile/education/${userId}`,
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
            : data?.message || data?.error || "Failed to load education data";
        return rejectWithValue(message);
      }
      if (error.request) {
        return rejectWithValue("Network error. Please check your connection.");
      }
    }
    return rejectWithValue("Failed to load education data. Please try again.");
  }
});

export const saveEducation = createAsyncThunk<
  EducationData,
  EducationData,
  { rejectValue: string; state: RootState }
>("education/save", async (data, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      return rejectWithValue("No authentication token found");
    }

    const userId = getUserIdFromStorage();

    const response = await axios.post<EducationData>(
      `${API_BASE_URL}/api/profile/education`,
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
            : data?.message || data?.error || "Failed to save education data";
        return rejectWithValue(message);
      }
      if (error.request) {
        return rejectWithValue("Network error. Please check your connection.");
      }
    }
    return rejectWithValue("Failed to save education data. Please try again.");
  }
});

// Slice
const educationSlice = createSlice({
  name: "education",
  initialState,
  reducers: {
    initializeData(state, action: PayloadAction<EducationData>) {
      state.data = { ...initialState.data, ...action.payload };
      state.originalData = { ...initialState.data, ...action.payload };
      state.hasChanges = false;
      state.error = null;
    },
    updateEducation(state, action: PayloadAction<EducationType[]>) {
      state.data.education = action.payload;
      state.hasChanges =
        JSON.stringify(state.originalData.education) !==
        JSON.stringify(action.payload);
    },
    addEducation(state, action: PayloadAction<EducationType>) {
      state.data.education.push(action.payload);
      state.hasChanges = true;
    },
    updateEducationItem(
      state,
      action: PayloadAction<{
        index: number;
        field: keyof EducationType;
        value: string;
      }>
    ) {
      const { index, field, value } = action.payload;
      if (index >= 0 && index < state.data.education.length) {
        state.data.education[index] = {
          ...state.data.education[index],
          [field]: value,
        } as (typeof state.data.education)[number];
        state.hasChanges = true;
      }
    },
    deleteEducation(state, action: PayloadAction<number>) {
      const index = action.payload;
      if (index >= 0 && index < state.data.education.length) {
        state.data.education.splice(index, 1);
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
      // Get education
      .addCase(getEducation.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        getEducation.fulfilled,
        (state, action: PayloadAction<EducationData>) => {
          state.status = "succeeded";
          state.data = action.payload;
          state.originalData = action.payload;
          state.hasChanges = false;
          state.error = null;
        }
      )
      .addCase(getEducation.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Failed to load education data";
      })
      // Save education
      .addCase(saveEducation.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        saveEducation.fulfilled,
        (state, action: PayloadAction<EducationData>) => {
          state.status = "succeeded";
          state.data = action.payload;
          state.originalData = action.payload;
          state.hasChanges = false;
          state.error = null;
        }
      )
      .addCase(saveEducation.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Failed to save education data";
      });
  },
});

// Actions
export const {
  initializeData,
  updateEducation,
  addEducation,
  updateEducationItem,
  deleteEducation,
  resetChanges,
  clearError,
} = educationSlice.actions;

// Selectors
export const selectEducation = (state: RootState) => state.education;
export const selectEducationData = (state: RootState) => state.education.data;
export const selectEducationList = (state: RootState) =>
  state.education.data.education;
export const selectEducationHasChanges = (state: RootState) =>
  state.education.hasChanges;
export const selectEducationStatus = (state: RootState) =>
  state.education.status;
export const selectEducationError = (state: RootState) => state.education.error;
export const selectIsEducationLoading = (state: RootState) =>
  state.education.status === "loading";

export default educationSlice.reducer;
