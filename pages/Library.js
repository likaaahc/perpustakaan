import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  TextInput,
  Keyboard,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import axios from "axios";
import * as Location from 'expo-location';

const GOOGLE_MAPS_API_KEY = 'AIzaSyAKkfXcT5-h_LD0obFmC2Xs3PqDYn5CKfo';

export default function Library({ navigation }) {
  const [libraries, setLibraries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [searchQuery, setSearchQuery] = useState("perpustakaan, gramedia, toko buku");
  const [isSearching, setIsSearching] = useState(false);
  const [searchRadius, setSearchRadius] = useState(50);
  const [sortBy, setSortBy] = useState("distance"); // 'distance', 'rating', or 'reviews'

  // Fungsi untuk menghitung jarak
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius bumi dalam km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * 
      Math.cos(lat2 * (Math.PI / 180)) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance;
  };

  useEffect(() => {
    (async () => {
      try {
        // Meminta izin lokasi
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError('Izin lokasi ditolak. Anda bisa mencari secara manual.');
          return;
        }

        // Mendapatkan lokasi pengguna
        let location = await Location.getCurrentPositionAsync({});
        const userLoc = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude
        };
        
        setUserLocation(userLoc);
        await fetchNearbyLibraries(userLoc);
      } catch (err) {
        console.error(err);
        setError('Gagal memuat data lokasi. Anda bisa mencari secara manual.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const fetchNearbyLibraries = async (location) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${location.latitude},${location.longitude}&radius=${searchRadius * 1000}&keyword=perpustakaan|gramedia|toko buku&key=${GOOGLE_MAPS_API_KEY}`
      );

      processLibraryResults(response.data.results, location);
    } catch (err) {
      console.error(err);
      setError('Gagal memuat data perpustakaan');
    } finally {
      setLoading(false);
    }
  };

const searchLibraries = async () => {
  try {
    if (!searchQuery.trim()) return;

    Keyboard.dismiss();
    setIsSearching(true);
    setLoading(true);
    setError(null);

    // Ambil input pencarian dari user
    const inputQuery = searchQuery.trim();
    const lowerQuery = inputQuery.toLowerCase();

    // Step 1: Gabungkan dengan keyword default
    let combinedQuery = inputQuery;
    if (
      !lowerQuery.includes("gramedia") &&
      !lowerQuery.includes("perpustakaan") &&
      !lowerQuery.includes("toko buku")
    ) {
      combinedQuery += " perpustakaan, gramedia, toko buku, library, buku";
    }

    // Step 2: Panggil API pencarian tempat
    const results = await getPlacesFromTextSearch(combinedQuery);

    // Step 3: Filter hasil berdasarkan query spesifik
    let filteredResults = results;

    if (lowerQuery.includes("gramedia")) {
      filteredResults = filteredResults.filter(place =>
        place.name.toLowerCase().includes("gramedia")
      );
    } else if (lowerQuery.includes("perpustakaan")) {
      filteredResults = filteredResults.filter(place =>
        place.name.toLowerCase().includes("perpustakaan") ||
        (place.types || []).includes("library")
      );
    } else if (lowerQuery.includes("toko buku")) {
      filteredResults = filteredResults.filter(place =>
        place.name.toLowerCase().includes("toko buku")
      );
    }

    // Step 4: Proses hasil akhir
    processLibraryResults(filteredResults, userLocation);

  } catch (err) {
    console.error(err);
    setError("Gagal melakukan pencarian");
  } finally {
    setLoading(false);
  }
};
  const processLibraryResults = (results, location) => {
    const processed = results
      .filter(place => {
        const name = place.name.toLowerCase();
        const types = place.types || [];
        return (
          name.includes('perpustakaan') || 
          name.includes('gramedia') ||
          types.includes('library') ||
          types.includes('toko buku')
        );
      })
      .map(lib => {
        const distance = location ? calculateDistance(
          location.latitude, 
          location.longitude,
          lib.geometry.location.lat,
          lib.geometry.location.lng
        ) : null;

        return {
          ...lib,
          distance,
          distanceText: distance !== null ? `${distance.toFixed(1)} km` : 'Jarak tidak tersedia',
          rating: lib.rating || 0,
          reviews: lib.user_ratings_total || 0
        };
      });

    sortLibraries(processed, sortBy);
  };

  const sortLibraries = (librariesToSort, sortMethod) => {
    let sorted = [...librariesToSort];
    
    switch (sortMethod) {
      case 'distance':
        sorted.sort((a, b) => {
          if (a.distance === null) return 1;
          if (b.distance === null) return -1;
          return a.distance - b.distance;
        });
        break;
        
      case 'rating':
        sorted.sort((a, b) => {
          const ratingDiff = b.rating - a.rating;
          if (ratingDiff !== 0) return ratingDiff;
          return b.reviews - a.reviews;
        });
        break;
        
      case 'reviews':
        sorted.sort((a, b) => {
          const reviewDiff = b.reviews - a.reviews;
          if (reviewDiff !== 0) return reviewDiff;
          return b.rating - a.rating;
        });
        break;
        
      default:
        break;
    }
    
    setLibraries(sorted);
  };

  const handleSortChange = (newSortBy) => {
    setSortBy(newSortBy);
    sortLibraries(libraries, newSortBy);
  };

  const resetSearch = () => {
    setSearchQuery("");
    setIsSearching(false);
    if (userLocation) {
      fetchNearbyLibraries(userLocation);
    } else {
      setLibraries([]);
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.closeBtn}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="close" size={28} color="#fff" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Perpustakaan & Toko Buku</Text>
    </View>
  );

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <TextInput
        style={styles.searchInput}
        placeholder="Cari perpustakaan atau Gramedia..."
        placeholderTextColor="#aaa"
        value={searchQuery}
        onChangeText={setSearchQuery}
        onSubmitEditing={searchLibraries}
        returnKeyType="search"
      />
      {searchQuery ? (
        <TouchableOpacity onPress={resetSearch} style={styles.searchIcon}>
          <Ionicons name="close" size={20} color="#aaa" />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={searchLibraries} style={styles.searchIcon}>
          <Ionicons name="search" size={20} color="#aaa" />
        </TouchableOpacity>
      )}
    </View>
  );
  
  

  const renderSortControls = () => (
    <View style={styles.sortContainer}>
      <Text style={styles.sortTitle}>Urutkan:</Text>
      <TouchableOpacity
        style={[styles.sortButton, sortBy === 'distance' && styles.activeSort]}
        onPress={() => handleSortChange('distance')}
        disabled={!userLocation && !isSearching}
      >
        <Ionicons 
          name="navigate" 
          size={16} 
          color={sortBy === 'distance' ? '#fff' : '#aaa'} 
        />
        <Text style={[styles.sortText, sortBy === 'distance' && styles.activeSortText]}>
          Terdekat
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.sortButton, sortBy === 'rating' && styles.activeSort]}
        onPress={() => handleSortChange('rating')}
      >
        <Ionicons 
          name="star" 
          size={16} 
          color={sortBy === 'rating' ? '#ffcc00' : '#aaa'} 
        />
        <Text style={[styles.sortText, sortBy === 'rating' && styles.activeSortText]}>
          Rating
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.sortButton, sortBy === 'reviews' && styles.activeSort]}
        onPress={() => handleSortChange('reviews')}
      >
        <Ionicons 
          name="chatbubble" 
          size={16} 
          color={sortBy === 'reviews' ? '#fff' : '#aaa'} 
        />
        <Text style={[styles.sortText, sortBy === 'reviews' && styles.activeSortText]}>
          Ulasan
        </Text>
      </TouchableOpacity>
    </View>
  );

  const getPlacesFromTextSearch = async (text) => {
  try {
    const response = await axios.get(
      "https://maps.googleapis.com/maps/api/place/textsearch/json",
      {
        params: {
          query: text,
          key: GOOGLE_MAPS_API_KEY,
        },
      }
    );

    const filteredResults = response.data.results.filter((place) =>
      place.name.toLowerCase().includes(text.toLowerCase())
    );

    return filteredResults;
  } catch (error) {
    console.error(error);
    return [];
  }
};



  const renderLocationControls = () => (
    <View style={styles.locationControls}>
      <Text style={styles.sectionTitle}>
        {isSearching 
          ? `Hasil pencarian "${searchQuery}"` 
          : userLocation 
            ? `Lokasi terdekat (${searchRadius} km)` 
            : 'Cari perpustakaan atau Gramedia'}
      </Text>
      
      {!isSearching && userLocation && (
        <View style={styles.radiusControls}>
          <Text style={styles.radiusLabel}>Radius pencarian:</Text>
          <TouchableOpacity 
            onPress={() => {
              setSearchRadius(10);
              fetchNearbyLibraries(userLocation);
            }}
            style={[styles.radiusBtn, searchRadius === 10 && styles.activeRadius]}
          >
            <Text style={styles.radiusText}>10 km</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => {
              setSearchRadius(25);
              fetchNearbyLibraries(userLocation);
            }}
            style={[styles.radiusBtn, searchRadius === 25 && styles.activeRadius]}
          >
            <Text style={styles.radiusText}>25 km</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => {
              setSearchRadius(50);
              fetchNearbyLibraries(userLocation);
            }}
            style={[styles.radiusBtn, searchRadius === 50 && styles.activeRadius]}
          >
            <Text style={styles.radiusText}>50 km</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  if (loading && libraries.length === 0) {
    return (
      <View style={[styles.wrapper, styles.center]}>
        {renderHeader()}
        {renderSearchBar()}
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loadingText}>
          {isSearching ? "Mencari..." : "Mencari perpustakaan terdekat..."}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <StatusBar barStyle="light-content" backgroundColor="#2e1d0b" />

      {renderHeader()}
      {renderSearchBar()}
      {renderLocationControls()}
      {renderSortControls()}

      {error && (
        <View style={[styles.center, { padding: 20 }]}>
          <Ionicons name="warning" size={30} color="#ff6b6b" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {libraries.length === 0 && !loading ? (
        <View style={[styles.center, { flex: 1 }]}>
          <Ionicons name="search" size={50} color="#fff" />
          <Text style={styles.noResultsText}>
            {isSearching
              ? `Tidak ditemukan hasil untuk "${searchQuery}"`
              : "Tidak ditemukan perpustakaan atau toko buku di sekitar Anda"}
          </Text>
          {!userLocation && (
            <Text style={styles.tipText}>
              Gunakan kolom pencarian di atas untuk menemukan perpustakaan atau Gramedia
            </Text>
          )}
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {libraries.map((library) => (
            <TouchableOpacity 
              key={library.place_id} 
              style={styles.card}
              // onPress={() => navigation.navigate('LibraryDetail', { placeId: library.place_id })}
            >
              {library.photos?.[0] ? (
                <Image 
                  source={{ 
                    uri: `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${library.photos[0].photo_reference}&key=${GOOGLE_MAPS_API_KEY}` 
                  }} 
                  style={styles.cardImg} 
                />
              ) : (
                <View style={[styles.cardImg, styles.noImage]}>
                  <Ionicons 
                    name={library.name.toLowerCase().includes('gramedia') ? "book" : "library"} 
                    size={40} 
                    color="#fff" 
                  />
                </View>
              )}
              
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{library.name}</Text>
                <Text style={styles.cardAddress}>{library.vicinity}</Text>
                
                <View style={styles.cardFooter}>
                  <View style={styles.ratingContainer}>
                    <Ionicons name="star" size={14} color="#ffcc00" />
                    <Text style={styles.ratingText}>
                      {library.rating} ({library.reviews})
                    </Text>
                  </View>
                  
                  <Text style={styles.distanceText}>{library.distanceText}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}

          <View style={{ height: 30 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { 
    flex: 1, 
    backgroundColor: "#2e1d0b" 
  },
  center: { 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#3e2d1b'
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
    flex: 1
  },
  closeBtn: { 
    padding: 5
  },
  loadingText: {
    color: '#fff',
    marginTop: 15,
    fontSize: 16
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 20,
    marginTop: 10
  },
  noResultsText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 15,
    textAlign: 'center',
    paddingHorizontal: 30
  },
  tipText: {
    color: '#aaa',
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
    paddingHorizontal: 40
  },

  // Search styles
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3e2d1b',
    borderRadius: 10,
    marginHorizontal: 15,
    marginVertical: 10,
    paddingHorizontal: 15
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    height: 40,
    fontSize: 14
  },
  searchIcon: {
    padding: 5
  },

  // Sort controls
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 10
  },
  sortTitle: {
    color: '#aaa',
    fontSize: 12,
    marginRight: 10
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 15,
    backgroundColor: '#4e3d2b',
    marginRight: 8
  },
  activeSort: {
    backgroundColor: '#6d5c4b'
  },
  sortText: {
    color: '#aaa',
    fontSize: 12,
    marginLeft: 5
  },
  activeSortText: {
    color: '#fff'
  },

  // Location controls
  locationControls: {
    paddingHorizontal: 15,
    marginBottom: 5
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10
  },
  radiusControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10
  },
  radiusLabel: {
    color: '#aaa',
    fontSize: 12,
    marginRight: 10
  },
  radiusBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 15,
    backgroundColor: '#4e3d2b',
    marginRight: 8
  },
  activeRadius: {
    backgroundColor: '#6d5c4b'
  },
  radiusText: {
    color: '#fff',
    fontSize: 12
  },

  // Card styles
  card: { 
    marginHorizontal: 15, 
    marginBottom: 20,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#3e2d1b'
  },
  cardImg: { 
    width: "100%", 
    height: 180,
  },
  noImage: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#4e3d2b'
  },
  cardContent: {
    padding: 15
  },
  cardTitle: { 
    color: "#fff", 
    fontSize: 16, 
    fontWeight: "bold",
    marginBottom: 5
  },
  cardAddress: {
    color: "#ccc",
    fontSize: 12,
    marginBottom: 10
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  ratingText: {
    color: '#fff',
    fontSize: 12,
    marginLeft: 5
  },
  distanceText: {
    color: '#aaa',
    fontSize: 12
  }
});