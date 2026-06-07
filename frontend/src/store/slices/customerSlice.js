import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosConfig';

export const getNearbyHotels = createAsyncThunk(
  'customer/getNearbyHotels',
  async ({ lat, lng, distance }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/customer/hotels/nearby?lat=${lat}&lng=${lng}&distance=${distance || 5000}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch nearby hotels');
    }
  }
);

export const searchDishes = createAsyncThunk(
  'customer/searchDishes',
  async (query, { rejectWithValue }) => {
    try {
      const response = await api.get(`/customer/search?q=${query}`);
      const hotels = response.data.hotels.map(h => ({ ...h, searchType: 'hotel' }));
      const dishes = response.data.dishes.map(d => ({ ...d, searchType: 'dish' }));
      return [...hotels, ...dishes];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Search failed');
    }
  }
);

export const getHotelDetails = createAsyncThunk(
  'customer/getHotelDetails',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/customer/hotels/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch hotel details');
    }
  }
);

const customerSlice = createSlice({
  name: 'customer',
  initialState: {
    nearbyHotels: [],
    searchResults: [],
    selectedHotel: null,
    selectedHotelMenu: [],
    isLoading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Nearby Hotels
      .addCase(getNearbyHotels.pending, (state) => { state.isLoading = true; })
      .addCase(getNearbyHotels.fulfilled, (state, action) => {
        state.isLoading = false;
        state.nearbyHotels = action.payload;
      })
      .addCase(getNearbyHotels.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Search
      .addCase(searchDishes.pending, (state) => { state.isLoading = true; })
      .addCase(searchDishes.fulfilled, (state, action) => {
        state.isLoading = false;
        state.searchResults = action.payload;
      })
      // Hotel Details
      .addCase(getHotelDetails.pending, (state) => { state.isLoading = true; })
      .addCase(getHotelDetails.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedHotel = action.payload.hotel;
        state.selectedHotelMenu = action.payload.menu;
      });
  },
});

export default customerSlice.reducer;
