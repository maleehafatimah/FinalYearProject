import { FlatList, StyleSheet, Text, View } from 'react-native';

import { ScreenState } from '@/components/screen-state';
import { useAsyncResource } from '@/hooks/use-async-resource';
import { getRoutes } from '@/services/transport-service';

export default function Routes() {
  const routesState = useAsyncResource(getRoutes, [], { refreshIntervalMs: 3000 });

  if (routesState.loading) {
    return <ScreenState message="Loading route information..." />;
  }

  if (!routesState.data) {
    return <ScreenState message="Unable to load routes." variant="error" />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Available Routes</Text>
      <Text style={styles.subtitle}>Campus shuttle, Pars Campus, and city pickup transport corridors</Text>

      <FlatList
        data={routesState.data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.routeName}>{item.name}</Text>
              <Text style={styles.duration}>{item.duration}</Text>
            </View>

            <Text style={styles.routeText}>
              {item.from} to {item.to}
            </Text>

            <View style={styles.badgeRow}>
              <Text style={styles.badge}>{item.category}</Text>
              <Text style={styles.badge}>Assigned buses: {item.busesAssigned}</Text>
            </View>

            <Text style={styles.stopsTitle}>Stops</Text>
            <Text style={styles.stopsText}>{item.stops.join(' -> ')}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07111F',
    padding: 20,
  },
  title: {
    fontSize: 22,
    color: '#64FFDA',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: '#9FB3C8',
    marginBottom: 20,
    lineHeight: 20,
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#112240',
    padding: 16,
    borderRadius: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#173155',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  routeName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  duration: {
    color: '#64FFDA',
    fontWeight: '700',
    fontSize: 12,
  },
  routeText: {
    color: '#D7E3F0',
    marginTop: 8,
    fontWeight: '600',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  badge: {
    color: '#A8D8FF',
    backgroundColor: '#0B1B2C',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
    fontSize: 12,
    fontWeight: '600',
  },
  stopsTitle: {
    color: '#64FFDA',
    marginTop: 12,
    fontWeight: 'bold',
  },
  stopsText: {
    color: '#CCD6F6',
    marginTop: 3,
    lineHeight: 20,
  },
});
