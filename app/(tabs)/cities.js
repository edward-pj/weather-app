import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View, } from 'react-native';
import { OPENWEATHER_KEY } from "../../config";
import { useWeatherStore } from "../../store/useWeatherStore";

const STORAGE_KEY = "@myapp:favorites";


export default function TabTwoScreen() {

  const [results, setResults] = useState([]);
  const isFocused = useIsFocused();

  const {fetchWeather, removeFavorite, weather } = useWeatherStore();
  const router = useRouter();



  const weather_for_lastUpdate = weather;

  const loadFavorites = async () => {
    try {
      const raw_result = await AsyncStorage.getItem(STORAGE_KEY);
      // Only parse if it's actually a string
      const parsedData = raw_result ? JSON.parse(raw_result) : [];
      setResults(parsedData);
    } catch (e) {
      console.error(e);
    }
  };

  const removeFavorite_cityScreen = async (item) => {
    await removeFavorite(item.id)
    loadFavorites();
/* try {
      const raw_result = await AsyncStorage.getItem(STORAGE_KEY);
      // Only parse if it's actually a string
      const parsedData = raw_result ? JSON.parse(raw_result) : [];
      const filtered = parsedData.filter((f) => f.id !== item.id);

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      console.log(parsedData, "parsed data")
      console.log(filtered, "filtered data")

      const filtered_result = await AsyncStorage.getItem(STORAGE_KEY);
      // Only parse if it's actually a string
      const filtered_result_data = filtered_result ? JSON.parse(raw_result) : [];
      console.log(filtered_result_data, "filtered_result_data")

      loadFavorites();
    } catch (e) {
      console.error(e);
    } */
  };

  //console.log(results)
  
  
  
  useEffect(() => {
    if (isFocused) {
      loadFavorites();
    }
  }, [isFocused]);



const FavoriteRow = ({ item }) => {
  const [currentWeather, setcurrentWeather] = useState([]);
  
  const weather= []

  useEffect(() => {
      const fetchWeather_for_each_city = async (item) => {

          //console.log(item, "from use effect")

          try {
            const curUrl =
              `https://api.openweathermap.org/data/2.5/weather?lat=${item.lat}&lon=${item.lon}` +
              `&units=metric&appid=${OPENWEATHER_KEY}`;
            const curRes = await fetch(curUrl);
            const curJson = await curRes.json();

            const condition = curJson.weather?.[0]?.main || "Sunny";

            

            //console.log("fetchWeather_for_each_city working")

            const weather = {
                city: item.name || item.passedName || "UNKNOWN",
                temp: Math.round(curJson.main?.temp ?? 0),
                condition: condition // or just 'condition' if the variable name matches
            };
            //console.log(weather, "printing weather")
            setcurrentWeather(weather) 
            return;
      
          } catch (e) {
            console.log(e)
          } finally {
            console.log("finally working")
          }
  };
    fetchWeather_for_each_city(item);

  }, [item]); // run once for each row

  const updateData = ()=>{
    fetchWeather(item.lat, item.lon, item.name)

    router.push('/');
  }



  return (
    <View style={styles.card}>
      <TouchableOpacity 
        style={styles.cardContent} 
        onPress={updateData}>

        <View style={styles.leftContent}>
          <Text style={styles.cityText}>{currentWeather.city}</Text>
          <Text style={styles.dateText}>last updated at {weather_for_lastUpdate.lastUpdated}</Text>
        </View>

        <View style={styles.rightContent}>
          <Text style={styles.tempText}>{currentWeather.temp}°</Text>
        </View>

      </TouchableOpacity>
      
      <View style={styles.removeRow}>
          <TouchableOpacity 
            style={styles.removeBtn} 
            onPress={()=>removeFavorite_cityScreen(item)}
          >
            <Text style={styles.removeText}>Remove</Text>
          </TouchableOpacity>
      </View>
    </View>
  );
};

  function renderFavorite({ item }) {

      //do an api call here for getting the current weather of that place 
      // but you cannot make this function async as this is used to display the things
      // instead you can make a component for the same 
    //console.log(item)
    return <FavoriteRow item={item} />;
  }

  
  return (
    
      <View style={styles.mainContainer}>
        <View style={styles.headerRow}>
           <Text style={styles.headerTitle}>Weather</Text>
           <TouchableOpacity onPress={()=>router.push('/search')} style={styles.searchIcon}>
             <Text style={{color: 'white', fontSize: 20}}>🔍</Text>
           </TouchableOpacity>
        </View>

        <View style={{ flex: 1 }}>
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={renderFavorite}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      </View>
      
      </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    paddingTop: 60,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerTitle: {
    color: '#000000',
    fontSize: 24,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 15,
    marginVertical: 6,
    borderRadius: 25,
    padding: 20,
    minHeight: 110,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  leftContent: {
    flex: 1,
  },
  rightContent: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  cityText: {
    color: '#000000',
    fontSize: 20, 
    fontWeight: '600',
    marginBottom: 0
  },
  subText: {
    color: '#8E8E93',
    fontSize: 14,
    marginTop: 0,
  },
  dateText: {
    color: '#8E8E93',
    fontSize: 14,
    marginTop: 4,
  },
  tempText: {
    color: '#000000',
    fontSize: 46, 
    fontWeight: '400',
  },
  highLowText: {
    color: '#8E8E93',
    fontSize: 14,
  },
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  removeRow: {
    marginTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f2f2f7',
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  removeIcon: {
    fontSize: 16,
    marginRight: 5,
  },
  removeText: {
    color: '#ff3b30',
    fontSize: 16,
    fontWeight: '500',
  }
});