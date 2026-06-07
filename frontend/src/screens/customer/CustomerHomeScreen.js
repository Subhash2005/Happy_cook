import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getNearbyHotels } from '../../store/slices/customerSlice';
import { logout } from '../../store/slices/authSlice';
import * as Location from 'expo-location';

const CustomerHomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { nearbyHotels, isLoading } = useSelector((state) => state.customer);
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          // Fallback to default (Bangalore) if permission denied
          dispatch(getNearbyHotels({ lat: 12.9716, lng: 77.5946, distance: 10000 }));
          return;
        }

        let location = await Location.getCurrentPositionAsync({});
        dispatch(getNearbyHotels({ 
          lat: location.coords.latitude, 
          lng: location.coords.longitude, 
          distance: 10000 
        }));
      } catch (error) {
        // Fallback in case of error (e.g., location services disabled)
        dispatch(getNearbyHotels({ lat: 12.9716, lng: 77.5946, distance: 10000 }));
      }
    })();
  }, [dispatch]);

  const renderHotel = ({ item }) => (
    <TouchableOpacity 
      style={styles.hotelCard}
      onPress={() => navigation.navigate('HotelMenu', { hotelId: item._id })}
    >
      <Text style={styles.hotelName}>{item.name}</Text>
      <Text style={styles.hotelAddress}>{item.address}</Text>
      <Text style={styles.hotelRating}>⭐ {item.rating || 'New'}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hi, {userInfo?.name || 'Guest'}</Text>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={{marginRight: 15}}>
            <Text style={styles.profileBtn}>Profile</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.searchBar}
        onPress={() => navigation.navigate('Search')}
      >
        <Text style={styles.searchText}>🔍 Search for dishes or hotels...</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Nearby Hotels</Text>
      <FlatList
        data={nearbyHotels}
        keyExtractor={item => item._id}
        renderItem={renderHotel}
        refreshing={isLoading}
        onRefresh={async () => {
          try {
            let { status } = await Location.getForegroundPermissionsAsync();
            if (status === 'granted') {
              let location = await Location.getCurrentPositionAsync({});
              dispatch(getNearbyHotels({ lat: location.coords.latitude, lng: location.coords.longitude, distance: 10000 }));
            } else {
              dispatch(getNearbyHotels({ lat: 12.9716, lng: 77.5946, distance: 10000 }));
            }
          } catch(e) {
            dispatch(getNearbyHotels({ lat: 12.9716, lng: 77.5946, distance: 10000 }));
          }
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 24, fontWeight: 'bold' },
  logout: { color: 'red', fontWeight: 'bold' },
  searchBar: { backgroundColor: '#fff', padding: 15, borderRadius: 10, elevation: 2, marginBottom: 20 },
  searchText: { color: '#888' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  hotelCard: { backgroundColor: '#fff', padding: 15, borderRadius: 10, elevation: 1, marginBottom: 15 },
  hotelName: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  hotelAddress: { color: '#666', marginVertical: 5 },
  hotelRating: { fontWeight: 'bold', color: '#ff6600' }
});

export default CustomerHomeScreen;
