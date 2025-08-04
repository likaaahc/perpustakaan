import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import axios from "axios";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

export default function History() {
  const [reviews, setReviews] = useState([]);
  const navigation = useNavigation();

  useFocusEffect(
    useCallback(() => {
      ambilDataReview();
    }, [])
  );

  const ambilDataReview = async () => {
    try {
      const response = await axios.get("http://192.168.225.23:8080/review/getAllReviews");
      setReviews(response.data);
    } catch (error) {
      console.log("Gagal ambil data review:", error.message);
    }
  };

  const handleDelete = (id) => {
    Alert.alert("Konfirmasi", "Yakin ingin menghapus review ini?", [
      {
        text: "Batal",
        style: "cancel",
      },
      {
        text: "Hapus",
        onPress: async () => {
          try {
            await axios.delete(`http://192.168.225.23:8080/review/${id}`);
            ambilDataReview(); 
          } catch (error) {
            Alert.alert("Gagal", "Gagal menghapus review.");
          }
        },
        style: "destructive",
      },
    ]);
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={styles.container}>
        {reviews.map((item) => {
          const fixedPath = item.fileFoto?.replace(/\\/g, "/");
          const imageUrl = fixedPath ? `http://192.168.225.23:8080/${fixedPath}` : null;

          return (
            <View key={item.id} style={styles.card}>
            <Text style={styles.label}>📍 Perpustakaan: {item.lokasi}</Text>
            <Text style={styles.text}>🗓️ Tanggal: {item.tanggal}</Text>
            <Text style={styles.text}>🕒 {item.jamMulai} - {item.jamSelesai}</Text>
            <Text style={styles.text}>📔 Catatan: {item.catatan}</Text>
            <Text style={styles.text}>🙂 Mood: {item.mood}</Text>
              {imageUrl && (
                <Image
                  source={{ uri: imageUrl + "?v=" + Date.now() }}
                  style={styles.image}
                />
              )}

              <View style={styles.buttonGroup}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => navigation.navigate("UpdateReview", { id: item.id })}
                >
                  <Ionicons name="create-outline" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(item.id)}
                >
                  <Ionicons name="trash-outline" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("FormScreen")}
      >
        <Ionicons name="add" size={32} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fff",
  },
  card: {
    marginBottom: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    backgroundColor: "#f9f9f9",
  },
  label: {
    fontWeight: "bold",
    fontSize: 16,
  },
  text: {
    marginTop: 4,
    fontSize: 14,
  },
  image: {
    width: "100%",
    height: 200,
    marginTop: 8,
    borderRadius: 10,
    resizeMode: "cover",
  },
  buttonGroup: {
    flexDirection: "row",
    marginTop: 12,
    justifyContent: "space-between",
  },
  editButton: {
    flex: 1,
    backgroundColor: "#1a73e8",
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: "center",
    marginRight: 8,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: "#d11a2a",
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    backgroundColor: "#D11A2A",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 2, height: 2 },
  },
});
