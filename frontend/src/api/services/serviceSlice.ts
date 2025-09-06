import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import type { Service } from "../../models/service";

export interface CreateServiceData {
  title: string;
  subTitle: string;
  category: string;
  subCategory: string;
  description: string;
  price: string;
  deliveryTime: string;
  revisions: string;
  proposals: string;
  images: string[]; // Array of full URL paths
  status: "active" | "inactive" | "draft";
  isPublished: boolean;
}

export interface ServiceState {
  services: Service[];
  currentService: Service | null;
  loading: boolean;
  error: string | null;
  uploadLoading: boolean;
  uploadError: string | null;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  } | null;
}

const initialState: ServiceState = {
  services: [],
  currentService: null,
  loading: false,
  error: null,
  uploadLoading: false,
  uploadError: null,
  pagination: null,
};

// Async thunks
export const createService = createAsyncThunk(
  "services/createService",
  async (serviceData: CreateServiceData, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/services`,
        serviceData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      return response.data.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to create service";
        return rejectWithValue(message);
      }
      return rejectWithValue("An unexpected error occurred");
    }
  }
);

export const getUserServices = createAsyncThunk(
  "services/getUserServices",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/api/services/user`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      return response.data.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to fetch services";
        return rejectWithValue(message);
      }
      return rejectWithValue("An unexpected error occurred");
    }
  }
);

export const uploadServiceImages = createAsyncThunk(
  "services/uploadServiceImages",
  async (files: File[], { rejectWithValue }) => {
    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append("images", file);
      });

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/upload/service-images`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data.files;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to upload images";
        return rejectWithValue(message);
      }
      return rejectWithValue("An unexpected error occurred");
    }
  }
);

export const getServiceById = createAsyncThunk(
  "services/getServiceById",
  async (serviceId: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/api/services/${serviceId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      return response.data.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to fetch service";
        return rejectWithValue(message);
      }
      return rejectWithValue("An unexpected error occurred");
    }
  }
);

export const updateService = createAsyncThunk(
  "services/updateService",
  async (
    {
      serviceId,
      serviceData,
    }: { serviceId: string; serviceData: Partial<CreateServiceData> },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/api/services/${serviceId}`,
        serviceData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      return response.data.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to update service";
        return rejectWithValue(message);
      }
      return rejectWithValue("An unexpected error occurred");
    }
  }
);

export const deleteService = createAsyncThunk(
  "services/deleteService",
  async (serviceId: string, { rejectWithValue }) => {
    try {
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/api/services/${serviceId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      return serviceId;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to delete service";
        return rejectWithValue(message);
      }
      return rejectWithValue("An unexpected error occurred");
    }
  }
);

export const getPublishedServices = createAsyncThunk(
  "services/getPublishedServices",
  async (
    params: {
      category?: string;
      subCategory?: string;
      minPrice?: number;
      maxPrice?: number;
      limit?: number;
      page?: number;
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/api/services/public`,
        { params }
      );
      // backend returns { success, data, pagination }
      return response.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to fetch published services";
        return rejectWithValue(message);
      }
      return rejectWithValue("An unexpected error occurred");
    }
  }
);

export const getServiceDetailsByUserId = createAsyncThunk(
  "services/getServiceDetailsByUserId",
  async (userId: string, { rejectWithValue }) => {
    try {
      console.log("userId", userId);

      const response = await axios.post(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/api/profile/get-profile-by-userid`,
        { userId },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      return response.data.data;
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to fetch service details";
        return rejectWithValue(message);
      }
      return rejectWithValue("An unexpected error occurred");
    }
  }
);

// Slice
const serviceSlice = createSlice({
  name: "services",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.uploadError = null;
    },
    clearCurrentService: (state) => {
      state.currentService = null;
    },
    setCurrentService: (state, action: PayloadAction<Service | null>) => {
      state.currentService = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Create service
    builder
      .addCase(createService.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createService.fulfilled, (state, action) => {
        state.loading = false;
        state.services.unshift(action.payload);
        state.currentService = action.payload;
      })
      .addCase(createService.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Get user services
    builder
      .addCase(getUserServices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserServices.fulfilled, (state, action) => {
        state.loading = false;
        state.services = action.payload;
      })
      .addCase(getUserServices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Upload service images
    builder
      .addCase(uploadServiceImages.pending, (state) => {
        state.uploadLoading = true;
        state.uploadError = null;
      })
      .addCase(uploadServiceImages.fulfilled, (state) => {
        state.uploadLoading = false;
      })
      .addCase(uploadServiceImages.rejected, (state, action) => {
        state.uploadLoading = false;
        state.uploadError = action.payload as string;
      });

    // Get service by ID
    builder
      .addCase(getServiceById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getServiceById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentService = action.payload;
      })
      .addCase(getServiceById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update service
    builder
      .addCase(updateService.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateService.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.services.findIndex(
          (service) => service._id === action.payload._id
        );
        if (index !== -1) {
          state.services[index] = action.payload;
        }
        state.currentService = action.payload;
      })
      .addCase(updateService.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete service
    builder
      .addCase(deleteService.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteService.fulfilled, (state, action) => {
        state.loading = false;
        state.services = state.services.filter(
          (service) => service._id !== action.payload
        );
        if (state.currentService?._id === action.payload) {
          state.currentService = null;
        }
      })
      .addCase(deleteService.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Get published services
    builder
      .addCase(getPublishedServices.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPublishedServices.fulfilled, (state, action) => {
        state.loading = false;
        const payload = action.payload as {
          data?: Service[];
          pagination?: ServiceState["pagination"];
        };
        state.services = payload?.data || [];
        state.pagination = payload?.pagination || null;
      })
      .addCase(getPublishedServices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Get service details by userId
    builder
      .addCase(getServiceDetailsByUserId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getServiceDetailsByUserId.fulfilled, (state, action) => {
        state.loading = false;
        state.currentService = action.payload;
      })
      .addCase(getServiceDetailsByUserId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearCurrentService, setCurrentService } =
  serviceSlice.actions;

// Selectors
export const selectServices = (state: { services: ServiceState }) =>
  state.services.services;
export const selectCurrentService = (state: { services: ServiceState }) =>
  state.services.currentService;
export const selectServicesLoading = (state: { services: ServiceState }) =>
  state.services.loading;
export const selectServicesError = (state: { services: ServiceState }) =>
  state.services.error;
export const selectUploadLoading = (state: { services: ServiceState }) =>
  state.services.uploadLoading;
export const selectUploadError = (state: { services: ServiceState }) =>
  state.services.uploadError;

// Only published + active services selector
export const getPublishedState = (state: {
  services: ServiceState;
}): Service[] =>
  state.services.services.filter((s) => s.isPublished && s.status === "active");

export default serviceSlice.reducer;
