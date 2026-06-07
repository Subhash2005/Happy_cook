import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';

// Use 127.0.0.1 for web testing on Windows, or your machine's local IP (e.g. 192.168.1.5) for testing on a physical phone.
// If testing on Android Emulator, use 10.0.2.2 instead of 127.0.0.1
const API_URL = 'http://127.0.0.1:5001/api';

const instance = axios.create({
  baseURL: API_URL,
});

// Request interceptor to attach JWT token
instance.interceptors.request.use(
  async (config) => {
    const userInfoString = await AsyncStorage.getItem('userInfo');
    if (userInfoString) {
      const userInfo = JSON.parse(userInfoString);
      if (userInfo && userInfo.token) {
        config.headers.Authorization = `Bearer ${userInfo.token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to catch and display errors globally as a Toast popup
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    Toast.show({
      type: 'error',
      text1: 'Error',
      text2: message,
      position: 'top',
      visibilityTime: 4000,
    });
    return Promise.reject(error);
  }
);

export default instance;
