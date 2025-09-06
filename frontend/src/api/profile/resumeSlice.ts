import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://192.168.137.84:4000";

export interface ResumeData {
  resume: string;
  skillSheet: string;
}

interface ResumeState {
  data: ResumeData;
  loading: boolean;
  error: string | null;
}

const initialState: ResumeState = {
  data: {
    resume: "",
    skillSheet: "",
  },
  loading: false,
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

const extractError = (err: unknown): string => {
  if (typeof err === "string") return err;
  if (err instanceof Error) return err.message;
  try {
    return JSON.stringify(err);
  } catch {
    return "Unknown error";
  }
};

export const uploadDocument = createAsyncThunk(
  "resume/upload",
  async (
    { file, fileType }: { file: File; fileType: "resume" | "skillSheet" },
    { rejectWithValue }
  ) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No authentication token");

      const form = new FormData();
      form.append("file", file);
      form.append("fileType", fileType);

      const res = await axios.post<{ url: string; filename: string }>(
        `${API_BASE_URL}/api/profile/resume/upload`,
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      return {
        url: res.data.url,
        filename: res.data.filename,
        fileType: fileType,
      };
    } catch (e) {
      return rejectWithValue(extractError(e));
    }
  }
);

export const getResume = createAsyncThunk(
  "resume/get",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No authentication token");

      const userId = getUserIdFromStorage();

      const res = await axios.get<ResumeData>(
        `${API_BASE_URL}/api/profile/resume/${userId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return res.data;
    } catch (e) {
      return rejectWithValue(extractError(e));
    }
  }
);

export const saveResume = createAsyncThunk(
  "resume/save",
  async (data: ResumeData, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No authentication token");

      const userId = getUserIdFromStorage();

      const res = await axios.post<ResumeData>(
        `${API_BASE_URL}/api/profile/resume`,
        { ...data, userId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      return res.data;
    } catch (e) {
      return rejectWithValue(extractError(e));
    }
  }
);

const slice = createSlice({
  name: "resume",
  initialState,
  reducers: {
    setResume: (state, action: PayloadAction<string>) => {
      state.data.resume = action.payload;
    },
    setSkillSheet: (state, action: PayloadAction<string>) => {
      state.data.skillSheet = action.payload;
    },
    clearResume: (state) => {
      state.data.resume = "";
    },
    clearSkillSheet: (state) => {
      state.data.skillSheet = "";
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getResume.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getResume.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getResume.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(saveResume.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveResume.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(saveResume.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(uploadDocument.fulfilled, (state) => {
        // Handle successful upload - the component will handle setting the URL
        state.error = null;
      })
      .addCase(uploadDocument.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const {
  setResume,
  setSkillSheet,
  clearResume,
  clearSkillSheet,
  clearError,
} = slice.actions;
export default slice.reducer;
