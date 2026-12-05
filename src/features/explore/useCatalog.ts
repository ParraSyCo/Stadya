import { useCallback, useEffect, useState } from 'react';
import type { League, TeamVenue } from '../../domain/catalog';
import { openCatalog } from '../../lib/catalog';

export function useCatalog(leagueId: string | undefined) {
  const [attempt, setAttempt] = useState(0);
  const [leagueResult, setLeagueResult] = useState<{ attempt: number; items: League[]; error?: string }>();
  const [venueResult, setVenueResult] = useState<{ key: string; items: TeamVenue[]; error?: string }>();
  const key = `${leagueId ?? ''}:${attempt}`;
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    let active = true;
    openCatalog().then((repository) => repository.listLeagues()).then((items) => {
      if (active) setLeagueResult({ attempt, items });
    }).catch(() => { if (active) setLeagueResult({ attempt, items: [], error: 'No pudimos abrir el catálogo local.' }); });
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    let active = true;
    if (!leagueId) return;
    openCatalog().then((repository) => repository.getLeagueVenues(leagueId)).then((items) => {
      if (active) setVenueResult({ key, items });
    }).catch(() => { if (active) setVenueResult({ key, items: [], error: 'No pudimos cargar los equipos.' }); });
    return () => { active = false; };
  }, [leagueId, key]);

  const currentLeagues = leagueResult?.attempt === attempt ? leagueResult : undefined;
  const currentVenues = venueResult?.key === key ? venueResult : undefined;
  return {
    leagues: currentLeagues?.items ?? [],
    venues: currentVenues?.items ?? [],
    loading: !currentLeagues || (!!leagueId && !currentVenues),
    error: currentLeagues?.error ?? currentVenues?.error,
    retry,
  };
}
