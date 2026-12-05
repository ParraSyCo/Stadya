import { type CatalogPackage, type CatalogRepository, type League, type Stadium, type Team, validateCatalog } from '../domain/catalog';

export interface CatalogConnection {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, ...params: (string | number | null)[]): Promise<unknown>;
  getAllAsync<T>(sql: string, ...params: (string | number | null)[]): Promise<T[]>;
}
export interface CatalogDatabase extends CatalogConnection {
  withExclusiveTransactionAsync(task: (transaction: CatalogConnection) => Promise<void>): Promise<void>;
}

export async function importCatalog(db: CatalogDatabase, catalog: CatalogPackage) {
  validateCatalog(catalog);
  await db.execAsync(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS catalog_meta (id TEXT PRIMARY KEY, version TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS leagues (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS teams (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS stadiums (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS memberships (league_id TEXT REFERENCES leagues(id), team_id TEXT REFERENCES teams(id), season TEXT NOT NULL, PRIMARY KEY (league_id, team_id, season));
    CREATE TABLE IF NOT EXISTS tenancies (team_id TEXT REFERENCES teams(id), stadium_id TEXT REFERENCES stadiums(id), valid_from TEXT, valid_to TEXT);
    CREATE INDEX IF NOT EXISTS tenancy_team ON tenancies(team_id);
  `);
  // This initial store owns one sample package; remote multi-package merging is a later migration.
  await db.withExclusiveTransactionAsync(async (tx) => {
    const versions = await tx.getAllAsync<{ version: string }>('SELECT version FROM catalog_meta WHERE id = ?', catalog.id);
    if (versions[0]?.version === catalog.contentVersion) return;
    await tx.execAsync('DELETE FROM memberships; DELETE FROM tenancies; DELETE FROM leagues; DELETE FROM teams; DELETE FROM stadiums; DELETE FROM catalog_meta;');
    for (const [table, items] of [['leagues', catalog.leagues], ['teams', catalog.teams], ['stadiums', catalog.stadiums]] as const) {
      for (const item of items) await tx.runAsync(`INSERT INTO ${table} (id, payload) VALUES (?, ?)`, item.id, JSON.stringify(item));
    }
    for (const item of catalog.memberships) await tx.runAsync('INSERT INTO memberships VALUES (?, ?, ?)', item.leagueId, item.teamId, item.season);
    for (const item of catalog.tenancies) await tx.runAsync('INSERT INTO tenancies VALUES (?, ?, ?, ?)', item.teamId, item.stadiumId, item.validFrom, item.validTo);
    await tx.runAsync('INSERT INTO catalog_meta VALUES (?, ?)', catalog.id, catalog.contentVersion);
  });
}

export function createCatalogRepository(db: CatalogConnection): CatalogRepository {
  return {
    async listLeagues() {
      const rows = await db.getAllAsync<{ payload: string }>('SELECT payload FROM leagues ORDER BY id');
      return rows.map((row) => JSON.parse(row.payload) as League);
    },
    async getLeagueVenues(leagueId) {
      const rows = await db.getAllAsync<{ team: string; stadium: string }>(`
        SELECT DISTINCT t.payload AS team, s.payload AS stadium
        FROM memberships m JOIN teams t ON t.id = m.team_id
        JOIN tenancies v ON v.team_id = t.id JOIN stadiums s ON s.id = v.stadium_id
        WHERE m.league_id = ? AND v.valid_to IS NULL ORDER BY t.id`, leagueId);
      return rows.map((row) => ({ team: JSON.parse(row.team) as Team, stadium: JSON.parse(row.stadium) as Stadium }));
    },
  };
}
