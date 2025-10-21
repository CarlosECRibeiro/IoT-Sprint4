import React, { useState, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

export default function FacialLogin({ navigation }: any) {
  const [permission, requestPermission] = useCameraPermissions();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const cameraRef = useRef<any>(null);

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text>Precisamos da permissão da câmera.</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.button}>
          <Text style={styles.buttonText}>Permitir</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const captureAndSend = async () => {
    if (!cameraRef.current) return;
    setLoading(true);
    const photo = await cameraRef.current.takePictureAsync({ base64: true });

    try {
      const res = await fetch("http://10.0.2.2:5000/recognize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: `data:image/jpeg;base64,${photo.base64}` }),
      });

      const data = await res.json();

      if (data.success) {
        setMessage("✅ Rosto reconhecido! Login realizado.");
        setTimeout(() => navigation.replace("Home"), 1000);
      } else {
        setMessage("❌ Rosto não reconhecido. Tente novamente.");
      }
    } catch (err) {
      setMessage("Erro ao conectar à API facial.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} ref={cameraRef} />
      <TouchableOpacity style={styles.button} onPress={captureAndSend} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Fazer Login</Text>}
      </TouchableOpacity>
      <Text style={{ color: "white", marginTop: 10 }}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#000" },
  camera: { width: "90%", height: "60%", borderRadius: 10, overflow: "hidden" },
  button: { backgroundColor: "#007AFF", padding: 15, borderRadius: 10, marginTop: 20 },
  buttonText: { color: "white", fontWeight: "bold" },
});
