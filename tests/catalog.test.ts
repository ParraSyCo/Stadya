import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import sample from '../data/sample-catalog.json';
import { type CatalogPackage, validateCatalog } from '../src/domain/catalog';
import { createCatalogRepository, importCatalog, type CatalogDatabase } from '../src/lib/catalogStore';

function database() {
  const sql = new DatabaseSync(':memory:');
  const connection: CatalogDatabase = {
    async execAsync(query) { sql.exec(query); },
    async runAsync(query, ...params) { return sql.prepare(query).run(...params); },
    async getAllAsync<T>(query: string, ...params: (string | number | null)[]) { return sql.prepare(query).all(...params) as T[]; },
    async withExclusiveTransactionAsync(task) {
      sql.exec('BEGIN EXCLUSIVE');
      try { await task(connection); sql.exec('COMMIT'); }
      catch (error) { sql.exec('ROLLBACK'); throw error; }
    },
  };
  return { sql, connection };
}

test('rejects invalid coordinates and dangling references before importing', () => {
  const coordinates = structuredClone(sample);
  coordinates.stadiums[0].latitude = 95;
  assert.throws(() => validateCatalog(coordinates), /Coordenadas/);
  const reference = structuredClone(sample);
  reference.tenancies[0].stadiumId = 'missing';
  assert.throws(() => validateCatalog(reference), /Referencia/);
  const duplicate = structuredClone(sample);
  duplicate.teams.push(duplicate.teams[0]);
  assert.throws(() => validateCatalog(duplicate), /duplicados/);
});

test('imports a package idempotently and isolates team markers by league', async () => {
  const { sql, connection } = database();
  try {
    await importCatalog(connection, sample);
    await importCatalog(connection, sample);
    const repository = createCatalogRepository(connection);
    assert.equal((await repository.listLeagues()).length, 2);
    const spanish = await repository.getLeagueVenues('la-liga');
    assert.deepEqual(spanish.map((item) => item.team.id).sort(), ['athletic', 'real-madrid']);
    assert.equal(spanish.find((item) => item.team.id === 'real-madrid')?.stadium.name, 'Santiago Bernabéu');
    assert.equal((await repository.getLeagueVenues('premier-league')).length, 2);
    assert.deepEqual(await repository.getLeagueVenues('unknown'), []);
  } finally { sql.close(); }
});

test('failed replacement rolls back and preserves the previous package', async () => {
  const { sql, connection } = database();
  try {
    await importCatalog(connection, sample);
    const broken = structuredClone(sample);
    broken.contentVersion = 'broken';
    broken.memberships.push(broken.memberships[0]); // DB primary key violation after deletes.
    await assert.rejects(importCatalog(connection, broken));
    assert.equal((await createCatalogRepository(connection).getLeagueVenues('la-liga')).length, 2);
    const versions = await connection.getAllAsync<{ version: string }>('SELECT version FROM catalog_meta');
    assert.equal(versions[0].version, sample.contentVersion);
  } finally { sql.close(); }
});

test('past tenancies remain stored but are not shown as current team markers', async () => {
  const { sql, connection } = database();
  try {
    const history: CatalogPackage = structuredClone(sample);
    history.tenancies[0].validTo = '2000-01-01';
    await importCatalog(connection, history);
    const venues = await createCatalogRepository(connection).getLeagueVenues('la-liga');
    assert.equal(venues.length, 1);
    assert.equal(venues[0].team.id, 'athletic');
    assert.equal((await connection.getAllAsync('SELECT * FROM tenancies')).length, 4);
  } finally { sql.close(); }
});
