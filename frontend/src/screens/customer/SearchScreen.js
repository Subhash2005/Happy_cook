import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { searchDishes } from '../../store/slices/customerSlice';

const SearchScreen = ({ navigation }) => {
  const [query, setQuery] = useState('');
  const dispatch = useDispatch();
  const { searchResults, isLoading } = useSelector((state) => state.customer);

  const handleSearch = () => {
    if (query.trim()) {
      dispatch(searchDishes(query));
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.trim()) {
        dispatch(searchDishes(query));
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query, dispatch]);

  const renderItem = ({ item }) => {
    if (item.searchType === 'hotel') {
      return (
        <TouchableOpacity 
          style={styles.card}
          onPress={() => navigation.navigate('HotelMenu', { hotelId: item._id })}
        >
          <View style={styles.info}>
            <Text style={styles.name}>🏨 {item.name}</Text>
            <Text style={styles.hotel}>{item.address}</Text>
            <Text style={styles.price}>Rating: {item.rating} ⭐</Text>
          </View>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity 
        style={styles.card}
        onPress={() => navigation.navigate('HotelMenu', { hotelId: item.hotel?._id })}
      >
        <View style={styles.info}>
          <Text style={styles.name}>🍽️ {item.name}</Text>
          <Text style={styles.hotel}>At: {item.hotel?.name}</Text>
          <Text style={styles.price}>₹{item.price}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput 
          style={styles.input}
          placeholder="Search 'Biryani'"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          autoFocus
        />
        <TouchableOpacity style={styles.btn} onPress={handleSearch}>
          <Text style={{color: '#fff'}}>Search</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={searchResults}
        keyExtractor={item => item._id}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={styles.empty}>No results found</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  searchRow: { flexDirection: 'row', marginBottom: 20 },
  input: { flex: 1, height: 50, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 15, marginRight: 10 },
  btn: { backgroundColor: '#ff6600', justifyContent: 'center', paddingHorizontal: 20, borderRadius: 8 },
  card: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  name: { fontSize: 16, fontWeight: 'bold' },
  hotel: { color: '#666', marginVertical: 3 },
  price: { color: '#ff6600', fontWeight: 'bold' },
  empty: { textAlign: 'center', color: '#999', marginTop: 50 }
});

export default SearchScreen;
