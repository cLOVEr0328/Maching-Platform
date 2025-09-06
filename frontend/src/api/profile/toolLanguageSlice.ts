import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://192.168.137.84:4000";

export interface SkillItem {
  id: string;
  name: string;
  level: "初級" | "中級" | "上級" | "エキスパート";
  years: string;
  notes?: string;
}

export interface ToolLanguageData {
  languages: SkillItem[];
  tools: SkillItem[];
}

interface ToolLanguageState {
  data: ToolLanguageData;
  loading: boolean;
  error: string | null;
}

const initialState: ToolLanguageState = {
  data: {
    languages: [],
    tools: [],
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

// Async thunks
// Utility to normalize error messages without using `any`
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

export const getToolLanguage = createAsyncThunk(
  "toolLanguage/getToolLanguage",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No authentication token");
      }

      const userId = getUserIdFromStorage();

      const response = await axios.get(
        `${API_BASE_URL}/api/profile/toolLanguage/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

export const saveToolLanguage = createAsyncThunk(
  "toolLanguage/saveToolLanguage",
  async (data: ToolLanguageData, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No authentication token");
      }

      const userId = getUserIdFromStorage();

      console.log(data);
      const response = await axios.post(
        `${API_BASE_URL}/api/profile/toolLanguage`,
        { ...data, userId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      return response.data;
    } catch (error: unknown) {
      return rejectWithValue(extractErrorMessage(error));
    }
  }
);

const toolLanguageSlice = createSlice({
  name: "toolLanguage",
  initialState,
  reducers: {
    initializeData: (state, action: PayloadAction<ToolLanguageData>) => {
      state.data = action.payload;
    },
    updateLanguages: (state, action: PayloadAction<SkillItem[]>) => {
      state.data.languages = action.payload;
    },
    updateTools: (state, action: PayloadAction<SkillItem[]>) => {
      state.data.tools = action.payload;
    },
    addLanguage: (state, action: PayloadAction<SkillItem>) => {
      state.data.languages.push(action.payload);
    },
    addTool: (state, action: PayloadAction<SkillItem>) => {
      state.data.tools.push(action.payload);
    },
    updateLanguage: (
      state,
      action: PayloadAction<{
        id: string;
        updates: Partial<Omit<SkillItem, "id" | "name">>;
      }>
    ) => {
      const { id, updates } = action.payload;
      const language = state.data.languages.find((l) => l.id === id);
      if (language) {
        Object.assign(language, updates);
      }
    },
    updateTool: (
      state,
      action: PayloadAction<{
        id: string;
        updates: Partial<Omit<SkillItem, "id" | "name">>;
      }>
    ) => {
      const { id, updates } = action.payload;
      const tool = state.data.tools.find((t) => t.id === id);
      if (tool) {
        Object.assign(tool, updates);
      }
    },
    deleteLanguage: (state, action: PayloadAction<string>) => {
      state.data.languages = state.data.languages.filter(
        (l) => l.id !== action.payload
      );
    },
    deleteTool: (state, action: PayloadAction<string>) => {
      state.data.tools = state.data.tools.filter(
        (t) => t.id !== action.payload
      );
    },
    resetChanges: () => {
      // This will be handled by the component by dispatching getToolLanguage again
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // getToolLanguage
      .addCase(getToolLanguage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getToolLanguage.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;

        state.error = null;
      })
      .addCase(getToolLanguage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // saveToolLanguage
      .addCase(saveToolLanguage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveToolLanguage.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(saveToolLanguage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  initializeData,
  updateLanguages,
  updateTools,
  addLanguage,
  addTool,
  updateLanguage,
  updateTool,
  deleteLanguage,
  deleteTool,
  resetChanges,
  clearError,
} = toolLanguageSlice.actions;

export default toolLanguageSlice.reducer;
