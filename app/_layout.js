import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from "react-native-toast-message";
import { useWeatherStore } from "../store/useWeatherStore";

import { StatusBar } from 'expo-status-bar';

const LAST_COORDS_KEY = "@myapp:lastCoords";

export default function RootLayout() {
  const [checking, setChecking] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);


  const { weather, loading } = useWeatherStore();

  const [showSplash, setShowSplash] = useState(true);
  const insets = useSafeAreaInsets();


  const fetchWeather = useWeatherStore((s) => s.fetchWeather);



  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2000);

    (async () => {
      try {
        const saved = await AsyncStorage.getItem(LAST_COORDS_KEY);
        console.log(saved, "weather is saved")

/*         if (saved) {
          const { lat, lon } = JSON.parse(saved);
          await fetchWeather(lat, lon, "Last Known Location");

          Toast.show({
            type: "info",
            text1: "Loaded Last Location",
            text2: "Showing cached weather 🌤️",
            visibilityTime: 2500,
          });

          setHasPermission(true);
          setChecking(false);
          return;
        } */

        let { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== "granted") {
          setHasPermission(false);
          Toast.show({
            type: "error",
            text1: "Location Permission Denied",
            text2: "Please use the Cities tab to search 🌆",
            visibilityTime: 3000,
          });
          setChecking(false);
          return;
        }

        const loc = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = loc.coords;
        
        console.log(loc.coords, "as;dfiahsdf")
        await fetchWeather(latitude, longitude, "My Location");
        await AsyncStorage.setItem(
          LAST_COORDS_KEY,
          JSON.stringify({ lat: latitude, lon: longitude })
        );
        

        setHasPermission(true);

        Toast.show({
          type: "success",
          text1: "Location Access Granted",
          text2: "Fetching weather for your current location 🌍",
          visibilityTime: 2500,
        });
      } catch (e) {
        console.warn("Location error:", e);
        setHasPermission(false);
        //console.log("catch working")
        Toast.show({
          type: "error",
          text1: "Error fetching location",
          text2: e.message || "Please try again",
          visibilityTime: 3000,
        });
      } finally {
        setChecking(false);
        //console.log("fianally working")
      }
    })();

    return () => clearTimeout(timer);
  }, []);

  if (showSplash) {
    return (
      <View style={styles.splash}>
        <Text style={styles.title}>Weather App ☀️</Text>
      </View>
    );
  }

  if (checking) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }
  
  return (
    <SafeAreaProvider style={{
      paddingBottom:insets.bottom
      }}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="dark" />
    </SafeAreaProvider>
      
    
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#87CEEB",
  },
  logo: {
    width: 150,
    height: 150,
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "white",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
