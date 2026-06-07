import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getDishesByHotel, addDish, toggleDishAvailability } from '../../store/slices/dishSlice';

const MenuManagementScreen = () => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [isVeg, setIsVeg] = useState(true);

  const dispatch = useDispatch();
  const { myHotel } = useSelector((state) => state.hotel);
  const { dishes } = useSelector((state) => state.dish);

  useEffect(() => {
    if (myHotel) {
      dispatch(getDishesByHotel(myHotel._id));
    }
  }, [dispatch, myHotel]);

  const handleAddDish = () => {
    if (!name || !price || !category) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    dispatch(addDish({ name, price: Number(price), category, isVeg }));
    setName(''); setPrice(''); setCategory('');
  };

  const handleToggle = (id) => {
    dispatch(toggleDishAvailability(id));
  };

  const renderDish = ({ item }) => (
    <View style={styles.dishCard}>
      <View style={styles.dishInfo}>
        <Text style={styles.dishName}>{item.name}</Text>
        <Text style={styles.dishDetails}>₹{item.price} • {item.category}</Text>
        <Text style={{ color: item.isVeg ? 'green' : 'red' }}>{item.isVeg ? 'Veg' : 'Non-Veg'}</Text>
      </View>
      <TouchableOpacity 
        style={[styles.toggleBtn, { backgroundColor: item.isAvailable ? 'green' : '#ccc' }]}
        onPress={() => handleToggle(item._id)}
      >
        <Text style={styles.toggleText}>{item.isAvailable ? 'Available' : 'Sold Out'}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Menu Management</Text>
      
      <View style={styles.addSection}>
        <TextInput style={styles.input} placeholder="Dish Name" value={name} onChangeText={setName} />
        <View style={styles.row}>
          <TextInput style={[styles.input, { flex: 1, marginRight: 10 }]} placeholder="Price" value={price} onChangeText={setPrice} keyboardType="numeric" />
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="Category" value={category} onChangeText={setCategory} />
        </View>
        <TouchableOpacity style={styles.vegToggle} onPress={() => setIsVeg(!isVeg)}>
          <Text style={{ color: isVeg ? 'green' : 'gray', fontWeight: 'bold' }}>{isVeg ? '🟢 Veg' : '⚪ Non-Veg'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={handleAddDish}>
          <Text style={styles.buttonText}>Add Dish</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={dishes}
        keyExtractor={item => item._id}
        renderItem={renderDish}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  addSection: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 20, elevation: 2 },
  input: { height: 45, borderWidth: 1, borderColor: '#eee', borderRadius: 8, marginBottom: 10, paddingHorizontal: 10 },
  row: { flexDirection: 'row' },
  button: { backgroundColor: '#ff6600', padding: 12, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  dishCard: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, elevation: 1, alignItems: 'center' },
  dishInfo: { flex: 1 },
  dishName: { fontSize: 16, fontWeight: 'bold' },
  dishDetails: { color: '#666', marginTop: 2 },
  toggleBtn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20 },
  toggleText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  vegToggle: { marginBottom: 10, alignSelf: 'flex-start', padding: 5 }
});

export default MenuManagementScreen;
