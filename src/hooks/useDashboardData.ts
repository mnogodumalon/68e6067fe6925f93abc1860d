import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Teilnehmerregistrierung, PitchPraesentation, Teambildung, Projektabgabe, Projektregistrierung, Projektdefinition, Kurzregistrierung } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [teilnehmerregistrierung, setTeilnehmerregistrierung] = useState<Teilnehmerregistrierung[]>([]);
  const [pitchPraesentation, setPitchPraesentation] = useState<PitchPraesentation[]>([]);
  const [teambildung, setTeambildung] = useState<Teambildung[]>([]);
  const [projektabgabe, setProjektabgabe] = useState<Projektabgabe[]>([]);
  const [projektregistrierung, setProjektregistrierung] = useState<Projektregistrierung[]>([]);
  const [projektdefinition, setProjektdefinition] = useState<Projektdefinition[]>([]);
  const [kurzregistrierung, setKurzregistrierung] = useState<Kurzregistrierung[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [teilnehmerregistrierungData, pitchPraesentationData, teambildungData, projektabgabeData, projektregistrierungData, projektdefinitionData, kurzregistrierungData] = await Promise.all([
        LivingAppsService.getTeilnehmerregistrierung(),
        LivingAppsService.getPitchPraesentation(),
        LivingAppsService.getTeambildung(),
        LivingAppsService.getProjektabgabe(),
        LivingAppsService.getProjektregistrierung(),
        LivingAppsService.getProjektdefinition(),
        LivingAppsService.getKurzregistrierung(),
      ]);
      setTeilnehmerregistrierung(teilnehmerregistrierungData);
      setPitchPraesentation(pitchPraesentationData);
      setTeambildung(teambildungData);
      setProjektabgabe(projektabgabeData);
      setProjektregistrierung(projektregistrierungData);
      setProjektdefinition(projektdefinitionData);
      setKurzregistrierung(kurzregistrierungData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const teilnehmerregistrierungMap = useMemo(() => {
    const m = new Map<string, Teilnehmerregistrierung>();
    teilnehmerregistrierung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [teilnehmerregistrierung]);

  const teambildungMap = useMemo(() => {
    const m = new Map<string, Teambildung>();
    teambildung.forEach(r => m.set(r.record_id, r));
    return m;
  }, [teambildung]);

  const projektdefinitionMap = useMemo(() => {
    const m = new Map<string, Projektdefinition>();
    projektdefinition.forEach(r => m.set(r.record_id, r));
    return m;
  }, [projektdefinition]);

  return { teilnehmerregistrierung, setTeilnehmerregistrierung, pitchPraesentation, setPitchPraesentation, teambildung, setTeambildung, projektabgabe, setProjektabgabe, projektregistrierung, setProjektregistrierung, projektdefinition, setProjektdefinition, kurzregistrierung, setKurzregistrierung, loading, error, fetchAll, teilnehmerregistrierungMap, teambildungMap, projektdefinitionMap };
}