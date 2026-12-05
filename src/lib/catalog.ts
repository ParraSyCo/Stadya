import { openDatabaseAsync } from 'expo-sqlite';
import sample from '../../data/sample-catalog.json';
import { createCatalogRepository, importCatalog } from './catalogStore';
import type { CatalogRepository } from '../domain/catalog';

let pending: Promise<CatalogRepository> | undefined;
export function openCatalog(): Promise<CatalogRepository> {
  pending ??= (async () => {
    const db = await openDatabaseAsync('stadya.db');
    try {
      await importCatalog(db, sample);
      return createCatalogRepository(db);
    } catch (error) {
      await db.closeAsync();
      throw error;
    }
  })().catch((error) => { pending = undefined; throw error; });
  return pending;
}
