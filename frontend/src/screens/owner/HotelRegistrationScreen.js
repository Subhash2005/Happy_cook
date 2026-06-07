import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { registerHotel } from '../../store/slices/hotelSlice';
import * as Location from 'expo-location';

const HotelRegistrationScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [fssaiNumber, setFssaiNumber] = useState('');
  const [address, setAddress] = useState('');
  const [openTime, setOpenTime] = useState('08:00');
  const [closeTime, setCloseTime] = useState('22:00');

  const dispatch = useDispatch();
  const { isLoading, error } = useSelector((state) => state.hotel);

  const handleSubmit = async () => {
    if (!name || !fssaiNumber || !address) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    let lat = 12.9716;
    let lng = 77.5946;

    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        let location = await Location.getCurrentPositionAsync({});
        lat = location.coords.latitude;
        lng = location.coords.longitude;
      }
    } catch (e) {
      console.log('Location fetch failed, using default');
    }

    const hotelData = {
      name,
      fssaiNumber,
      address,
      openingHours: { open: openTime, close: closeTime },
      location: { type: 'Point', coordinates: [lng, lat] } 
    };

    const resultAction = await dispatch(registerHotel(hotelData));
    if (registerHotel.fulfilled.match(resultAction)) {
      Alert.alert('Success', 'Hotel registered successfully!');
      navigation.navigate('OwnerDashboard');
    } else {
      Alert.alert('Error', error || 'Registration failed');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register Your Hotel</Text>

      <TextInput style={styles.input} placeholder="Hotel Name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="FSSAI Number" value={fssaiNumber} onChangeText={setFssaiNumber} />
      <TextInput style={styles.input} placeholder="Full Address" value={address} onChangeText={setAddress} />
      
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1, marginRight: 10 }]} placeholder="Open Time (e.g. 08:00)" value={openTime} onChangeText={setOpenTime} />
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Close Time (e.g. 22:00)" value={closeTime} onChangeText={setCloseTime} />
      </View>

      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={isLoading}>
        {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Register Hotel</Text>}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { height: 50, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 15, paddingHorizontal: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  button: { backgroundColor: '#ff6600', height: 50, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});

export default HotelRegistrationScreen;
