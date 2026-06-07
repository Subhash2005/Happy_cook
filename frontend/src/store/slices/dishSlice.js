import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosConfig';

export const getDishesByHotel = createAsyncThunk(
  'dish/getByHotel',
  async (hotelId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/dishes/hotel/${hotelId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch dishes');
    }
  }
);

export const addDish = createAsyncThunk(
  'dish/add',
  async (dishData, { rejectWithValue }) => {
    try {
      const response = await api.post('/dishes', dishData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add dish');
    }
  }
);

export const toggleDishAvailability = createAsyncThunk(
  'dish/toggle',
  async (dishId, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/dishes/${dishId}/availability`);
      return { id: dishId, isAvailable: response.data.isAvailable };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle availability');
    }
  }
);

const dishSlice = createSlice({
  name: 'dish',
  initialState: {
    dishes: [],
    isLoading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Dishes
      .addCase(getDishesByHotel.pending, (state) => { state.isLoading = true; })
      .addCase(getDishesByHotel.fulfilled, (state, action) => {
        state.isLoading = false;
        state.dishes = action.payload;
      })
      .addCase(getDishesByHotel.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Add Dish
      .addCase(addDish.fulfilled, (state, action) => {
        state.dishes.push(action.payload);
      })
      // Toggle Availability
      .addCase(toggleDishAvailability.fulfilled, (state, action) => {
        const index = state.dishes.findIndex(d => d._id === action.payload.id);
        if (index !== -1) {
          state.dishes[index].isAvailable = action.payload.isAvailable;
        }
      });
  },
});

export default dishSlice.reducer;
