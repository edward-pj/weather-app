import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons"; // Added Ionicons for Menu
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRoute } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ImageBackground,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { useWeatherStore } from "../../store/useWeatherStore";

const LAST_COORDS_KEY = "@myapp:lastCoords";

const weatherThemes = {
  Clear: { background: require("../../assets/sunny.png"), textColor: "#fff" },
  Clouds_day: { background: require("../../assets/clouds_day.png"), textColor: "#222" },
  Clouds_night: { background: require("../../assets/clouds_night.png"), textColor: "#222" },
  Rain: { background: require("../../assets/rain.png"), textColor: "#fff" },
  Thunderstorm: { background: require("../../assets/rain.png"), textColor: "#fff" },
  Snow: { background: require("../../assets/snow.png"), textColor: "#000" },
  Night: { background: require("../../assets/night.png"), textColor: "#fff" },
  Mist: { background: require("../../assets/evening.png"), textColor: "#222" },
  Default: { background: require("../../assets/sunny.png"), textColor: "#fff" },
};

const getThemeForCondition = (condition) => {
  if (!condition) return weatherThemes.Default;

  const hour = new Date().getHours();
  const isNight = hour >= 19 || hour < 5;

  const atmosphereConditions = [
    "Mist", "Smoke", "Haze", "Dust", "Fog", 
    "Sand", "Ash", "Squall", "Tornado"
  ];

  if (condition === "Clouds" || atmosphereConditions.includes(condition)) {
    if (isNight) {
      return weatherThemes.Clouds_night;
    }
    return weatherThemes.Clouds_day;
    };
  

  if (condition === "Clear") {
    if (isNight) {
      return weatherThemes.Night;
    }
    return weatherThemes.Clear;
  }

  return weatherThemes[condition] || weatherThemes.Default;
};

export default function Tab() {
  const route = useRoute();
  const { lat, lon, name } = route.params || {};
  const { weather, loading, fetchWeather } = useWeatherStore();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    if (lat && lon) {
      await fetchWeather(lat, lon, name);
    } else {
      const saved = await AsyncStorage.getItem(LAST_COORDS_KEY);
      if (saved) {
        const { lat: savedLat, lon: savedLon } = JSON.parse(saved);
        await fetchWeather(savedLat, savedLon, "My Location");
      }
    }
    setRefreshing(false);
  };

  useEffect(() => {
    if (lat && lon) fetchWeather(lat, lon, name);
  }, [lat, lon]);

  if (loading || !weather) {
    return (
      <LinearGradient
        colors={["#56CCF2", "#2F80ED"]}
        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
      >
        <ActivityIndicator size="large" color="white" />
        <Text style={{ marginTop: 15, color: "white", fontSize: 18 }}>
          Fetching latest weather ☁️
        </Text>
      </LinearGradient>
    );
  }

  const theme = getThemeForCondition(weather.condition);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ImageBackground
        source={theme.background}
        style={styles.background}
        resizeMode="cover"
      >
        <ScrollView
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          <View style={styles.topBar}>
            <View style={styles.locationContainer}>
              <Ionicons name="location-sharp" size={24} color={theme.textColor} style={{ marginRight: 5 }} />
              <Text style={[styles.city, { color: theme.textColor }]}>
                {weather.city}
              </Text>
              
            </View>
            
          </View>
          <Text style={[styles.updated, { color: theme.textColor }]}>
              Updated: {weather.lastUpdated}
            </Text>

          <View style={styles.mainContentContainer}>
              
              <View style={styles.tempWrapper}>
                <Text style={styles.bigTemp}>{weather.temp}</Text>
                <Text style={styles.degreeSymbol}>°</Text>
              </View>
              

              <View style={styles.verticalTextWrapper}>
                <Text style={styles.verticalText}>
                   It's {weather.condition}
                </Text>
              </View>
              

          </View>
          <Text style={[styles.feels_like, { color: "#fff" }]}>
                Feels like: {weather.feelsLike ?? "—"}°
              </Text>

          <View style={styles.metricsRow}>
            <View style={styles.metricCard}>
              <MaterialCommunityIcons name="water-percent" size={32} color="#fff" style={styles.metricIcon} />
              <Text style={styles.metricLabel}>Humidity</Text>
              <Text style={styles.metricValue}>{weather.humidity}%</Text>
            </View>

            <View style={styles.metricCard}>
              <MaterialCommunityIcons name="weather-windy" size={32} color="#fff" style={styles.metricIcon} />
              <Text style={styles.metricLabel}>Wind</Text>
              <Text style={styles.metricValue}>{weather.wind} m/s</Text>
            </View>
          </View>
          
          <View style={styles.metricsRow}>
            <View style={styles.metricCard}>
              <MaterialCommunityIcons name="weather-sunset-up" size={32} color="#fff" style={styles.metricIcon} />
              <Text style={styles.metricLabel}>Sunrise</Text>
              <Text style={styles.metricValue}>{weather.sunrise}</Text>
            </View>
            <View style={styles.metricCard}>
              <MaterialCommunityIcons name="weather-sunset-down" size={32} color="#fff" style={styles.metricIcon} />
              <Text style={styles.metricLabel}>Sunset</Text>
              <Text style={styles.metricValue}>{weather.sunset}</Text>
            </View>
          </View>

        </ScrollView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, width: "100%", height: "100%" },
  
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 25,
    marginTop: 60, 
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  city: { 
    fontSize: 22, 
    fontWeight: "600", 
    letterSpacing: 1 
  },

  mainContentContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 25,
    marginTop: 23,
    height: 250,
  },
  tempWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  bigTemp: {
    fontSize: 140,
    fontWeight: "500", 
    color: "rgba(255, 255, 255)", 
    
  },
  degreeSymbol: {
    fontSize: 55,
    color: "rgba(255, 255, 255, 0.6)",
    marginTop: 30,
    fontWeight: "bold",
  },
  verticalTextWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 40, 
    height: 200, 
  },
  verticalText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '500',
    letterSpacing: 1.5,
    transform: [{ rotate: '-90deg' }],
    width: 250, 
    textAlign: 'center',
  },
  feels_like:{
    paddingHorizontal:30,
    marginTop:-50,
    marginBottom:65
  },

  metricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginTop: 15,
  },
  metricCard: {
    flex: 1,
    borderRadius: 25, 
    paddingVertical: 20,
    paddingHorizontal: 15,
    marginHorizontal: 6,
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)", 
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  metricLabel: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 4,
    color: "#fff",
    opacity: 0.9,
  },
  metricIcon: {
    marginBottom: 8,
  },
  metricValue: { 
    fontSize: 18, 
    fontWeight: "700", 
    color: "#fff" 
  },
  updated: { 
    fontSize: 12, 
    marginTop: 6, 
    opacity: 0.8, 
    paddingHorizontal: 25, 
  },

});