import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { RouteOption, RouteSegment, JourneySummary } from '../services/groqService';
import { Plane, Train, Bus, Ship, CarTaxiFront, Bike, Footprints, Info, AlertCircle } from 'lucide-react-native';

export default function JourneyDetailsScreen({ route, navigation }: any) {
  const { routeOption, summary } = route.params as { routeOption: RouteOption, summary: JourneySummary };

  const getModeIcon = (mode: string) => {
    const m = mode.toLowerCase();
    switch (m) {
      case 'flight': return <Plane size={24} color="#000" />;
      case 'train': return <Train size={24} color="#000" />;
      case 'intercity_bus':
      case 'bus': return <Bus size={24} color="#000" />;
      case 'ferry': return <Ship size={24} color="#000" />;
      case 'rideshare':
      case 'taxi': return <CarTaxiFront size={24} color="#000" />;
      case 'bike':
      case 'bike_rental': return <Bike size={24} color="#000" />;
      case 'walk': return <Footprints size={24} color="#000" />;
      default: return <Info size={24} color="#000" />;
    }
  };

  const getRedirectUrl = (segment: RouteSegment) => {
    switch (segment.booking_redirect_type) {
      case 'flight_ota': return 'https://www.makemytrip.com/flights/';
      case 'bus_ota': return 'https://www.redbus.in/';
      case 'railway_portal': return 'https://www.irctc.co.in/';
      case 'rideshare_app': return 'https://m.uber.com/';
      default: return null;
    }
  };

  const attemptBooking = async (segment: RouteSegment) => {
    const finalUrl = getRedirectUrl(segment);
    if (!finalUrl) {
      Alert.alert("Booking Unavailable", "Offline purchase or direct operator required for " + segment.mode + ".");
      return;
    }
    const supported = await Linking.canOpenURL(finalUrl);
    if (supported) {
      await Linking.openURL(finalUrl);
    } else {
      Alert.alert(`Don't know how to open this URL: ${finalUrl}`);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Route Timeline</Text>
        <Text style={styles.headerSubtitle}>{summary.origin} to {summary.destination}</Text>
        <View style={styles.headerStats}>
          <Text style={styles.statText}>Duration: {routeOption.total_duration}</Text>
          <Text style={styles.statText}>Total Cost: {routeOption.total_estimated_cost}</Text>
        </View>
        <View style={styles.riskContainer}>
          <AlertCircle size={16} color={routeOption.transfer_risk_level === 'HIGH' ? '#d9534f' : '#8a6d3b'} />
          <Text style={styles.riskText}>Risk: {routeOption.transfer_risk_level} - {routeOption.risk_analysis}</Text>
        </View>
      </View>

      <ScrollView style={styles.timelineContainer} contentContainerStyle={styles.timelineContent}>
        {routeOption.segments.map((segment: RouteSegment, index: number) => (
          <View key={segment.segment_id || index.toString()} style={styles.segmentContainer}>

            <View style={styles.timelineLeft}>
              <View style={styles.iconContainer}>
                {getModeIcon(segment.mode)}
              </View>
              {index < routeOption.segments.length - 1 && (
                <View style={styles.timelineLine} />
              )}
            </View>

            <View style={styles.segmentContent}>
              <Text style={styles.segmentLocations}>
                {segment.departure_city} <Text style={{ color: '#888' }}>to</Text> {segment.arrival_city}
              </Text>

              <View style={styles.segmentDetails}>
                <Text style={styles.detailText}>{segment.operator || segment.mode}</Text>
                <Text style={styles.dot}> • </Text>
                <Text style={styles.detailText}>{segment.duration}</Text>
                <Text style={styles.dot}> • </Text>
                <Text style={styles.detailText}>{segment.estimated_cost}</Text>
              </View>

              <Text style={styles.timeText}>{segment.departure_time} - {segment.arrival_time}</Text>

              {segment.booking_redirect_type && segment.booking_redirect_type !== 'None' ? (
                <TouchableOpacity style={styles.bookButton} onPress={() => attemptBooking(segment)}>
                  <Text style={styles.bookButtonText}>Book {segment.mode}</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 50 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  headerStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  statText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  riskContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff8e1',
    padding: 10,
    borderRadius: 8,
    marginTop: 15,
  },
  riskText: {
    fontSize: 14,
    color: '#8a6d3b',
    marginLeft: 8,
    flex: 1,
  },
  timelineContainer: {
    flex: 1,
  },
  timelineContent: {
    padding: 20,
  },
  segmentContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  timelineLeft: {
    alignItems: 'center',
    marginRight: 15,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#e0e0e0',
    marginTop: -5,
    marginBottom: -25,
    zIndex: 1,
  },
  segmentContent: {
    flex: 1,
    paddingTop: 10,
    paddingBottom: 20,
  },
  segmentLocations: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 5,
  },
  segmentDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#444',
  },
  timeText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 10,
  },
  dot: {
    color: '#aaa',
  },
  bookButton: {
    backgroundColor: '#000',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 5,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
