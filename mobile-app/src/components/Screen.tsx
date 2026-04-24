import { SafeAreaView, ScrollView, StyleSheet, type RefreshControlProps, type ViewStyle } from 'react-native';
import type { PropsWithChildren, ReactElement } from 'react';

export function Screen({
  children,
  contentStyle,
  refreshControl,
}: PropsWithChildren<{ contentStyle?: ViewStyle; refreshControl?: ReactElement<RefreshControlProps> }>) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView refreshControl={refreshControl} contentContainerStyle={[styles.content, contentStyle]}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f6f8fc',
  },
  content: {
    padding: 20,
    gap: 16,
  },
});
