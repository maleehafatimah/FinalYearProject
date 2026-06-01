import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { ScreenState } from '@/components/screen-state';
import { useAsyncResource } from '@/hooks/use-async-resource';
import { getNotifications, getOverview } from '@/services/transport-service';

export default function HomeScreen() {
  const overviewState = useAsyncResource(getOverview, [], { refreshIntervalMs: 3000 });
  const notificationsState = useAsyncResource(() => getNotifications(), [], { refreshIntervalMs: 3000 });

  if (overviewState.loading || notificationsState.loading) {
    return <ScreenState message="Loading transportation dashboard..." />;
  }

  if (!overviewState.data || !notificationsState.data) {
    return <ScreenState message="Unable to load dashboard data." variant="error" />;
  }

  const stats = [
    { label: 'Active Buses', value: overviewState.data.activeBuses.toString() },
    { label: 'Routes', value: overviewState.data.totalRoutes.toString() },
    { label: 'Trips Today', value: overviewState.data.tripsToday.toString() },
    { label: 'Stops', value: overviewState.data.monitoredStops.toString() },
  ];

  const quickActions = [
    {
      href: '/live-tracking' as const,
      title: 'Live Tracking',
      description: 'Monitor moving buses, ETA, and stop alerts.',
    },
    {
      href: '/routes' as const,
      title: 'Routes',
      description: 'Review campus, Pars Campus, and city transport routes.',
    },
    {
      href: '/schedules' as const,
      title: 'Schedules',
      description: 'Check timings, service status, and operating days.',
    },
  ];

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.container}>
      <View style={styles.heroCard}>
        <Text style={styles.kicker}>Smart Campus Mobility</Text>
        <Text style={styles.title}>University Transportation Management System</Text>
        <Text style={styles.subtitle}>
          Student-facing mobile system for route discovery, live tracking, ETA updates, and transport notifications.
        </Text>
      </View>

      <View style={styles.statsGrid}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Core Modules</Text>
      {quickActions.map((action) => (
        <Link key={action.href} href={action.href} asChild>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonTitle}>{action.title}</Text>
            <Text style={styles.buttonText}>{action.description}</Text>
          </TouchableOpacity>
        </Link>
      ))}

      <View style={styles.noticeCard}>
        <Text style={styles.noticeTitle}>Recent Notifications</Text>
        {notificationsState.data.slice(0, 2).map((item) => (
          <View key={item.id} style={styles.noticeItem}>
            <Text style={styles.noticeItemTitle}>{item.title}</Text>
            <Text style={styles.noticeItemText}>{item.message}</Text>
          </View>
        ))}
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
    paddingBottom: 32,
  },
  heroCard: {
    backgroundColor: '#0E2038',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#173155',
    marginBottom: 18,
  },
  kicker: {
    color: '#64FFDA',
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: 'bold',
    lineHeight: 36,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#9FB3C8',
    lineHeight: 22,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#102742',
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#163352',
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
  },
  statLabel: {
    color: '#8CA5BF',
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    color: '#E7F1FB',
    fontWeight: '700',
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#0E2038',
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#173155',
    marginBottom: 12,
  },
  buttonTitle: {
    color: '#F7FBFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  buttonText: {
    color: '#9FB3C8',
    fontSize: 14,
    lineHeight: 20,
  },
  noticeCard: {
    backgroundColor: '#091827',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#14304F',
  },
  noticeTitle: {
    color: '#64FFDA',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  noticeItem: {
    marginBottom: 12,
  },
  noticeItemTitle: {
    color: '#FFFFFF',
    fontWeight: '700',
    marginBottom: 4,
  },
  noticeItemText: {
    color: '#A8B8CB',
    lineHeight: 20,
  },
});
