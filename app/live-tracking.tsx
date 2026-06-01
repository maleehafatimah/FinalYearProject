import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

import { ScreenState } from '@/components/screen-state';
import { type BusStop } from '@/constants/transport-data';
import { useAsyncResource } from '@/hooks/use-async-resource';
import { getLiveTrackingData, getNotifications } from '@/services/transport-service';

export default function LiveTracking() {
  const trackingState = useAsyncResource(getLiveTrackingData, [], { refreshIntervalMs: 3000 });
  const [selectedStop, setSelectedStop] = useState<BusStop | null>(null);
  const notificationsState = useAsyncResource(
    () => getNotifications(selectedStop?.id),
    [selectedStop?.id],
    { refreshIntervalMs: 3000 }
  );

  const initialRegion = useMemo(
    () => ({
      latitude: 31.457,
      longitude: 73.142,
      latitudeDelta: 0.035,
      longitudeDelta: 0.035,
    }),
    []
  );

  useEffect(() => {
    if (!selectedStop && trackingState.data?.stops.length) {
      setSelectedStop(trackingState.data.stops[0]);
    }
  }, [selectedStop, trackingState.data]);

  if (trackingState.loading) {
    return <ScreenState message="Loading live shuttle positions..." />;
  }

  if (!trackingState.data) {
    return <ScreenState message="Unable to load live tracking data." variant="error" />;
  }

  const trackingData = trackingState.data;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.mapCard}>
        <MapView style={styles.map} initialRegion={initialRegion}>
          <Polyline coordinates={trackingData.routeCoordinates} strokeWidth={4} strokeColor="#3B82F6" />

          {trackingData.stops.map((stop) => (
            <Marker
              key={`${stop.id}-${selectedStop?.id === stop.id ? 'selected' : 'normal'}`}
              coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}
              title={stop.title}
              pinColor={selectedStop?.id === stop.id ? '#FFD166' : 'green'}
            />
          ))}

          {trackingData.buses.map((bus) => (
            <Marker
              key={bus.id}
              coordinate={trackingData.routeCoordinates[bus.index]}
              title={`${bus.code} - ${bus.routeName}`}
              description={`Driver: ${bus.driverName}`}>
              <View style={[styles.busMarker, bus.status === 'Delayed' ? styles.busMarkerDelayed : null]}>
                <Text style={styles.busMarkerIcon}>BUS</Text>
                <Text style={styles.busMarkerCode}>{bus.code.replace('BUS-', '')}</Text>
              </View>
            </Marker>
          ))}
        </MapView>

        <View style={styles.overlayCard}>
          <Text style={styles.overlayTitle}>Live Tracking Summary</Text>
          <Text style={styles.overlayEta}>Next bus arrival: {trackingData.eta} mins</Text>
          <Text style={styles.overlayText}>
            GPS-style movement, stop monitoring, and route visualization are active in this module.
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Monitor a Stop</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stopList}>
        {trackingData.stops.map((stop) => (
          <TouchableOpacity
            key={stop.id}
            style={[styles.stopChip, selectedStop?.id === stop.id ? styles.stopChipActive : null]}
            onPress={() => setSelectedStop(stop)}>
            <Text style={[styles.stopChipText, selectedStop?.id === stop.id ? styles.stopChipTextActive : null]}>
              {stop.title}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.infoCard}>
        <Text style={styles.cardTitle}>Tracked Vehicles</Text>
        {trackingData.buses.map((bus) => (
          <View key={bus.id} style={styles.busRow}>
            <View>
              <Text style={styles.busCode}>{bus.code}</Text>
              <Text style={styles.busMeta}>{`${bus.routeName} - Driver: ${bus.driverName}`}</Text>
            </View>
            <View>
              <Text style={styles.busStatus}>{bus.status}</Text>
              <Text style={styles.busMeta}>
                Seats: {bus.occupiedSeats}/{bus.capacity}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.cardTitle}>Stop Alerts</Text>
        <Text style={styles.selectedStopText}>
          Selected stop: {selectedStop?.title ?? 'No stop selected'}
        </Text>
        {notificationsState.data?.length ? (
          notificationsState.data.map((item) => (
            <View key={item.id} style={styles.alertItem}>
              <Text style={styles.alertTitle}>{item.title}</Text>
              <Text style={styles.alertMessage}>{item.message}</Text>
              <Text style={styles.alertTime}>{item.createdAt}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No alerts for this stop right now.</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07111F',
  },
  content: {
    padding: 20,
    paddingBottom: 28,
  },
  mapCard: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#173155',
    marginBottom: 20,
  },
  map: {
    height: 360,
  },
  overlayCard: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    backgroundColor: 'rgba(7, 17, 31, 0.92)',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#173155',
  },
  overlayTitle: {
    color: '#F8FBFF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  overlayEta: {
    color: '#64FFDA',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 3,
  },
  overlayText: {
    color: '#A9BED1',
    fontSize: 11,
    lineHeight: 15,
  },
  busMarker: {
    minWidth: 58,
    alignItems: 'center',
    backgroundColor: '#FF4D4D',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  busMarkerDelayed: {
    backgroundColor: '#FF9F1C',
  },
  busMarkerIcon: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  busMarkerCode: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    marginTop: 1,
  },
  sectionTitle: {
    fontSize: 18,
    color: '#E7F1FB',
    fontWeight: '700',
    marginBottom: 10,
  },
  stopList: {
    gap: 10,
    paddingBottom: 8,
    marginBottom: 16,
  },
  stopChip: {
    backgroundColor: '#102742',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#173155',
  },
  stopChipActive: {
    backgroundColor: '#64FFDA',
  },
  stopChipText: {
    color: '#D7E3F0',
    fontWeight: '600',
  },
  stopChipTextActive: {
    color: '#07111F',
  },
  infoCard: {
    backgroundColor: '#0E2038',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#173155',
    marginBottom: 14,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 10,
  },
  busRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#173155',
  },
  busCode: {
    color: '#64FFDA',
    fontWeight: '700',
    marginBottom: 3,
  },
  busStatus: {
    color: '#FFD166',
    fontWeight: '700',
    textAlign: 'right',
    marginBottom: 3,
  },
  busMeta: {
    color: '#A8B8CB',
    fontSize: 13,
  },
  selectedStopText: {
    color: '#64FFDA',
    marginBottom: 10,
    fontWeight: '600',
  },
  alertItem: {
    backgroundColor: '#091827',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#14304F',
  },
  alertTitle: {
    color: '#FFFFFF',
    fontWeight: '700',
    marginBottom: 4,
  },
  alertMessage: {
    color: '#B4C6D8',
    lineHeight: 19,
    marginBottom: 4,
  },
  alertTime: {
    color: '#7FA0BC',
    fontSize: 12,
  },
  emptyText: {
    color: '#A8B8CB',
  },
});
