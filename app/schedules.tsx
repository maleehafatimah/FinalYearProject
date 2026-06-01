import { FlatList, StyleSheet, Text, View } from 'react-native';

import { ScreenState } from '@/components/screen-state';
import { useAsyncResource } from '@/hooks/use-async-resource';
import { getSchedules } from '@/services/transport-service';

export default function Schedules() {
  const schedulesState = useAsyncResource(getSchedules, [], { refreshIntervalMs: 3000 });

  if (schedulesState.loading) {
    return <ScreenState message="Loading schedule information..." />;
  }

  if (!schedulesState.data) {
    return <ScreenState message="Unable to load schedules." variant="error" />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bus Schedules</Text>
      <Text style={styles.subtitle}>Fixed service timings for student transportation operations</Text>

      <FlatList
        data={schedulesState.data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <Text style={styles.route}>{item.route}</Text>
              <Text
                style={[
                  styles.statusBadge,
                  item.status === 'Delayed'
                    ? styles.delayedBadge
                    : item.status === 'Boarding Soon'
                      ? styles.boardingBadge
                      : styles.onTimeBadge,
                ]}>
                {item.status}
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Departure</Text>
              <Text style={styles.value}>{item.departure}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Arrival</Text>
              <Text style={styles.value}>{item.arrival}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Days</Text>
              <Text style={styles.value}>{item.serviceDays}</Text>
            </View>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  route: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
  },
  onTimeBadge: {
    backgroundColor: '#123E34',
    color: '#8FF1CD',
  },
  boardingBadge: {
    backgroundColor: '#463B12',
    color: '#FFE28A',
  },
  delayedBadge: {
    backgroundColor: '#4A1F27',
    color: '#FF9FB1',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 7,
  },
  label: {
    color: '#8892B0',
  },
  value: {
    color: '#CCD6F6',
    fontWeight: 'bold',
  },
});
