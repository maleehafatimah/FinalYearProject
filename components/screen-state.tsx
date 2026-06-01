import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

type ScreenStateProps = {
  message: string;
  variant?: 'loading' | 'error';
};

export function ScreenState({ message, variant = 'loading' }: ScreenStateProps) {
  return (
    <View style={styles.container}>
      {variant === 'loading' ? <ActivityIndicator color="#64FFDA" size="large" /> : null}
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07111F',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  message: {
    marginTop: 14,
    color: '#C6D6E5',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});
