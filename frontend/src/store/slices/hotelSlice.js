import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosConfig';

export const registerHotel = createAsyncThunk(
  'hotel/register',
  async (hotelData, { rejectWithValue }) => {
    try {
      const response = await api.post('/hotels', hotelData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Registration failed');
    }
  }
);

export const getMyHotel = createAsyncThunk(
  'hotel/getMyHotel',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/hotels/my-hotel');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Fetch failed');
    }
  }
);

const hotelSlice = createSlice({
  name: 'hotel',
  initialState: {
    myHotel: null,
    isLoading: false,
    error: null,
  },
  reducers: {
    clearHotelError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Register Hotel
      .addCase(registerHotel.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerHotel.fulfilled, (state, action) => {
        state.isLoading = false;
        state.myHotel = action.payload;
      })
      .addCase(registerHotel.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Get My Hotel
      .addCase(getMyHotel.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getMyHotel.fulfilled, (state, action) => {
        state.isLoading = false;
        state.myHotel = action.payload;
      })
      .addCase(getMyHotel.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearHotelError } = hotelSlice.actions;
export default hotelSlice.reducer;
