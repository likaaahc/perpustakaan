import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import axios from "axios";

export default function FormScreen({ navigation }) {
  const [lokasi, setLokasi] = useState("");
  const [tanggal, setTanggal] = useState(new Date());
  const [jamMulai, setJamMulai] = useState(new Date());
  const [jamSelesai, setJamSelesai] = useState(new Date());
  const [catatan, setCatatan] = useState("");
  const [mood, setMood] = useState("");
  const [fileFoto, setFileFoto] = useState(null);
  const [previewUri, setPreviewUri] = useState(null);

  const [showTanggal, setShowTanggal] = useState(false);
  const [showJamMulai, setShowJamMulai] = useState(false);
  const [showJamSelesai, setShowJamSelesai] = useState(false);

  useEffect(() => {
    (async () => {
      const cam = await ImagePicker.requestCameraPermissionsAsync();
      const gal = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (cam.status !== "granted" || gal.status !== "granted") {
        Alert.alert("Izin ditolak", "Perlu izin untuk akses kamera dan galeri");
      }
    })();
  }, []);

  const ambilGambar = async (tipe) => {
    const result =
      tipe === "kamera"
        ? await ImagePicker.launchCameraAsync({ base64: true, quality: 0.5 })
        : await ImagePicker.launchImageLibraryAsync({ base64: true, quality: 0.5 });

    if (!result.canceled && result.assets?.length > 0) {
      const asset = result.assets[0];
      const ext = asset.uri.endsWith(".png") ? "png" : "jpeg";
      setFileFoto(`data:image/${ext};base64,${asset.base64}`);
      setPreviewUri(asset.uri);
    }
  };

  const formatDate = (date) => date.toISOString().split("T")[0];
  const formatTime = (date) => date.toTimeString().split(":").slice(0, 2).join(":");

  const simpanData = async () => {
    if (!lokasi || !catatan || !mood || !fileFoto) {
      Alert.alert("Peringatan", "Harap lengkapi semua isian.");
      return;
    }

    const now = new Date();
    const selectedDate = new Date(tanggal);
    const isFutureDate = selectedDate > now;

    if (jamSelesai < jamMulai) {
      Alert.alert("Peringatan", "Jam Selesai tidak boleh sebelum Jam Mulai");
      return;
    }

    if (isFutureDate) {
      Alert.alert("Peringatan", "Tanggal tidak boleh lebih dari hari ini.");
      return;
    }

    const data = {
      lokasi,
      tanggal: formatDate(tanggal),
      jamMulai: formatTime(jamMulai),
      jamSelesai: formatTime(jamSelesai),
      catatan,
      mood,
      fileFoto,
    };

    console.log("Data akan dikirim:", data);

    try {
      await axios.post("http://192.168.225.23:8080/review/addReviews", data, {
        headers: { "Content-Type": "application/json" },
        timeout: 10000,
      });

      Alert.alert("Berhasil", "Data berhasil disimpan");
      navigation.goBack();
    } catch (error) {
      console.error("ERROR SIMPAN:", error.message, error.response?.data);
      Alert.alert("Gagal", "Gagal menyimpan data: " + error.message);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <TextInput placeholder="Nama Perpustakaan" value={lokasi} onChangeText={setLokasi} style={styles.input} />

      <Pressable onPress={() => setShowTanggal(true)} style={styles.button}>
        <Text style={styles.buttonText}>PILIH TANGGAL</Text>
        <Text style={styles.valueText}>{formatDate(tanggal)}</Text>
      </Pressable>
      {showTanggal && (
        <DateTimePicker
          value={tanggal}
          mode="date"
          maximumDate={new Date()}
          onChange={(_, date) => {
            setShowTanggal(false);
            if (date) setTanggal(date);
          }}
        />
      )}

      <Pressable onPress={() => setShowJamMulai(true)} style={styles.button}>
        <Text style={styles.buttonText}>JAM MULAI</Text>
        <Text style={styles.valueText}>{formatTime(jamMulai)}</Text>
      </Pressable>
      {showJamMulai && (
        <DateTimePicker value={jamMulai} mode="time" onChange={(_, time) => {
          setShowJamMulai(false);
          if (time) setJamMulai(time);
        }} />
      )}

      <Pressable onPress={() => setShowJamSelesai(true)} style={styles.button}>
        <Text style={styles.buttonText}>JAM SELESAI</Text>
        <Text style={styles.valueText}>{formatTime(jamSelesai)}</Text>
      </Pressable>
      {showJamSelesai && (
        <DateTimePicker value={jamSelesai} mode="time" onChange={(_, time) => {
          setShowJamSelesai(false);
          if (time) setJamSelesai(time);
        }} />
      )}

      <TextInput placeholder="Catatan" value={catatan} onChangeText={setCatatan} style={styles.input} />
      <TextInput placeholder="Mood (happy, productive, dll)" value={mood} onChangeText={setMood} style={styles.input} />

      <Pressable style={styles.uploadButton} onPress={() => ambilGambar("kamera")}>
        <Text style={styles.uploadText}>📷 Ambil dari Kamera</Text>
      </Pressable>
      <Pressable style={styles.uploadButton} onPress={() => ambilGambar("galeri")}>
        <Text style={styles.uploadText}>🖼️ Pilih dari Galeri</Text>
      </Pressable>

      {previewUri && <Image source={{ uri: previewUri }} style={styles.image} />}

      <View style={styles.row}>
        <Pressable style={[styles.actionButton, { backgroundColor: "#777" }]} onPress={() => navigation.goBack()}>
          <Text style={styles.actionText}>BATAL</Text>
        </Pressable>
        <Pressable style={[styles.actionButton, { backgroundColor: "#4CAF50" }]} onPress={simpanData}>
          <Text style={styles.actionText}>SIMPAN</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fff",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 12,
    borderRadius: 6,
  },
  button: {
    backgroundColor: "#2196F3",
    padding: 12,
    borderRadius: 6,
    marginBottom: 8,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  valueText: {
    color: "#fff",
    fontStyle: "italic",
  },
  uploadButton: {
    backgroundColor: "#e0e0e0",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 10,
  },
  uploadText: {
    color: "#333",
    fontWeight: "bold",
  },
  image: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
    borderRadius: 10,
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 6,
  },
  actionText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
