import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Image, TouchableOpacity, Alert } from "react-native";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";

export default function UpdateReview({ route, navigation }) {
  const { id } = route.params;
  const [review, setReview] = useState(null);
  const [showTimeEnd, setShowTimeEnd] = useState(false);

  useEffect(() => {
    const requestPermissions = async () => {
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      const galleryPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (cameraPermission.status !== "granted" || galleryPermission.status !== "granted") {
        Alert.alert("Izin diperlukan", "Aplikasi membutuhkan izin untuk mengakses kamera dan galeri");
      }
    };
    requestPermissions();

    fetchReview();
  }, []);

  const fetchReview = async () => {
    try {
      const res = await axios.get(`http://192.168.225.23:8080/review/${id}`);
      setReview(res.data);
    } catch (err) {
      console.log("Gagal ambil review:", err.message);
    }
  };

  const handleImagePick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaType: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      base64: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setReview({ ...review, fileFoto: base64Image });
    }
  };

  const handleCameraPick = async () => {
    const result = await ImagePicker.launchCameraAsync({
      base64: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setReview({ ...review, fileFoto: base64Image });
    }
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();

      formData.append("review", {
        name: "review", 
        type: "application/json",
        string: JSON.stringify({
          lokasi: review.lokasi,
          tanggal: review.tanggal,
          jamMulai: review.jamMulai,
          jamSelesai: review.jamSelesai,
          catatan: review.catatan,
          mood: review.mood,
          fileFoto: review.fileFoto?.startsWith("uploads") ? review.fileFoto : undefined,
        }),
      });

      if (review.fileFoto && review.fileFoto.startsWith("data:image")) {
        const base64Data = review.fileFoto.split("base64,")[1];

        const blob = await fetch(review.fileFoto).then(res => res.blob());

        formData.append("fileFoto", {
          uri: review.fileFoto,
          name: "foto.jpg",
          type: "image/jpeg",
        });
      }

      if (review.jamSelesai < review.jamMulai){
        Alert.alert("Peringatan", "Jam Selesai tersebut tidak boleh kurang sebelum Jam Mulai");
        return;
      }
      if (selectedDate > today) {
    Alert.alert("Peringatan", "Tanggal tidak boleh lebih dari hari ini.");
    return;
  }

      await axios.put(`http://192.168.225.23:8080/review/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      Alert.alert("Berhasil", "Review berhasil diperbarui");
      navigation.goBack();
    } catch (err) {
      console.log("Gagal update:", err.response?.data || err.message);
      Alert.alert("Gagal update", "Terjadi kesalahan saat menyimpan.");
    }
  };

  if (!review) {
    return (
      <View style={styles.center}>
        <Text>Loading review...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Lokasi (Editable) */}
      <Text style={styles.label}>📍 Lokasi</Text>
      <TextInput
        style={styles.input}
        value={review.lokasi}
        onChangeText={(text) => setReview({ ...review, lokasi: text })}
      />

      {/* Tanggal (Non-editable) */}
      <Text style={styles.label}>🗓 Tanggal</Text>
      <TextInput
        style={styles.input}
        value={review.tanggal}
        editable={false}
      />

      {/* Jam Mulai (Non-editable) */}
      <Text style={styles.label}>🕒 Jam Mulai</Text>
      <TextInput
        style={styles.input}
        value={review.jamMulai?.slice(0, 5)}
        editable={false}
      />

      {/* Jam Selesai (Editable) */}
      <Text style={styles.label}>🕔 Jam Selesai</Text>
      <TouchableOpacity onPress={() => setShowTimeEnd(true)}>
        <TextInput
          style={styles.input}
          value={review.jamSelesai?.slice(0, 5)}
          editable={false}
        />
      </TouchableOpacity>
      {showTimeEnd && (
        <DateTimePicker
          mode="time"
          value={new Date(`2000-01-01T${review.jamSelesai}`)}
          onChange={(event, selectedTime) => {
            setShowTimeEnd(false);
            if (selectedTime) {
              const jam = selectedTime.toTimeString().slice(0, 5);
              setReview({ ...review, jamSelesai: jam });
            }
          }}
        />
      )}

      {/* Catatan (Editable) */}
      <Text style={styles.label}>📔 Catatan</Text>
      <TextInput
        style={styles.input}
        value={review.catatan}
        onChangeText={(text) => setReview({ ...review, catatan: text })}
      />

      {/* Mood (Editable) */}
      <Text style={styles.label}>🙂 Mood</Text>
      <TextInput
        style={styles.input}
        value={review.mood}
        onChangeText={(text) => setReview({ ...review, mood: text })}
      />

      {/* Foto (Editable - Camera or Gallery) */}
      <Text style={styles.label}>📷 Foto</Text>
      {review.fileFoto?.startsWith("uploads") ? (
        <Image
          source={{ uri: `http://192.168.225.23:8080/${review.fileFoto.replace(/\\/g, "/")}` }}
          style={styles.image}
        />
      ) : review.fileFoto ? (
        <Image
          source={{ uri: review.fileFoto }}
          style={styles.image}
        />
      ) : (
        <Text>Tidak ada gambar</Text>
      )}
      <View style={styles.buttonContainer}>
        <Button title="Ubah Foto (Galeri)" onPress={handleImagePick} />
        <Button title="Ubah Foto (Kamera)" onPress={handleCameraPick} />
      </View>

      <View style={{ marginTop: 40 }}>
        <Button title="💾 Simpan" onPress={handleSave} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: "#fff", flex: 1 },
  label: { fontWeight: "bold", marginBottom: 4, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    borderRadius: 6,
  },
  image: {
    width: "100%",
    height: 200,
    marginVertical: 10,
    borderRadius: 10,
    resizeMode: "contain",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
});