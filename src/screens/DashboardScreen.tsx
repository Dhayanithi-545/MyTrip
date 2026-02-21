import React, { useRef, useMemo, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Keyboard } from 'react-native';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import BottomSheet, { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import * as Location from 'expo-location';
import { MapPin, Navigation } from 'lucide-react-native';

export default function DashboardScreen({ navigation }: any) {
    const bottomSheetRef = useRef<BottomSheet>(null);
    const snapPoints = useMemo(() => ['25%', '50%', '85%'], []);

    const [origin, setOrigin] = useState('');
    const [destination, setDestination] = useState('');
    const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);

    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                return;
            }
            let location = await Location.getCurrentPositionAsync({});
            setUserLocation(location);
        })();
    }, []);

    const handleSearch = () => {
        Keyboard.dismiss();
        bottomSheetRef.current?.collapse();
        navigation.navigate('Results', { origin, destination });
    };

    return (
        <View style={styles.container}>
            <MapView
                style={styles.map}
                mapType="none"
                showsUserLocation={true}
                initialRegion={{
                    latitude: userLocation?.coords.latitude || 20.5937,
                    longitude: userLocation?.coords.longitude || 78.9629,
                    latitudeDelta: 10,
                    longitudeDelta: 10,
                }}
            >
                <UrlTile urlTemplate="https://a.tile.openstreetmap.org/{z}/{x}/{y}.png" maximumZ={19} flipY={false} />
            </MapView>

            <BottomSheet
                ref={bottomSheetRef}
                index={1}
                snapPoints={snapPoints}
                keyboardBehavior="extend"
                keyboardBlurBehavior="restore"
            >
                <View style={styles.sheetContent}>
                    <Text style={styles.headerTitle}>Where to?</Text>

                    <View style={styles.inputContainer}>
                        <MapPin size={20} color="#000" style={styles.icon} />
                        <BottomSheetTextInput
                            style={styles.input}
                            placeholder="Origin (e.g. Coimbatore)"
                            value={origin}
                            onChangeText={setOrigin}
                            placeholderTextColor="#888"
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Navigation size={20} color="#000" style={styles.icon} />
                        <BottomSheetTextInput
                            style={styles.input}
                            placeholder="Destination (e.g. Paris)"
                            value={destination}
                            onChangeText={setDestination}
                            placeholderTextColor="#888"
                        />
                    </View>

                    <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
                        <Text style={styles.searchButtonText}>Find Routes</Text>
                    </TouchableOpacity>
                </View>
            </BottomSheet>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    map: { flex: 1 },
    sheetContent: {
        padding: 20,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#000',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
        borderRadius: 8,
        marginBottom: 15,
        paddingHorizontal: 15,
    },
    icon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        height: 50,
        fontSize: 16,
        color: '#000',
    },
    searchButton: {
        backgroundColor: '#000',
        borderRadius: 8,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
    },
    searchButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
