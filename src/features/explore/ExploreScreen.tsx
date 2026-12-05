import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { League, TeamVenue } from '../../domain/catalog';
import { LeagueMenu } from './LeagueMenu';
import { StadiumSheet } from './StadiumSheet';
import { useCatalog } from './useCatalog';
import { colors } from './theme';

const WORLD = { latitude: 25, longitude: -15, latitudeDelta: 110, longitudeDelta: 140 };

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const map = useRef<MapView>(null);
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [league, setLeague] = useState<League>();
  const [venue, setVenue] = useState<TeamVenue | null>(null);
  const { leagues, venues, loading, error, retry } = useCatalog(league?.id);
  const configured = Boolean(Constants.expoConfig?.extra?.mapsConfigured?.[Platform.OS]);

  useEffect(() => {
    if (ready) map.current?.animateToRegion(league?.region ?? WORLD, 900);
  }, [league, ready]);

  function selectLeague(next: League) {
    setVenue(null);
    setLeague(next);
    setMenuOpen(false);
    // A repeated selection also returns the camera to the league's region.
    if (ready) map.current?.animateToRegion(next.region, 900);
  }

  return (
    <View style={styles.root}>
      {configured ? (
        <MapView ref={map} provider={PROVIDER_GOOGLE} style={StyleSheet.absoluteFill} initialRegion={WORLD}
          onMapReady={() => setReady(true)} showsUserLocation={false} showsMyLocationButton={false}
          toolbarEnabled={false} showsPointsOfInterests={false} rotateEnabled={false}
          mapPadding={{ top: insets.top + 110, right: 16, bottom: insets.bottom + 280, left: 16 }}
          accessibilityLabel="Mapa de estadios de fútbol">
          {venues.map((item) => (
            <Marker key={`${item.team.id}-${item.stadium.id}`} coordinate={{ latitude: item.stadium.latitude, longitude: item.stadium.longitude }}
              title={item.team.name} description={item.stadium.name} pinColor={item.team.color}
              accessibilityLabel={`${item.team.name}. Ver estadio ${item.stadium.name}`}
              onPress={() => setVenue(item)} />
          ))}
        </MapView>
      ) : (
        <View style={styles.setup}>
          <View style={styles.globe}><Text style={styles.globeText}>◎</Text></View>
          <Text style={styles.setupTitle}>Tu próximo destino empieza aquí</Text>
          <Text style={styles.setupDescription}>Falta configurar Google Maps para mostrar el mapa en este dispositivo. Mientras tanto, puedes explorar las ligas y sus fichas.</Text>
        </View>
      )}
      <View pointerEvents="box-none" style={[styles.top, { top: insets.top + 12 }]}>
        <View style={styles.brand}><Text style={styles.wordmark}>stadya<Text style={{ color: colors.green }}>.</Text></Text><Text style={styles.tagline}>EL FÚTBOL TIENE UN LUGAR</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Ver ligas" onPress={() => setMenuOpen(true)} style={styles.menuButton}><Text style={styles.menuIcon}>☰</Text><Text style={styles.menuLabel}>Ligas</Text></Pressable>
      </View>
      <View pointerEvents="box-none" style={[styles.bottom, { bottom: insets.bottom + 12 }]}>
        <View style={styles.card}>
          <View style={styles.cardHeading}><Text style={styles.eyebrow}>{league ? league.country.toUpperCase() : 'EL MUNDO ES UNA CANCHA'}</Text>{loading && <ActivityIndicator color={colors.green} accessibilityLabel="Cargando catálogo" />}</View>
          <Text style={styles.title}>{league?.name ?? 'Descubre dónde se vive el fútbol.'}</Text>
          <Text style={styles.description}>{error ?? (league ? `${venues.length} equipos de muestra · Toca un marcador para conocer su estadio.` : 'Elige una liga y explora las historias detrás de sus estadios.')}</Text>
          {error ? <Pressable style={styles.cta} accessibilityRole="button" onPress={retry}><Text style={styles.ctaText}>Reintentar</Text></Pressable> : <Pressable style={styles.cta} accessibilityRole="button" onPress={() => setMenuOpen(true)}><Text style={styles.ctaText}>{league ? 'Cambiar liga' : 'Explorar ligas'}  ↗</Text></Pressable>}
        </View>
        {league && !loading && !venues.length && !error && <Text style={styles.notice}>Esta liga todavía no tiene equipos en el catálogo.</Text>}
        {!configured && !!venues.length && <View style={styles.previewTeams}>{venues.map((item) => <Pressable key={item.team.id} style={styles.previewTeam} accessibilityRole="button" onPress={() => setVenue(item)}><Text style={styles.previewText}>{item.team.name} ↗</Text></Pressable>)}</View>}
      </View>
      <LeagueMenu visible={menuOpen} leagues={leagues} selectedId={league?.id} onSelect={selectLeague} onClose={() => setMenuOpen(false)} />
      <StadiumSheet key={venue?.team.id ?? 'closed'} venue={venue} onClose={() => setVenue(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  top: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  brand: { backgroundColor: colors.paper, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 18, elevation: 2, boxShadow: '0 3px 14px #142c2912' },
  wordmark: { fontSize: 30, fontWeight: '800', letterSpacing: -1.8, color: colors.ink },
  tagline: { fontSize: 8, fontWeight: '700', letterSpacing: 1, color: colors.muted, marginTop: 2 },
  menuButton: { minHeight: 50, paddingHorizontal: 18, borderRadius: 25, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.paper, elevation: 2 },
  menuIcon: { fontSize: 20, color: colors.green }, menuLabel: { fontSize: 14, fontWeight: '700', color: colors.ink },
  bottom: { position: 'absolute', left: 20, right: 20 },
  card: { backgroundColor: colors.paper, borderRadius: 24, padding: 22, elevation: 3, boxShadow: '0 5px 24px #142c291a' },
  cardHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { fontSize: 10, letterSpacing: 1.5, color: colors.green, fontWeight: '700' },
  title: { color: colors.ink, fontSize: 25, lineHeight: 30, fontWeight: '700', marginTop: 10 },
  description: { fontSize: 13, lineHeight: 20, color: colors.muted, marginTop: 8 },
  cta: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start', paddingRight: 20, marginTop: 6 },
  ctaText: { color: colors.green, fontSize: 14, fontWeight: '700' },
  notice: { backgroundColor: colors.paper, padding: 12, color: colors.muted, borderRadius: 12, marginTop: 8 },
  setup: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 36, paddingBottom: 150 },
  globe: { width: 90, height: 90, borderRadius: 45, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  globeText: { color: colors.green, fontSize: 64 },
  setupTitle: { color: colors.ink, fontSize: 24, fontWeight: '700', textAlign: 'center' },
  setupDescription: { color: colors.muted, fontSize: 14, lineHeight: 22, textAlign: 'center', marginTop: 12 },
  previewTeams: { flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  previewTeam: { padding: 14, backgroundColor: colors.paper, borderRadius: 16, minHeight: 48 },
  previewText: { color: colors.green, fontSize: 12, fontWeight: '600' },
});
