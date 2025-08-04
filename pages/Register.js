import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";

const Register = () => {
  const navigation = useNavigation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [namaLengkap, setNamaLengkap] = useState("");

  const handleRegister = async () => {
    if (!username || !password || !namaLengkap) {
      Alert.alert("Peringatan", "Semua field harus diisi.");
      return;
    }

    try {
      const response = await fetch("http://192.168.225.23:8080/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
          namaLengkap,
        }),
      });

      if (response.ok) {
        Alert.alert("Sukses", "Registrasi berhasil!");
        navigation.navigate("Login");
      } else {
        const err = await response.text();
        Alert.alert("Gagal", err || "Terjadi kesalahan saat registrasi.");
      }
    } catch (error) {
      console.error("Register error:", error);
      Alert.alert("Error", "Tidak bisa terhubung ke server.");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.wrapper}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Register</Text>

          <TextInput
            placeholder="Nama Lengkap"
            style={styles.input}
            value={namaLengkap}
            onChangeText={setNamaLengkap}
          />
          <TextInput
            placeholder="Username"
            style={styles.input}
            value={username}
            onChangeText={setUsername}
          />
          <TextInput
            placeholder="Password"
            style={styles.input}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity style={styles.registerBtn} onPress={handleRegister}>
            <Text style={styles.btnText}>Daftar</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("Login")}>
            <Text style={{ textAlign: "center", marginTop: 20 }}>
              Kembali ke Login
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 32,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 12,
    marginBottom: 16,
  },
  registerBtn: {
    backgroundColor: "#1a2c7c",
    borderRadius: 6,
    paddingVertical: 14,
    marginTop: 8,
  },
  btnText: {
    color: "#fff",
    fontWeight: "600",
    textAlign: "center",
  },
});

export default Register;
