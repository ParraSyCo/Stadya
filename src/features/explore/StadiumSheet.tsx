import { useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { TeamVenue } from '../../domain/catalog';
import { colors } from './theme';

export function StadiumSheet({ venue, onClose }: { venue: TeamVenue | null; onClose(): void }) {
  const [linkError, setLinkError] = useState(false);
  if (!venue) return null;
  const { team, stadium } = venue;
  return (
    <Modal transparent visible animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Cerrar ficha del estadio" />
        <SafeAreaView edges={['bottom']} style={styles.sheet}>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.top}><Text style={styles.eyebrow}>EL HOGAR DEL EQUIPO</Text><Pressable style={styles.close} onPress={onClose} accessibilityRole="button" accessibilityLabel="Cerrar estadio"><Text style={{ fontSize: 28, color: colors.ink }}>×</Text></Pressable></View>
            <View style={[styles.teamBadge, { backgroundColor: team.color }]}><Text style={styles.teamInitials}>{team.shortName}</Text></View>
            <Text style={styles.team}>{team.name}</Text>
            <Text style={styles.title}>{stadium.name}</Text>
            <Text style={styles.location}>{stadium.city}, {stadium.country}</Text>
            <View style={styles.stats}><View style={styles.stat}><Text style={styles.statLabel}>INAUGURACIÓN</Text><Text style={styles.statValue}>{stadium.opened ?? 'Sin verificar'}</Text></View><View style={styles.stat}><Text style={styles.statLabel}>CAPACIDAD</Text><Text style={styles.statValue}>{stadium.capacity?.toLocaleString('es') ?? 'Sin verificar'}</Text></View></View>
            <Text style={styles.section}>Un lugar con historia</Text><Text style={styles.history}>{stadium.history}</Text>
            <Pressable accessibilityRole="link" onPress={() => { setLinkError(false); void Linking.openURL(stadium.sourceUrl).catch(() => setLinkError(true)); }} style={styles.source}><Text style={styles.sourceText}>Consultar fuente oficial ↗</Text></Pressable>
            {linkError && <Text style={styles.note}>No se pudo abrir la fuente. Comprueba tu conexión.</Text>}
            <Text style={styles.note}>Datos de muestra · Revisión: {stadium.reviewedAt}{'\n'}Ubicación aproximada. Catálogo parcial.</Text>
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: '#142c2966', justifyContent: 'flex-end' },
  sheet: { maxHeight: '85%', borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.paper },
  content: { padding: 24 }, top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { fontSize: 10, fontWeight: '700', letterSpacing: 2, color: colors.green },
  close: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  teamBadge: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginVertical: 12 },
  teamInitials: { color: 'white', fontWeight: '800' }, team: { color: colors.green, fontSize: 14, fontWeight: '600' },
  title: { color: colors.ink, fontSize: 30, fontWeight: '700', marginTop: 6 },
  location: { color: colors.muted, fontSize: 15, marginTop: 8 },
  stats: { flexDirection: 'row', backgroundColor: colors.mint, borderRadius: 18, padding: 18, marginVertical: 24, gap: 20 },
  stat: { flex: 1 }, statLabel: { color: colors.muted, fontSize: 10, letterSpacing: 1 },
  statValue: { color: colors.ink, fontWeight: '700', fontSize: 20, marginTop: 8 },
  section: { color: colors.ink, fontSize: 18, fontWeight: '700' },
  history: { color: colors.muted, fontSize: 15, lineHeight: 24, marginTop: 10 },
  source: { minHeight: 48, justifyContent: 'center', marginTop: 10 }, sourceText: { color: colors.green, fontWeight: '600' },
  note: { color: colors.muted, fontSize: 11, lineHeight: 18, marginTop: 8 },
});
