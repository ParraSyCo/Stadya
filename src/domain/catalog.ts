export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

export interface League {
  id: string;
  name: string;
  country: string;
  region: MapRegion;
}

export interface Team { id: string; name: string; shortName: string; color: string }
export interface Stadium {
  id: string;
  name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  opened: number | null;
  capacity: number | null;
  history: string;
  sourceUrl: string;
  reviewedAt: string;
}

export interface Membership { leagueId: string; teamId: string; season: string }
export interface Tenancy { teamId: string; stadiumId: string; validFrom: string | null; validTo: string | null }
export interface CatalogPackage {
  schemaVersion: number;
  contentVersion: string;
  id: string;
  sample: boolean;
  leagues: League[];
  teams: Team[];
  stadiums: Stadium[];
  memberships: Membership[];
  tenancies: Tenancy[];
}

export interface TeamVenue { team: Team; stadium: Stadium }
export interface CatalogRepository {
  listLeagues(): Promise<League[]>;
  getLeagueVenues(leagueId: string): Promise<TeamVenue[]>;
}

// Validate even bundled data so the same importer can accept remote packages later.
export function validateCatalog(value: CatalogPackage): void {
  if (value.schemaVersion !== 1 || !value.contentVersion || !value.id) throw new Error('Versión de catálogo incompatible.');
  const ids = (items: { id: string }[]) => {
    const result = new Set(items.map((item) => item.id));
    if (result.size !== items.length || result.has('')) throw new Error('IDs duplicados o vacíos.');
    return result;
  };
  const leagues = ids(value.leagues);
  const teams = ids(value.teams);
  const stadiums = ids(value.stadiums);
  const coordinates = (latitude: number, longitude: number) => {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) throw new Error('Coordenadas inválidas.');
  };
  value.stadiums.forEach((stadium) => {
    coordinates(stadium.latitude, stadium.longitude);
    if (!stadium.sourceUrl.startsWith('https://') || !/^\d{4}-\d{2}-\d{2}$/.test(stadium.reviewedAt)) throw new Error('Falta procedencia del estadio.');
  });
  value.leagues.forEach(({ region }) => {
    coordinates(region.latitude, region.longitude);
    if (!(region.latitudeDelta > 0 && region.latitudeDelta <= 180 && region.longitudeDelta > 0 && region.longitudeDelta <= 360)) throw new Error('Región inválida.');
  });
  value.memberships.forEach((item) => {
    if (!leagues.has(item.leagueId) || !teams.has(item.teamId)) throw new Error('Referencia de liga o equipo inválida.');
  });
  value.tenancies.forEach((item) => {
    if (!teams.has(item.teamId) || !stadiums.has(item.stadiumId)) throw new Error('Referencia de equipo o estadio inválida.');
  });
}
