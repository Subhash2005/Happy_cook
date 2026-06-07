import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';

import hotelReducer from './slices/hotelSlice';
import dishReducer from './slices/dishSlice';
import customerReducer from './slices/customerSlice';
import cartReducer from './slices/cartSlice';
import userReducer from './slices/userSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    hotel: hotelReducer,
    dish: dishReducer,
    customer: customerReducer,
    cart: cartReducer,
    user: userReducer,
  },
});
