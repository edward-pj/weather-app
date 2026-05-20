import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import { useRouter } from "expo-router";
import debounce from "lodash.debounce";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OPENWEATHER_KEY } from "../../config";
import { useWeatherStore } from "../../store/useWeatherStore";
const STORAGE_KEY = "@myapp:favorites";
const LAST_COORDS_KEY = "@myapp:lastCoords";


export default function search_screen() {

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isCityAdded, setIsCityAdded] = useState(false);
  const [favorites_for_checking, setFavorites_for_checking] = useState([]);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [selectedCity, setSelectedCity] = useState(null);
  const mapRef = useRef(null);
  const isFocused = useIsFocused();

  const insets = useSafeAreaInsets();

  var lat_for_maps = 0;
  var lon_for_maps = 0;

  const router = useRouter(); 

  const { addFavorite, weather, lastCoords, fetchWeather } = useWeatherStore();

  const handleSearch = async (text) => {
  //console.log(typeof text, "text log")
  setSnackbarMessage("Type at least 2 letters");
  setSnackbarVisible(true); 

  //console.log(query, "Searching for...");
  setLoading(true);

  try {
    const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
      text
    )}&limit=5&appid=${OPENWEATHER_KEY}`;
    const res = await fetch(url);
    const json = await res.json();
    setResults(json || []);
  } catch (e) {
    setSnackbarMessage("Search failed");
    setSnackbarVisible(true);
    console.warn(e);
  } finally {
    setLoading(false);
  }
};



  const debounced_handle_Search = useCallback(debounce(handleSearch, 50), []);

  const handleSearchChange = (text) => {
    //console.log(text, "text_log")
    setQuery(text);
    debounced_handle_Search(text);  
  };

  const checkSelectedCity = async () => {
    try {
      const raw_result = await AsyncStorage.getItem(STORAGE_KEY);
      const parsedData = raw_result ? JSON.parse(raw_result) : [];
      setFavorites_for_checking(parsedData);

    } catch (e) {
      console.error(e);
    }

  };

  useEffect(() => {
    if (isFocused) {
      checkSelectedCity();
    }
  }, [isFocused]);

  
  const handleSelectCity = (item) => {
  //console.log(item)
  setSelectedCity(item);
  //console.log(favorites_for_checking, "fav from search screen")

  
  setQuery("");
  setResults([]);

  // do an api call here to set the favourites list 
  checkSelectedCity();




  Keyboard.dismiss()
  //console.log("City selected:", item.name);
  //console.log(item.lon, item.lat, "pratham")

  if (item.lat && item.lon) fetchWeather(item.lat, item.lon, item.name);
  //console.log(weather)
  //console.log(selectedCity, "selected city things")

  mapRef.current?.animateToRegion({
    latitude: item.lat,
    longitude: item.lon,
    latitudeDelta: 0.25,
    longitudeDelta: 0.25,
  }, 2000);
  
};


  function renderResult({ item }) {
    const label = `${item.name}${item.state ? ", " + item.state : ""}${
      item.country ? ", " + item.country : ""
    }`;
    //console.log(results, "these are results")
    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={{ flex: 1 }}
          onPress={() => handleSelectCity(item)}
        >
          <Text style={styles.searchBarText}>{label}</Text>
          <Text style={styles.sub}>
            {`lat: ${item.lat.toFixed(2)} lon: ${item.lon.toFixed(2)}`}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

    if(query === ""){
      Keyboard.dismiss()
    }

  async function handleAddFavorite() {
    //console.log("add fav working")
    try {
      
      const item = {
        id: `${selectedCity.lat}_${selectedCity.lon}`,
        name: `${selectedCity.name}${selectedCity.state ? ", " + selectedCity.state : ""}${
          selectedCity.country ? ", " + selectedCity.country : ""
        }`,
        lat: selectedCity.lat,
        lon: selectedCity.lon,
      };

      checkSelectedCity();

      //console.log(item, "this is item")

      //console.log(item)

      await addFavorite(item);
      /* setSnackbarMessage(`${item.name} saved`);
      setSnackbarVisible(true); */

      //Navigate to Weather screen after adding
      
    /*   router.push({
        pathname: "/",
        params: {
          lat: item.lat,
          lon: item.lon,
          name: item.name,
        },
      }); */
    } catch (e) {
      console.warn(e);
      setSnackbarMessage("Failed to add");
      setSnackbarVisible(true);
    } finally {
      setLoading(false);
      router.push('/');
      setSelectedCity("")
    }
  }
  const activeLat = selectedCity ? selectedCity.lat : (weather?.lat ? parseFloat(weather.lat) : null);
  const activeLon = selectedCity ? selectedCity.lon : (weather?.lon ? parseFloat(weather.lon) : null);

  //console.log(selectedCity, "selectedCity")

  console.log(favorites_for_checking, "favorites_for_checking")
  return (
    <View style={[styles.mainContainer, {
        paddingTop: insets.top, 
        paddingBottom: insets.bottom
    }]}>
      
      
      
      <View style={styles.map_container}>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: lastCoords.lat,
              longitude: lastCoords.lon,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
            ref={mapRef}
          >

            {favorites_for_checking.map((fav)=>(
              
              <Marker
                 key={fav.id}
                 coordinate={{
                   latitude: fav.lat,
                   longitude: fav.lon,
                 }}
                 title={fav.name}
                 description="Saved Location"
                 pinColor="#3b82f6"
                 onPress={() => handleSelectCity(fav)}
               />
            ))
            }
             {activeLat && activeLon && (
               <Marker
                 coordinate={{
                   latitude: activeLat,
                   longitude: activeLon,
                 }}
                 title={selectedCity ? selectedCity.name : weather.city}
                 description={weather.temp ? `Temp: ${weather.temp}°C` : "Selected Location"}
                 pinColor="#ef4444"
               />
             )}
          </MapView>
      </View>

      <View style={styles.overlayTop}>
        <Text style={styles.title}>Explore</Text>
        <View style={styles.searchBar}>
          <Text style={styles.clearIcon}>🔍</Text>
          <TextInput
            value={query}
            onChangeText={handleSearchChange}
            placeholder="Search city..."
            placeholderTextColor="#94a3b8"
            style={styles.input}
            onSubmitEditing={handleSearch}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(""); setResults([]); }}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading && <ActivityIndicator color="#000" style={{ marginTop: 120 }} />}
      {results.length > 0 && (
        <View style={styles.dropdown}>
          <FlatList
            data={results}
            keyExtractor={(item, idx) => `${item.lat}_${item.lon}_${idx}`}
            renderItem={renderResult}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      )}

      

      {selectedCity && (
  <View style={styles.bottomCard}>
    <TouchableOpacity 
      style={styles.closeBtn} 
      onPress={() => setSelectedCity(null)} 
    >
      <Text style={styles.closeText}>✕</Text>
    </TouchableOpacity>
    <View style={styles.infoRow}>
      <View style={styles.leftColumn}>
        <Text style={styles.cityName}>
          {weather.city || selectedCity.name}
        </Text>
        <Text style={styles.locationSubtitle}>
          {`${selectedCity.state ? selectedCity.state + ", " : ""}${selectedCity.country || ""}`}
        </Text>
        <Text style={styles.timeSubtitle}>
          {new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' })} at {weather.lastUpdated}
        </Text>
      </View>

      <View style={styles.rightColumn}>
        <View style={styles.tempMainRow}>
          <Text style={styles.mainTempText}>{weather.temp ?? "--"}°</Text>
        </View>
      </View>
    </View>


    <View style={styles.actionRow}>

      {favorites_for_checking.some(fav => fav.id === `${selectedCity.lat}_${selectedCity.lon}`) ? (
        <View style={styles.actionBtn}>
          <Text style={[styles.actionText, { color: '#94a3b8' }]}>Added ✓</Text>
        </View>
      ) : (
        <TouchableOpacity style={styles.actionBtn} onPress={handleAddFavorite}>
          <Text style={styles.actionText}>Add</Text>
        </TouchableOpacity>
      )}
    </View>
  </View>
)}
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#0f172a',
  },

  map_container: {
    ...StyleSheet.absoluteFillObject, 
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  overlayTop: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1e293b",
    marginBottom: 12,
    textShadowColor: 'rgba(255, 255, 255, 0.75)',
    textShadowOffset: {width: -1, height: 1},
    textShadowRadius: 10,
    marginTop:30
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 15,
    paddingHorizontal: 12,
    height: 55,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  input: {
    flex: 1,
    color: "#0f172a",
    paddingVertical: 10,
    fontSize: 16,
    fontWeight: "600",
  },
  clearIcon: {
    fontSize: 18,
    color: "#64748b",
    paddingHorizontal: 4,
  },
  dropdown: {
    position: "absolute",
    left: 16,
    right: 16,
    maxHeight: 300,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 15,
    padding: 8,
    zIndex: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginTop:145
  },

  card: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  searchBarText: {
    fontSize: 16, 
    fontWeight: "700", 
    color: "#1e293b"
  },
  sub: { 
    fontSize: 12, 
    color: "#64748b", 
    marginTop: 2 
  },

  bottomInfoBox: {
    position: 'absolute',
    left: 16,
    right: 16,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    zIndex: 30,
    
  },
  bottomTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1e293b',
  },
  bottomSub: {
    fontSize: 15,
    color: '#64748b',
    marginTop: 2,
  },
  bottomCard: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 28,
    paddingTop: 20,
    paddinBottom:0,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    marginBottom:65,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  leftColumn: {
    flex: 1,
  },
  cityName: {
    fontSize: 24,
    fontWeight: '600',
    color: 'black',
    marginBottom: 4,
  },
  locationSubtitle: {
    fontSize: 15,
    color: '#a1a1aa', 
  },
  timeSubtitle: {
    fontSize: 14,
    color: '#a1a1aa',
    marginTop: 2,
  },
  rightColumn: {
    alignItems: 'flex-end',
  },
  tempMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mainTempText: {
    fontSize: 52,
    color: 'black',
    fontWeight: '300',
    marginLeft: 8,
    fontWeight:"bold",
    marginTop:15
  },
  tempRangeText: {
    fontSize: 14,
    color: '#a1a1aa',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1, 
    borderTopColor: '#f1f5f9', 
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15, 
  },
  actionText: {
    color: 'balck',
    fontSize: 18,
    fontWeight: '500',
  },
  closeBtn: {
    position: 'absolute',
    top: 10,      
    right: 15,    
    zIndex: 10,   
    padding: 5,   
    backgroundColor: '#f1f5f9', 
    borderRadius: 15, 
    width: 30,    
    height: 30,   
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20
  },
  closeText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: 'bold',
  },
});