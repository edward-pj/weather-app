import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { OPENWEATHER_KEY } from "../config";

const STORAGE_KEY = "@myapp:favorites";
const LAST_COORDS_KEY = "@myapp:lastCoords";

function formatTime(unixSeconds) {
  if (!unixSeconds) return "";
  return new Date(unixSeconds * 1000).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export const useWeatherStore = create((set, get) => ({
    favorites: [],

    lastCoords: null,
  
  saveLastCoords: async (coords) => {
    set({ lastCoords: coords });
    await AsyncStorage.setItem(LAST_COORDS_KEY, JSON.stringify(coords));
    //console.log("saving function working")
    //console.log(coords)
  },

  loadLastCoords: async () => {
    const saved = await AsyncStorage.getItem(LAST_COORDS_KEY);
    if (saved) {
      set({ lastCoords: JSON.parse(saved) });
    }
    console.log(saved, "last saved coords coming from weather store")
  },

  loadFavorites: async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      set({ favorites: JSON.parse(raw) });
    }
  },

  removeFavorite: async (id) => {
    const favorites = get().favorites;
    const filtered = favorites.filter((f) => f.id !== id);

    set({ favorites: filtered });
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  },

  addFavorite: async (item) => {
    const favorites = get().favorites;
    //console.log(favorites)

    const exists = favorites.find((f) => f.id === item.id);

     const newList = exists
      ? favorites.map((f) => (f.id === item.id ? item : f))
      : [item, ...favorites];

    set({ favorites: newList });

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newList));

    console.log(newList, "NEW list")
  },

  weather: null,
  loading: false,
  error: null,

  fetchWeather: async (lat, lon, passedName) => {
    set({ loading: true, error: null });
    try {
        
        const curUrl =
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}` +
          `&units=metric&appid=${OPENWEATHER_KEY}`;
        const curRes = await fetch(curUrl);
        const curJson = await curRes.json();

        await get().saveLastCoords({ lat, lon });

        const condition = curJson.weather?.[0]?.main || "Sunny";

        const saved = await AsyncStorage.getItem(LAST_COORDS_KEY);
        if (saved) {
        set({ lastCoords: JSON.parse(saved) });
        }
        //console.log(saved, "last saved coords coming from weather store")
        console.log("fetch weather working")
        set({
          weather: {
            city: curJson.name || passedName || "UNKNOWN",
            temp: Math.round(curJson.main?.temp ?? 0),
            condition,
            humidity: curJson.main?.humidity ?? 0,
            wind: curJson.wind?.speed ?? 0,
            feelsLike: Math.round(curJson.main?.feels_like ?? 0),
            sunrise: formatTime(curJson.sys?.sunrise),
            sunset: formatTime(curJson.sys?.sunset),
            lastUpdated: new Date().toLocaleTimeString([], {
              hour: "numeric",
              minute: "2-digit",
            }),
          },
        });
        //console.log(weather)
        set({ loading: false }); 
        return;
      
    } catch (e) {
      set({ error: e.message || "Failed to fetch weather" });
    } finally {
      set({ loading: false });
    }
  },

}))