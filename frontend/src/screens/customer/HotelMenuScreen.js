import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getHotelDetails } from '../../store/slices/customerSlice';
import { addToCart } from '../../store/slices/cartSlice';

const HotelMenuScreen = ({ route, navigation }) => {
  const { hotelId } = route.params;
  const dispatch = useDispatch();
  const { selectedHotel, selectedHotelMenu, isLoading } = useSelector((state) => state.customer);
  const { cartItems } = useSelector((state) => state.cart);

  useEffect(() => {
    dispatch(getHotelDetails(hotelId));
  }, [dispatch, hotelId]);

  const handleAddToCart = (dish) => {
    dispatch(addToCart({
      dish: dish._id,
      name: dish.name,
      price: dish.price,
      hotel: hotelId
    }));
    Alert.alert('Added', `${dish.name} added to cart`);
  };

  if (isLoading || !selectedHotel) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#ff6600" /></View>;
  }

  const renderDish = ({ item }) => (
    <View style={styles.dishCard}>
      <View style={{ flex: 1 }}>
        <Text style={styles.dishName}>{item.name} <Text style={{fontSize: 12}}>{item.isVeg ? '🟢' : '🔴'}</Text></Text>
        <Text style={styles.dishDesc}>{item.description}</Text>
        <Text style={styles.dishPrice}>₹{item.price}</Text>
      </View>
      <TouchableOpacity style={styles.addBtn} onPress={() => handleAddToCart(item)}>
        <Text style={styles.addBtnText}>ADD</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{selectedHotel.name}</Text>
        <Text style={styles.subtitle}>{selectedHotel.address}</Text>
        <Text style={styles.subtitle}>FSSAI: {selectedHotel.fssaiNumber}</Text>
      </View>

      <Text style={styles.menuTitle}>Menu</Text>
      <FlatList
        data={selectedHotelMenu}
        keyExtractor={item => item._id}
        renderItem={renderDish}
        contentContainerStyle={{ paddingBottom: 80 }}
      />
      
      {cartItems.length > 0 && (
        <TouchableOpacity style={styles.floatingCartBtn} onPress={() => navigation.navigate('Cart')}>
          <Text style={styles.floatingCartText}>View Cart ({cartItems.length})</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: '#fff', padding: 20, elevation: 2, marginBottom: 10 },
  title: { fontSize: 24, fontWeight: 'bold' },
  subtitle: { color: '#666', marginTop: 5 },
  menuTitle: { fontSize: 18, fontWeight: 'bold', margin: 20 },
  dishCard: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, marginHorizontal: 20, marginBottom: 10, borderRadius: 10, elevation: 1, alignItems: 'center' },
  dishName: { fontSize: 16, fontWeight: 'bold' },
  dishDesc: { color: '#888', marginVertical: 5, fontSize: 12 },
  dishPrice: { fontWeight: 'bold', color: '#ff6600' },
  addBtn: { backgroundColor: '#ffe5cc', paddingVertical: 8, paddingHorizontal: 20, borderRadius: 5, borderWidth: 1, borderColor: '#ff6600' },
  addBtnText: { color: '#ff6600', fontWeight: 'bold' },
  floatingCartBtn: { position: 'absolute', bottom: 20, left: 20, right: 20, backgroundColor: '#ff6600', padding: 15, borderRadius: 10, alignItems: 'center', elevation: 5 },
  floatingCartText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

export default HotelMenuScreen;
