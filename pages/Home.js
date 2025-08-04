import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import axios from "axios";
import MapView, { Marker } from "react-native-maps";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRoute } from "@react-navigation/native";

export default function Home() {
  const [search, setSearch] = useState("");
  const [libraries, setLibraries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [namaLengkap, setNamaLengkap] = useState("Pengguna");

  const route = useRoute();

  useEffect(() => {
    const getNama = async () => {
      const fromParams = route.params?.namaLengkap;
      if (fromParams) {
        setNamaLengkap(fromParams);
        await AsyncStorage.setItem("namaLengkap", fromParams);
      } else {
        const stored = await AsyncStorage.getItem("namaLengkap");
        if (stored) setNamaLengkap(stored);
      }
    };

    getNama();
    fetchTopRatedLibraries();
  }, []);

  const fetchTopRatedLibraries = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(
        "https://maps.googleapis.com/maps/api/place/textsearch/json?query=perpustakaan+OR+gramedia+OR+toko+buku+in+Indonesia&key=AIzaSyAKkfXcT5-h_LD0obFmC2Xs3PqDYn5CKfo"
      );

      const filteredLibraries = response.data.results
        .filter((place) => {
          const name = place.name.toLowerCase();
          const types = place.types || [];
          return (
            name.includes("perpustakaan") ||
            name.includes("gramedia") ||
            name.includes("toko buku") ||
            types.includes("library") ||
            types.includes("book_store")
          );
        })
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 20);

      setLibraries(filteredLibraries);
    } catch (err) {
      console.error(err);
      setError("Gagal memuat data perpustakaan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <StatusBar barStyle="light-content" backgroundColor="#2e1d0b" />

      {/* HEADER (Tanpa Avatar) */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.welcome}>Selamat Datang,</Text>
          <Text style={styles.username}>{namaLengkap}</Text>
        </View>
        <Ionicons name="notifications-outline" size={24} color="#fff" />
      </View>

      {/* SEARCH */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color="#ff9e0d" />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Cari Buku / Tempat"
          placeholderTextColor="#9e9e9e"
          style={{ flex: 1, marginLeft: 8, color: "#000" }}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Lokasi Perpustakaan & Gramedia</Text>
          <TouchableOpacity onPress={fetchTopRatedLibraries}>
            <Ionicons name="refresh" size={20} color="#ffcc00" />
          </TouchableOpacity>
        </View>

        {loading && libraries.length === 0 ? (
          <ActivityIndicator size="small" color="#ffcc00" style={{ marginVertical: 20 }} />
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
          <View style={styles.mapContainer}>
            <MapView
              style={styles.map}
              initialRegion={{
                latitude: -6.200000,
                longitude: 106.816666,
                latitudeDelta: 5,
                longitudeDelta: 5,
              }}
              showsUserLocation={true}
            >
              {libraries.map((item) => (
                <Marker
                  key={item.place_id}
                  coordinate={{
                    latitude: item.geometry.location.lat,
                    longitude: item.geometry.location.lng,
                  }}
                  title={item.name}
                  description={item.formatted_address || item.vicinity}
                />
              ))}
            </MapView>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: "#2e1d0b", paddingHorizontal: 20 },
  header: { flexDirection: "row", alignItems: "center", marginTop: 10 },
  welcome: { color: "#ccc", fontSize: 13 },
  username: { color: "#fff", fontSize: 16, fontWeight: "600" },
  searchBar: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 26,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: "center",
    marginTop: 24,
    elevation: 3,
  },
  sectionTitle: { color: "#fff", fontSize: 16, fontWeight: "600", marginTop: 24 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  mapContainer: {
    height: 400,
    marginTop: 10,
    borderRadius: 10,
    overflow: "hidden",
  },
  map: {
    flex: 1,
  },
  errorText: {
    color: "#ff6b6b",
    textAlign: "center",
    marginVertical: 10,
  },
});
