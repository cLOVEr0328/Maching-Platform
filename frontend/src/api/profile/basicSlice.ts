import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { RootState } from "../store/store";
import { BasicInfoType } from "../../types/profile/basicInfo";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://192.168.137.84:4000";

interface BasicInfoState {
  data: BasicInfoType;
  originalData: BasicInfoType;
  hasChanges: boolean;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialData: BasicInfoType = {
  avatar: "",
  firstName: "",
  lastName: "",
  displayName: "",
  gender: "男性",
  postalCode: "",
  address: "",
  phone: "",
  language: [],
  occupation: "",
  businessArea: [],
  appealWord: "",
  selfIntroduction: "",
};

const initialState: BasicInfoState = {
  data: { ...initialData },
  originalData: { ...initialData },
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

export const editBasicInfo = createAsyncThunk<
  BasicInfoType,
  BasicInfoType,
  { rejectValue: string; state: RootState }
>("basicInfo/save", async (data, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      return rejectWithValue("No authentication token found");
    }

    const userId = getUserIdFromStorage();

    const response = await axios.post<BasicInfoType>(
      `${API_BASE_URL}/api/profile/basicInfo`,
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
            : data?.message || data?.error || "Failed to save basic info";
        return rejectWithValue(message);
      }
      if (error.request) {
        return rejectWithValue("Network error. Please check your connection.");
      }
    }
    return rejectWithValue("Failed to save basic info. Please try again.");
  }
});

export const getBasicInfo = createAsyncThunk<
  BasicInfoType,
  void,
  { rejectValue: string; state: RootState }
>("basicInfo/get", async (_, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      return rejectWithValue("No authentication token found");
    }

    const userId = getUserIdFromStorage();

    const response = await axios.get<BasicInfoType>(
      `${API_BASE_URL}/api/profile/basicInfo/${userId}`,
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
            : data?.message || data?.error || "Failed to get basic info";
        return rejectWithValue(message);
      }
      if (error.request) {
        return rejectWithValue("Network error. Please check your connection.");
      }
    }
    return rejectWithValue("Failed to get basic info. Please try again.");
  }
});

const basicSlice = createSlice({
  name: "basicInfo",
  initialState,
  reducers: {
    initializeData(state, action: PayloadAction<BasicInfoType>) {
      state.data = { ...initialData, ...action.payload };
      state.originalData = { ...initialData, ...action.payload };
      state.hasChanges = false;
      state.error = null;
    },
    updateField<K extends keyof BasicInfoType>(
      state: BasicInfoState,
      action: PayloadAction<{ field: K; value: BasicInfoType[K] }>
    ) {
      const { field, value } = action.payload;
      state.data[field] = value;

      const originalValue = state.originalData[field];
      const currentValue = state.data[field];

      if (Array.isArray(originalValue) && Array.isArray(currentValue)) {
        state.hasChanges =
          JSON.stringify(originalValue) !== JSON.stringify(currentValue);
      } else {
        state.hasChanges = originalValue !== currentValue;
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

      .addCase(editBasicInfo.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        editBasicInfo.fulfilled,
        (state, action: PayloadAction<BasicInfoType>) => {
          state.status = "succeeded";
          // Merge to avoid losing client-side fields like avatar array
          state.data = { ...state.data, ...action.payload };
          state.originalData = { ...state.originalData, ...action.payload };
          state.hasChanges = false;
          state.error = null;
        }
      )
      .addCase(editBasicInfo.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Failed to save basic info";
      })
      // get
      .addCase(getBasicInfo.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        getBasicInfo.fulfilled,
        (state, action: PayloadAction<BasicInfoType>) => {
          state.status = "succeeded";
          state.data = { ...state.data, ...action.payload };
          state.originalData = { ...state.originalData, ...action.payload };
          state.hasChanges = false;
          state.error = null;
        }
      )
      .addCase(getBasicInfo.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Failed to load basic info";
      });
  },
});

export const { initializeData, updateField, resetChanges, clearError } =
  basicSlice.actions;

export const selectBasicInfo = (state: RootState) => state.basicInfo;
export const selectBasicInfoModel = (state: RootState) => state.basicInfo.data;
export const selectBasicInfoHasChanges = (state: RootState) =>
  state.basicInfo.hasChanges;
export const selectBasicInfoStatus = (state: RootState) =>
  state.basicInfo.status;
export const selectBasicInfoError = (state: RootState) => state.basicInfo.error;
export const selectIsBasicInfoLoading = (state: RootState) =>
  state.basicInfo.status === "loading";

export default basicSlice.reducer;
