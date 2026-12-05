import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { League } from '../../domain/catalog';
import { colors } from './theme';

interface Props { visible: boolean; leagues: League[]; selectedId?: string; onSelect(league: League): void; onClose(): void }
export function LeagueMenu({ visible, leagues, selectedId, onSelect, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Cerrar menú de ligas" />
        <SafeAreaView edges={['bottom']} style={styles.sheet}>
          <View style={styles.heading}><View><Text style={styles.eyebrow}>ELIGE TU DESTINO</Text><Text style={styles.title}>Explorar ligas</Text></View><Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Cerrar ligas" style={styles.close}><Text style={styles.closeText}>×</Text></Pressable></View>
          <Text style={styles.description}>Cada liga, una nueva región por descubrir.</Text>
          <ScrollView contentContainerStyle={styles.list}>
            {leagues.map((league) => (
              <Pressable key={league.id} accessibilityRole="button" accessibilityState={{ selected: league.id === selectedId }} onPress={() => onSelect(league)} style={[styles.row, league.id === selectedId && styles.selected]}>
                <View style={styles.badge}><Text style={styles.badgeText}>{league.country.slice(0, 2).toUpperCase()}</Text></View>
                <View style={{ flex: 1 }}><Text style={styles.name}>{league.name}</Text><Text style={styles.country}>{league.country} · Selección de muestra</Text></View>
                <Text style={styles.arrow}>{league.id === selectedId ? '✓' : '↗'}</Text>
              </Pressable>
            ))}
            {!leagues.length && <Text style={styles.description}>El catálogo de ligas todavía no está disponible.</Text>}
          </ScrollView>
          <Text style={styles.note}>Catálogo inicial parcial · Más ligas próximamente</Text>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: '#142c2966', justifyContent: 'flex-end' },
  sheet: { maxHeight: '80%', backgroundColor: colors.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { fontSize: 10, letterSpacing: 2, color: colors.green, fontWeight: '700' },
  title: { fontSize: 28, color: colors.ink, fontWeight: '700', marginTop: 6 },
  close: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 30, color: colors.ink },
  description: { color: colors.muted, fontSize: 14, marginTop: 12, lineHeight: 21 },
  list: { gap: 12, paddingVertical: 24 },
  row: { flexDirection: 'row', gap: 14, padding: 16, alignItems: 'center', borderRadius: 18, borderWidth: 1, borderColor: colors.line },
  selected: { backgroundColor: colors.mint, borderColor: colors.green },
  badge: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontWeight: '800', color: colors.green },
  name: { fontWeight: '700', fontSize: 17, color: colors.ink },
  country: { fontSize: 12, color: colors.muted, marginTop: 4 },
  arrow: { fontSize: 22, color: colors.green },
  note: { fontSize: 12, color: colors.muted, textAlign: 'center', marginBottom: 10 },
});
