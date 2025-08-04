import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Switch,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useLanguage } from "../util/LanguageContext";

export default function Account() {
  const navigation = useNavigation();
  const [nama, setNama] = useState("");
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);
  const { language, toggleLanguage } = useLanguage();

  useEffect(() => {
    const loadData = async () => {
      const storedName = await AsyncStorage.getItem("namaLengkap");
      const storedId = await AsyncStorage.getItem("userId");
      if (storedName) setNama(storedName);
      if (storedId) setUserId(parseInt(storedId));
    };
    loadData();
  }, []);

  const handleSave = async () => {
    if (!nama) {
      Alert.alert(
        language === "id" ? "Peringatan" : "Warning",
        language === "id" ? "Nama tidak boleh kosong." : "Name cannot be empty."
      );
      return;
    }

    try {
      setLoading(true);
      const storedUsername = await AsyncStorage.getItem("username");
      const storedPassword = await AsyncStorage.getItem("password");

      const response = await fetch(`http://192.168.225.23:8080/api/auth/update/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaLengkap: nama,
          username: storedUsername,
          password: storedPassword,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        await AsyncStorage.setItem("namaLengkap", nama);
        Alert.alert(
          language === "id" ? "Sukses" : "Success",
          language === "id" ? "Nama berhasil diperbarui." : "Name updated successfully."
        );
      } else {
        Alert.alert(language === "id" ? "Gagal" : "Failed", data.message || "Terjadi kesalahan.");
      }
    } catch (error) {
      Alert.alert(
        language === "id" ? "Error" : "Error",
        language === "id" ? "Gagal terhubung ke server." : "Failed to connect to server."
      );
    } finally {
      setLoading(false);
    }
  };

  const confirmLogout = () => {
    Alert.alert(
      language === "id" ? "Konfirmasi Keluar" : "Confirm Logout",
      language === "id"
        ? "Apakah Anda yakin ingin keluar?"
        : "Are you sure you want to logout?",
      [
        { text: language === "id" ? "Batal" : "Cancel", style: "cancel" },
        {
          text: language === "id" ? "Iya" : "Yes",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.clear();
            Alert.alert(
              language === "id" ? "Sukses" : "Success",
              language === "id"
                ? "Anda telah keluar dan kembali ke halaman login."
                : "You have logged out and returned to the login page.",
              [{ text: "OK", onPress: () => navigation.replace("Login") }]
            );
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{nama || (language === "id" ? "Pengguna" : "User")}</Text>

      <Text style={styles.label}>
        {language === "id" ? "Nama Lengkap" : "Full Name"}
      </Text>
      <TextInput
        style={styles.input}
        value={nama}
        onChangeText={setNama}
        placeholder={language === "id" ? "Masukkan nama lengkap" : "Enter full name"}
        placeholderTextColor="#aaa"
      />

      <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            {language === "id" ? "Simpan Perubahan" : "Save Changes"}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
        <Ionicons name="log-out-outline" size={20} color="#fff" />
        <Text style={styles.logoutText}>
          {language === "id" ? "Keluar" : "Logout"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#3a2618", padding: 24 },
  title: { fontSize: 24, fontWeight: "bold", color: "#fff", marginBottom: 32, textAlign: "center" },
  label: { color: "#fff", fontSize: 16, marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 6,
    padding: 12,
    marginBottom: 16,
  },
  saveButton: {
    backgroundColor: "#1a73e8",
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: "center",
    marginBottom: 24,
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
  logoutButton: {
    flexDirection: "row",
    backgroundColor: "#d11a2a",
    paddingVertical: 14,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "bold",
  },
  langRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
});
