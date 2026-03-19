import { useState, useMemo, useCallback } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { Teilnehmerregistrierung, PitchPraesentation, Teambildung, Projektabgabe, Projektregistrierung, Projektdefinition, Kurzregistrierung } from '@/types/app';
import { LivingAppsService, extractRecordId, cleanFieldsForApi } from '@/services/livingAppsService';
import { TeilnehmerregistrierungDialog } from '@/components/dialogs/TeilnehmerregistrierungDialog';
import { TeilnehmerregistrierungViewDialog } from '@/components/dialogs/TeilnehmerregistrierungViewDialog';
import { PitchPraesentationDialog } from '@/components/dialogs/PitchPraesentationDialog';
import { PitchPraesentationViewDialog } from '@/components/dialogs/PitchPraesentationViewDialog';
import { TeambildungDialog } from '@/components/dialogs/TeambildungDialog';
import { TeambildungViewDialog } from '@/components/dialogs/TeambildungViewDialog';
import { ProjektabgabeDialog } from '@/components/dialogs/ProjektabgabeDialog';
import { ProjektabgabeViewDialog } from '@/components/dialogs/ProjektabgabeViewDialog';
import { ProjektregistrierungDialog } from '@/components/dialogs/ProjektregistrierungDialog';
import { ProjektregistrierungViewDialog } from '@/components/dialogs/ProjektregistrierungViewDialog';
import { ProjektdefinitionDialog } from '@/components/dialogs/ProjektdefinitionDialog';
import { ProjektdefinitionViewDialog } from '@/components/dialogs/ProjektdefinitionViewDialog';
import { KurzregistrierungDialog } from '@/components/dialogs/KurzregistrierungDialog';
import { KurzregistrierungViewDialog } from '@/components/dialogs/KurzregistrierungViewDialog';
import { BulkEditDialog } from '@/components/dialogs/BulkEditDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PageShell } from '@/components/PageShell';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Pencil, Trash2, Plus, Filter, X, ArrowUpDown, ArrowUp, ArrowDown, Search, Copy, FileText } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

function fmtDate(d?: string) {
  if (!d) return '—';
  try { return format(parseISO(d), 'dd.MM.yyyy', { locale: de }); } catch { return d; }
}

// Field metadata per entity for bulk edit and column filters
const TEILNEHMERREGISTRIERUNG_FIELDS = [
  { key: 'gruppe', label: 'Gruppe', type: 'string/text' },
  { key: 'email', label: 'E-Mail-Adresse', type: 'string/email' },
  { key: 'telefon', label: 'Telefonnummer', type: 'string/tel' },
  { key: 'studiengang', label: 'Studiengang', type: 'string/text' },
  { key: 'vorname', label: 'Vorname', type: 'string/text' },
  { key: 'nachname', label: 'Nachname', type: 'string/text' },
  { key: 'semester', label: 'Fachsemester', type: 'number' },
  { key: 'gruppenzusammensetzung', label: 'Gruppenzusammensetzung', type: 'string/textarea' },
  { key: 'vorerfahrung', label: 'Vorerfahrung mit Projektarbeit', type: 'string/textarea' },
  { key: 'praesenation', label: 'Präsentation', type: 'file' },
  { key: 'link_zum_mvp', label: 'Link zum MVP', type: 'string/url' },
  { key: 'zusatzdatei_1', label: 'Zusatzdatei 1', type: 'file' },
  { key: 'zusatzdatei_2', label: 'Zusatzdatei 2', type: 'file' },
  { key: 'anmerkungen2', label: 'Anmerkungen', type: 'string/textarea' },
  { key: 'thema', label: 'Thema', type: 'string/textarea' },
  { key: 'anmerkungen', label: 'Anmerkungen', type: 'string/textarea' },
  { key: 'ich_bin_noch_aktiv', label: 'Ich bin noch aktiv', type: 'lookup/radio', options: [{ key: 'ja', label: 'ja' }, { key: 'nein', label: 'nein' }] },
  { key: 'abgegeben', label: 'Abgegeben', type: 'lookup/radio', options: [{ key: 'unvollstaendig', label: 'unvollständig' }, { key: 'nein', label: 'nein' }, { key: 'ja', label: 'ja' }] },
  { key: 'studienarbeit', label: 'Studienarbeit', type: 'file' },
  { key: 'matrikelnummer', label: 'Matrikelnummer', type: 'string/text' },
];
const PITCHPRAESENTATION_FIELDS = [
  { key: 'pitch_datum', label: 'Pitch-Termin', type: 'date/datetimeminute' },
  { key: 'pitch_dauer', label: 'Präsentationsdauer (Minuten)', type: 'number' },
  { key: 'pitch_folien', label: 'Pitch-Folien', type: 'file' },
  { key: 'demo_material', label: 'Demo-Material', type: 'file' },
  { key: 'umsetzbarkeit_bewertung', label: 'Umsetzbarkeit', type: 'lookup/select', options: [{ key: 'sehr_gut', label: 'Sehr gut (1)' }, { key: 'gut', label: 'Gut (2)' }, { key: 'befriedigend', label: 'Befriedigend (3)' }, { key: 'ausreichend', label: 'Ausreichend (4)' }, { key: 'mangelhaft', label: 'Mangelhaft (5)' }] },
  { key: 'praesentation_bewertung', label: 'Präsentationsqualität', type: 'lookup/select', options: [{ key: 'sehr_gut', label: 'Sehr gut (1)' }, { key: 'gut', label: 'Gut (2)' }, { key: 'befriedigend', label: 'Befriedigend (3)' }, { key: 'ausreichend', label: 'Ausreichend (4)' }, { key: 'mangelhaft', label: 'Mangelhaft (5)' }] },
  { key: 'feedback', label: 'Feedback', type: 'string/textarea' },
  { key: 'projekt_pitch', label: 'Projekt', type: 'applookup/select', targetEntity: 'projektdefinition', targetAppId: 'PROJEKTDEFINITION', displayField: 'loesung_beschreibung' },
  { key: 'innovation_bewertung', label: 'Innovation', type: 'lookup/select', options: [{ key: 'befriedigend', label: 'Befriedigend (3)' }, { key: 'ausreichend', label: 'Ausreichend (4)' }, { key: 'sehr_gut', label: 'Sehr gut (1)' }, { key: 'gut', label: 'Gut (2)' }, { key: 'mangelhaft', label: 'Mangelhaft (5)' }] },
];
const TEAMBILDUNG_FIELDS = [
  { key: 'teammitglieder', label: 'Teammitglieder', type: 'multipleapplookup/select', targetEntity: 'teilnehmerregistrierung', targetAppId: 'TEILNEHMERREGISTRIERUNG', displayField: 'gruppe' },
  { key: 'kontakt_email', label: 'Team-Kontakt E-Mail', type: 'string/email' },
  { key: 'teamname', label: 'Teamname', type: 'string/text' },
  { key: 'teamleiter', label: 'Teamleiter', type: 'applookup/select', targetEntity: 'teilnehmerregistrierung', targetAppId: 'TEILNEHMERREGISTRIERUNG', displayField: 'gruppe' },
];
const PROJEKTABGABE_FIELDS = [
  { key: 'projekt', label: 'Projekt', type: 'applookup/select', targetEntity: 'projektdefinition', targetAppId: 'PROJEKTDEFINITION', displayField: 'loesung_beschreibung' },
  { key: 'praesentation', label: 'Präsentationsfolien', type: 'file' },
  { key: 'business_model_canvas_final', label: 'Finales Business Model Canvas', type: 'file' },
  { key: 'abgabe_datum', label: 'Abgabedatum', type: 'date/date' },
  { key: 'projektzusammenfassung', label: 'Kurze Projektzusammenfassung', type: 'string/textarea' },
  { key: 'lessons_learned', label: 'Lessons Learned', type: 'string/textarea' },
  { key: 'projektdokumentation', label: 'Projektdokumentation', type: 'file' },
  { key: 'zusaetzliche_materialien', label: 'Zusätzliche Materialien', type: 'file' },
];
const PROJEKTREGISTRIERUNG_FIELDS = [
  { key: 'projekt_problembereich', label: 'Problembereich', type: 'lookup/select', options: [{ key: 'gesundheitswesen', label: 'Gesundheitswesen' }, { key: 'bildung', label: 'Bildung' }, { key: 'umwelt', label: 'Umwelt und Nachhaltigkeit' }, { key: 'mobilitaet', label: 'Mobilität und Transport' }, { key: 'digitalisierung', label: 'Digitalisierung' }, { key: 'soziale_probleme', label: 'Soziale Probleme' }, { key: 'wirtschaft', label: 'Wirtschaft und Finanzen' }, { key: 'energie', label: 'Energie' }] },
  { key: 'projekt_problem', label: 'Konkretes Problem', type: 'string/textarea' },
  { key: 'projekt_zielgruppe', label: 'Zielgruppe', type: 'string/textarea' },
  { key: 'team_auswahl', label: 'Mein Team', type: 'applookup/select', targetEntity: 'teambildung', targetAppId: 'TEAMBILDUNG', displayField: 'teamname' },
  { key: 'projekt_loesung', label: 'Eure Lösung', type: 'string/textarea' },
];
const PROJEKTDEFINITION_FIELDS = [
  { key: 'problembereich', label: 'Problembereich', type: 'lookup/select', options: [{ key: 'gesundheitswesen', label: 'Gesundheitswesen' }, { key: 'bildung', label: 'Bildung' }, { key: 'umwelt', label: 'Umwelt und Nachhaltigkeit' }, { key: 'mobilitaet', label: 'Mobilität und Transport' }, { key: 'digitalisierung', label: 'Digitalisierung' }, { key: 'soziale_probleme', label: 'Soziale Probleme' }, { key: 'wirtschaft', label: 'Wirtschaft und Finanzen' }, { key: 'energie', label: 'Energie' }] },
  { key: 'loesung_beschreibung', label: 'Lösungsansatz', type: 'string/textarea' },
  { key: 'zielgruppe', label: 'Zielgruppe', type: 'string/textarea' },
  { key: 'preismodell', label: 'Preismodell', type: 'string/textarea' },
  { key: 'business_model_canvas', label: 'Business Model Canvas', type: 'file' },
  { key: 'team', label: 'Team', type: 'applookup/select', targetEntity: 'teambildung', targetAppId: 'TEAMBILDUNG', displayField: 'teamname' },
  { key: 'problem_beschreibung', label: 'Spezifisches Problem', type: 'string/textarea' },
  { key: 'marketingkonzept', label: 'Marketingkonzept', type: 'string/textarea' },
];
const KURZREGISTRIERUNG_FIELDS = [
  { key: 'vorname', label: 'Vorname', type: 'string/text' },
  { key: 'nachname', label: 'Nachname', type: 'string/text' },
  { key: 'email', label: 'E-Mail-Adresse', type: 'string/email' },
];

const ENTITY_TABS = [
  { key: 'teilnehmerregistrierung', label: 'Teilnehmerregistrierung', pascal: 'Teilnehmerregistrierung' },
  { key: 'pitch_praesentation', label: 'Pitch-Präsentation', pascal: 'PitchPraesentation' },
  { key: 'teambildung', label: 'Teambildung', pascal: 'Teambildung' },
  { key: 'projektabgabe', label: 'Projektabgabe', pascal: 'Projektabgabe' },
  { key: 'projektregistrierung', label: 'Projektregistrierung', pascal: 'Projektregistrierung' },
  { key: 'projektdefinition', label: 'Projektdefinition', pascal: 'Projektdefinition' },
  { key: 'kurzregistrierung', label: 'Kurzregistrierung', pascal: 'Kurzregistrierung' },
] as const;

type EntityKey = typeof ENTITY_TABS[number]['key'];

export default function AdminPage() {
  const data = useDashboardData();
  const { loading, error, fetchAll } = data;

  const [activeTab, setActiveTab] = useState<EntityKey>('teilnehmerregistrierung');
  const [selectedIds, setSelectedIds] = useState<Record<EntityKey, Set<string>>>(() => ({
    teilnehmerregistrierung: new Set(),
    pitch_praesentation: new Set(),
    teambildung: new Set(),
    projektabgabe: new Set(),
    projektregistrierung: new Set(),
    projektdefinition: new Set(),
    kurzregistrierung: new Set(),
  }));
  const [filters, setFilters] = useState<Record<EntityKey, Record<string, string>>>(() => ({
    teilnehmerregistrierung: {},
    pitch_praesentation: {},
    teambildung: {},
    projektabgabe: {},
    projektregistrierung: {},
    projektdefinition: {},
    kurzregistrierung: {},
  }));
  const [showFilters, setShowFilters] = useState(false);
  const [dialogState, setDialogState] = useState<{ entity: EntityKey; record: any } | null>(null);
  const [createEntity, setCreateEntity] = useState<EntityKey | null>(null);
  const [deleteTargets, setDeleteTargets] = useState<{ entity: EntityKey; ids: string[] } | null>(null);
  const [bulkEditOpen, setBulkEditOpen] = useState<EntityKey | null>(null);
  const [viewState, setViewState] = useState<{ entity: EntityKey; record: any } | null>(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [sortKey, setSortKey] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [search, setSearch] = useState('');

  const getRecords = useCallback((entity: EntityKey) => {
    switch (entity) {
      case 'teilnehmerregistrierung': return (data as any).teilnehmerregistrierung as Teilnehmerregistrierung[] ?? [];
      case 'pitch_praesentation': return (data as any).pitchPraesentation as PitchPraesentation[] ?? [];
      case 'teambildung': return (data as any).teambildung as Teambildung[] ?? [];
      case 'projektabgabe': return (data as any).projektabgabe as Projektabgabe[] ?? [];
      case 'projektregistrierung': return (data as any).projektregistrierung as Projektregistrierung[] ?? [];
      case 'projektdefinition': return (data as any).projektdefinition as Projektdefinition[] ?? [];
      case 'kurzregistrierung': return (data as any).kurzregistrierung as Kurzregistrierung[] ?? [];
      default: return [];
    }
  }, [data]);

  const getLookupLists = useCallback((entity: EntityKey) => {
    const lists: Record<string, any[]> = {};
    switch (entity) {
      case 'pitch_praesentation':
        lists.projektdefinitionList = (data as any).projektdefinition ?? [];
        break;
      case 'teambildung':
        lists.teilnehmerregistrierungList = (data as any).teilnehmerregistrierung ?? [];
        break;
      case 'projektabgabe':
        lists.projektdefinitionList = (data as any).projektdefinition ?? [];
        break;
      case 'projektregistrierung':
        lists.teambildungList = (data as any).teambildung ?? [];
        break;
      case 'projektdefinition':
        lists.teambildungList = (data as any).teambildung ?? [];
        break;
    }
    return lists;
  }, [data]);

  const getApplookupDisplay = useCallback((entity: EntityKey, fieldKey: string, url?: unknown) => {
    if (!url) return '—';
    const id = extractRecordId(url);
    if (!id) return '—';
    const lists = getLookupLists(entity);
    void fieldKey; // ensure used for noUnusedParameters
    if (entity === 'pitch_praesentation' && fieldKey === 'projekt_pitch') {
      const match = (lists.projektdefinitionList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.loesung_beschreibung ?? '—';
    }
    if (entity === 'teambildung' && fieldKey === 'teammitglieder') {
      const match = (lists.teilnehmerregistrierungList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.gruppe ?? '—';
    }
    if (entity === 'teambildung' && fieldKey === 'teamleiter') {
      const match = (lists.teilnehmerregistrierungList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.gruppe ?? '—';
    }
    if (entity === 'projektabgabe' && fieldKey === 'projekt') {
      const match = (lists.projektdefinitionList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.loesung_beschreibung ?? '—';
    }
    if (entity === 'projektregistrierung' && fieldKey === 'team_auswahl') {
      const match = (lists.teambildungList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.teamname ?? '—';
    }
    if (entity === 'projektdefinition' && fieldKey === 'team') {
      const match = (lists.teambildungList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.teamname ?? '—';
    }
    return String(url);
  }, [getLookupLists]);

  const getFieldMeta = useCallback((entity: EntityKey) => {
    switch (entity) {
      case 'teilnehmerregistrierung': return TEILNEHMERREGISTRIERUNG_FIELDS;
      case 'pitch_praesentation': return PITCHPRAESENTATION_FIELDS;
      case 'teambildung': return TEAMBILDUNG_FIELDS;
      case 'projektabgabe': return PROJEKTABGABE_FIELDS;
      case 'projektregistrierung': return PROJEKTREGISTRIERUNG_FIELDS;
      case 'projektdefinition': return PROJEKTDEFINITION_FIELDS;
      case 'kurzregistrierung': return KURZREGISTRIERUNG_FIELDS;
      default: return [];
    }
  }, []);

  const getFilteredRecords = useCallback((entity: EntityKey) => {
    const records = getRecords(entity);
    const s = search.toLowerCase();
    const searched = !s ? records : records.filter((r: any) => {
      return Object.values(r.fields).some((v: any) => {
        if (v == null) return false;
        if (Array.isArray(v)) return v.some((item: any) => typeof item === 'object' && item !== null && 'label' in item ? String((item as any).label).toLowerCase().includes(s) : String(item).toLowerCase().includes(s));
        if (typeof v === 'object' && 'label' in (v as any)) return String((v as any).label).toLowerCase().includes(s);
        return String(v).toLowerCase().includes(s);
      });
    });
    const entityFilters = filters[entity] ?? {};
    const fieldMeta = getFieldMeta(entity);
    return searched.filter((r: any) => {
      return fieldMeta.every((fm: any) => {
        const fv = entityFilters[fm.key];
        if (!fv || fv === '') return true;
        const val = r.fields?.[fm.key];
        if (fm.type === 'bool') {
          if (fv === 'true') return val === true;
          if (fv === 'false') return val !== true;
          return true;
        }
        if (fm.type === 'lookup/select' || fm.type === 'lookup/radio') {
          const label = val && typeof val === 'object' && 'label' in val ? val.label : '';
          return String(label).toLowerCase().includes(fv.toLowerCase());
        }
        if (fm.type.includes('multiplelookup')) {
          if (!Array.isArray(val)) return false;
          return val.some((item: any) => String(item?.label ?? '').toLowerCase().includes(fv.toLowerCase()));
        }
        if (fm.type.includes('applookup')) {
          const display = getApplookupDisplay(entity, fm.key, val);
          return String(display).toLowerCase().includes(fv.toLowerCase());
        }
        return String(val ?? '').toLowerCase().includes(fv.toLowerCase());
      });
    });
  }, [getRecords, filters, getFieldMeta, getApplookupDisplay, search]);

  function toggleSort(key: string) {
    if (sortKey === key) {
      if (sortDir === 'asc') setSortDir('desc');
      else { setSortKey(''); setSortDir('asc'); }
    } else { setSortKey(key); setSortDir('asc'); }
  }

  function sortRecords<T extends { fields: Record<string, any> }>(recs: T[]): T[] {
    if (!sortKey) return recs;
    return [...recs].sort((a, b) => {
      let va: any = a.fields[sortKey], vb: any = b.fields[sortKey];
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === 'object' && 'label' in va) va = va.label;
      if (typeof vb === 'object' && 'label' in vb) vb = vb.label;
      if (typeof va === 'number' && typeof vb === 'number') return sortDir === 'asc' ? va - vb : vb - va;
      return sortDir === 'asc' ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
    });
  }

  const toggleSelect = useCallback((entity: EntityKey, id: string) => {
    setSelectedIds(prev => {
      const next = { ...prev, [entity]: new Set(prev[entity]) };
      if (next[entity].has(id)) next[entity].delete(id);
      else next[entity].add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback((entity: EntityKey) => {
    const filtered = getFilteredRecords(entity);
    setSelectedIds(prev => {
      const allSelected = filtered.every((r: any) => prev[entity].has(r.record_id));
      const next = { ...prev, [entity]: new Set(prev[entity]) };
      if (allSelected) {
        filtered.forEach((r: any) => next[entity].delete(r.record_id));
      } else {
        filtered.forEach((r: any) => next[entity].add(r.record_id));
      }
      return next;
    });
  }, [getFilteredRecords]);

  const clearSelection = useCallback((entity: EntityKey) => {
    setSelectedIds(prev => ({ ...prev, [entity]: new Set() }));
  }, []);

  const getServiceMethods = useCallback((entity: EntityKey) => {
    switch (entity) {
      case 'teilnehmerregistrierung': return {
        create: (fields: any) => LivingAppsService.createTeilnehmerregistrierungEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateTeilnehmerregistrierungEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteTeilnehmerregistrierungEntry(id),
      };
      case 'pitch_praesentation': return {
        create: (fields: any) => LivingAppsService.createPitchPraesentationEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updatePitchPraesentationEntry(id, fields),
        remove: (id: string) => LivingAppsService.deletePitchPraesentationEntry(id),
      };
      case 'teambildung': return {
        create: (fields: any) => LivingAppsService.createTeambildungEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateTeambildungEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteTeambildungEntry(id),
      };
      case 'projektabgabe': return {
        create: (fields: any) => LivingAppsService.createProjektabgabeEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateProjektabgabeEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteProjektabgabeEntry(id),
      };
      case 'projektregistrierung': return {
        create: (fields: any) => LivingAppsService.createProjektregistrierungEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateProjektregistrierungEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteProjektregistrierungEntry(id),
      };
      case 'projektdefinition': return {
        create: (fields: any) => LivingAppsService.createProjektdefinitionEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateProjektdefinitionEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteProjektdefinitionEntry(id),
      };
      case 'kurzregistrierung': return {
        create: (fields: any) => LivingAppsService.createKurzregistrierungEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateKurzregistrierungEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteKurzregistrierungEntry(id),
      };
      default: return null;
    }
  }, []);

  async function handleCreate(entity: EntityKey, fields: any) {
    const svc = getServiceMethods(entity);
    if (!svc) return;
    await svc.create(fields);
    fetchAll();
    setCreateEntity(null);
  }

  async function handleUpdate(fields: any) {
    if (!dialogState) return;
    const svc = getServiceMethods(dialogState.entity);
    if (!svc) return;
    await svc.update(dialogState.record.record_id, fields);
    fetchAll();
    setDialogState(null);
  }

  async function handleBulkDelete() {
    if (!deleteTargets) return;
    const svc = getServiceMethods(deleteTargets.entity);
    if (!svc) return;
    setBulkLoading(true);
    try {
      for (const id of deleteTargets.ids) {
        await svc.remove(id);
      }
      clearSelection(deleteTargets.entity);
      fetchAll();
    } finally {
      setBulkLoading(false);
      setDeleteTargets(null);
    }
  }

  async function handleBulkClone() {
    const svc = getServiceMethods(activeTab);
    if (!svc) return;
    setBulkLoading(true);
    try {
      const records = getRecords(activeTab);
      const ids = Array.from(selectedIds[activeTab]);
      for (const id of ids) {
        const rec = records.find((r: any) => r.record_id === id);
        if (!rec) continue;
        const clean = cleanFieldsForApi(rec.fields, activeTab);
        await svc.create(clean as any);
      }
      clearSelection(activeTab);
      fetchAll();
    } finally {
      setBulkLoading(false);
    }
  }

  async function handleBulkEdit(fieldKey: string, value: any) {
    if (!bulkEditOpen) return;
    const svc = getServiceMethods(bulkEditOpen);
    if (!svc) return;
    setBulkLoading(true);
    try {
      const ids = Array.from(selectedIds[bulkEditOpen]);
      for (const id of ids) {
        await svc.update(id, { [fieldKey]: value });
      }
      clearSelection(bulkEditOpen);
      fetchAll();
    } finally {
      setBulkLoading(false);
      setBulkEditOpen(null);
    }
  }

  function updateFilter(entity: EntityKey, fieldKey: string, value: string) {
    setFilters(prev => ({
      ...prev,
      [entity]: { ...prev[entity], [fieldKey]: value },
    }));
  }

  function clearEntityFilters(entity: EntityKey) {
    setFilters(prev => ({ ...prev, [entity]: {} }));
  }

  const activeFilterCount = useMemo(() => {
    const f = filters[activeTab] ?? {};
    return Object.values(f).filter(v => v && v !== '').length;
  }, [filters, activeTab]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <p className="text-destructive">{error.message}</p>
        <Button onClick={fetchAll}>Erneut versuchen</Button>
      </div>
    );
  }

  const filtered = getFilteredRecords(activeTab);
  const sel = selectedIds[activeTab];
  const allFiltered = filtered.every((r: any) => sel.has(r.record_id)) && filtered.length > 0;
  const fieldMeta = getFieldMeta(activeTab);

  return (
    <PageShell
      title="Verwaltung"
      subtitle="Alle Daten verwalten"
      action={
        <Button onClick={() => setCreateEntity(activeTab)} className="shrink-0">
          <Plus className="h-4 w-4 mr-2" /> Hinzufügen
        </Button>
      }
    >
      <div className="flex gap-2 flex-wrap">
        {ENTITY_TABS.map(tab => {
          const count = getRecords(tab.key).length;
          return (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setSearch(''); setSortKey(''); setSortDir('asc'); fetchAll(); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === tab.key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {tab.label}
              <Badge variant="secondary" className="ml-1 text-xs">{count}</Badge>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Suchen..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          <Button variant="outline" size="sm" onClick={() => setShowFilters(f => !f)} className="gap-2">
            <Filter className="h-4 w-4" />
            Filtern
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="ml-1">{activeFilterCount}</Badge>
            )}
          </Button>
          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" onClick={() => clearEntityFilters(activeTab)}>
              Filter zurücksetzen
            </Button>
          )}
        </div>
        {sel.size > 0 && (
          <div className="flex items-center gap-2 flex-wrap bg-muted/60 rounded-lg px-3 py-1.5">
            <span className="text-sm font-medium">{sel.size} ausgewählt</span>
            <Button variant="outline" size="sm" onClick={() => setBulkEditOpen(activeTab)}>
              <Pencil className="h-3.5 w-3.5 sm:mr-1" /> <span className="hidden sm:inline">Feld bearbeiten</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleBulkClone()}>
              <Copy className="h-3.5 w-3.5 sm:mr-1" /> <span className="hidden sm:inline">Kopieren</span>
            </Button>
            <Button variant="destructive" size="sm" onClick={() => setDeleteTargets({ entity: activeTab, ids: Array.from(sel) })}>
              <Trash2 className="h-3.5 w-3.5 sm:mr-1" /> <span className="hidden sm:inline">Ausgewählte löschen</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => clearSelection(activeTab)}>
              <X className="h-3.5 w-3.5 sm:mr-1" /> <span className="hidden sm:inline">Auswahl aufheben</span>
            </Button>
          </div>
        )}
      </div>

      {showFilters && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 p-4 rounded-lg border bg-muted/30">
          {fieldMeta.map((fm: any) => (
            <div key={fm.key} className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">{fm.label}</label>
              {fm.type === 'bool' ? (
                <Select value={filters[activeTab]?.[fm.key] ?? ''} onValueChange={v => updateFilter(activeTab, fm.key, v === 'all' ? '' : v)}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Alle" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle</SelectItem>
                    <SelectItem value="true">Ja</SelectItem>
                    <SelectItem value="false">Nein</SelectItem>
                  </SelectContent>
                </Select>
              ) : fm.type === 'lookup/select' || fm.type === 'lookup/radio' ? (
                <Select value={filters[activeTab]?.[fm.key] ?? ''} onValueChange={v => updateFilter(activeTab, fm.key, v === 'all' ? '' : v)}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Alle" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle</SelectItem>
                    {fm.options?.map((o: any) => (
                      <SelectItem key={o.key} value={o.label}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  className="h-8 text-xs"
                  placeholder="Filtern..."
                  value={filters[activeTab]?.[fm.key] ?? ''}
                  onChange={e => updateFilter(activeTab, fm.key, e.target.value)}
                />
              )}
            </div>
          ))}
        </div>
      )}

      <div className="rounded-[27px] bg-card shadow-lg overflow-x-auto">
        <Table className="[&_tbody_td]:px-6 [&_tbody_td]:py-2 [&_tbody_td]:text-base [&_tbody_td]:font-medium [&_tbody_tr:first-child_td]:pt-6 [&_tbody_tr:last-child_td]:pb-10">
          <TableHeader className="bg-secondary">
            <TableRow className="border-b border-input">
              <TableHead className="w-10 px-6">
                <Checkbox
                  checked={allFiltered}
                  onCheckedChange={() => toggleSelectAll(activeTab)}
                />
              </TableHead>
              {fieldMeta.map((fm: any) => (
                <TableHead key={fm.key} className="uppercase text-xs font-semibold text-secondary-foreground tracking-wider px-6 cursor-pointer select-none hover:text-foreground transition-colors" onClick={() => toggleSort(fm.key)}>
                  <span className="inline-flex items-center gap-1">
                    {fm.label}
                    {sortKey === fm.key ? (sortDir === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} className="opacity-30" />}
                  </span>
                </TableHead>
              ))}
              <TableHead className="w-24 uppercase text-xs font-semibold text-secondary-foreground tracking-wider px-6">Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortRecords(filtered).map((record: any) => (
              <TableRow key={record.record_id} className={`transition-colors cursor-pointer ${sel.has(record.record_id) ? "bg-primary/5" : "hover:bg-muted/50"}`} onClick={(e) => { if ((e.target as HTMLElement).closest('button, [role="checkbox"]')) return; setViewState({ entity: activeTab, record }); }}>
                <TableCell>
                  <Checkbox
                    checked={sel.has(record.record_id)}
                    onCheckedChange={() => toggleSelect(activeTab, record.record_id)}
                  />
                </TableCell>
                {fieldMeta.map((fm: any) => {
                  const val = record.fields?.[fm.key];
                  if (fm.type === 'bool') {
                    return (
                      <TableCell key={fm.key}>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          val ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                        }`}>
                          {val ? 'Ja' : 'Nein'}
                        </span>
                      </TableCell>
                    );
                  }
                  if (fm.type === 'lookup/select' || fm.type === 'lookup/radio') {
                    return <TableCell key={fm.key}><span className="inline-flex items-center bg-secondary border border-[#bfdbfe] text-[#2563eb] rounded-[10px] px-2 py-1 text-sm font-medium">{val?.label ?? '—'}</span></TableCell>;
                  }
                  if (fm.type.includes('multiplelookup')) {
                    return <TableCell key={fm.key}>{Array.isArray(val) ? val.map((v: any) => v?.label ?? v).join(', ') : '—'}</TableCell>;
                  }
                  if (fm.type.includes('applookup')) {
                    return <TableCell key={fm.key}><span className="inline-flex items-center bg-secondary border border-[#bfdbfe] text-[#2563eb] rounded-[10px] px-2 py-1 text-sm font-medium">{getApplookupDisplay(activeTab, fm.key, val)}</span></TableCell>;
                  }
                  if (fm.type.includes('date')) {
                    return <TableCell key={fm.key} className="text-muted-foreground">{fmtDate(val)}</TableCell>;
                  }
                  if (fm.type.startsWith('file')) {
                    return (
                      <TableCell key={fm.key}>
                        {val ? (
                          <div className="relative h-8 w-8 rounded bg-muted overflow-hidden">
                            <img src={val} alt="" className="h-full w-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                          </div>
                        ) : '—'}
                      </TableCell>
                    );
                  }
                  if (fm.type === 'string/textarea') {
                    return <TableCell key={fm.key} className="max-w-xs"><span className="truncate block">{val ?? '—'}</span></TableCell>;
                  }
                  if (fm.type === 'geo') {
                    return (
                      <TableCell key={fm.key} className="max-w-[200px]">
                        <span className="truncate block" title={val ? `${val.lat}, ${val.long}` : undefined}>
                          {val?.info ?? (val ? `${val.lat?.toFixed(4)}, ${val.long?.toFixed(4)}` : '—')}
                        </span>
                      </TableCell>
                    );
                  }
                  return <TableCell key={fm.key}>{val ?? '—'}</TableCell>;
                })}
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => setDialogState({ entity: activeTab, record })}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteTargets({ entity: activeTab, ids: [record.record_id] })}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={fieldMeta.length + 2} className="text-center py-16 text-muted-foreground">
                  Keine Ergebnisse gefunden.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {(createEntity === 'teilnehmerregistrierung' || dialogState?.entity === 'teilnehmerregistrierung') && (
        <TeilnehmerregistrierungDialog
          open={createEntity === 'teilnehmerregistrierung' || dialogState?.entity === 'teilnehmerregistrierung'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'teilnehmerregistrierung' ? handleUpdate : (fields: any) => handleCreate('teilnehmerregistrierung', fields)}
          defaultValues={dialogState?.entity === 'teilnehmerregistrierung' ? dialogState.record?.fields : undefined}
          enablePhotoScan={AI_PHOTO_SCAN['Teilnehmerregistrierung']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Teilnehmerregistrierung']}
        />
      )}
      {(createEntity === 'pitch_praesentation' || dialogState?.entity === 'pitch_praesentation') && (
        <PitchPraesentationDialog
          open={createEntity === 'pitch_praesentation' || dialogState?.entity === 'pitch_praesentation'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'pitch_praesentation' ? handleUpdate : (fields: any) => handleCreate('pitch_praesentation', fields)}
          defaultValues={dialogState?.entity === 'pitch_praesentation' ? dialogState.record?.fields : undefined}
          projektdefinitionList={(data as any).projektdefinition ?? []}
          enablePhotoScan={AI_PHOTO_SCAN['PitchPraesentation']}
          enablePhotoLocation={AI_PHOTO_LOCATION['PitchPraesentation']}
        />
      )}
      {(createEntity === 'teambildung' || dialogState?.entity === 'teambildung') && (
        <TeambildungDialog
          open={createEntity === 'teambildung' || dialogState?.entity === 'teambildung'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'teambildung' ? handleUpdate : (fields: any) => handleCreate('teambildung', fields)}
          defaultValues={dialogState?.entity === 'teambildung' ? dialogState.record?.fields : undefined}
          teilnehmerregistrierungList={(data as any).teilnehmerregistrierung ?? []}
          enablePhotoScan={AI_PHOTO_SCAN['Teambildung']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Teambildung']}
        />
      )}
      {(createEntity === 'projektabgabe' || dialogState?.entity === 'projektabgabe') && (
        <ProjektabgabeDialog
          open={createEntity === 'projektabgabe' || dialogState?.entity === 'projektabgabe'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'projektabgabe' ? handleUpdate : (fields: any) => handleCreate('projektabgabe', fields)}
          defaultValues={dialogState?.entity === 'projektabgabe' ? dialogState.record?.fields : undefined}
          projektdefinitionList={(data as any).projektdefinition ?? []}
          enablePhotoScan={AI_PHOTO_SCAN['Projektabgabe']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Projektabgabe']}
        />
      )}
      {(createEntity === 'projektregistrierung' || dialogState?.entity === 'projektregistrierung') && (
        <ProjektregistrierungDialog
          open={createEntity === 'projektregistrierung' || dialogState?.entity === 'projektregistrierung'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'projektregistrierung' ? handleUpdate : (fields: any) => handleCreate('projektregistrierung', fields)}
          defaultValues={dialogState?.entity === 'projektregistrierung' ? dialogState.record?.fields : undefined}
          teambildungList={(data as any).teambildung ?? []}
          enablePhotoScan={AI_PHOTO_SCAN['Projektregistrierung']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Projektregistrierung']}
        />
      )}
      {(createEntity === 'projektdefinition' || dialogState?.entity === 'projektdefinition') && (
        <ProjektdefinitionDialog
          open={createEntity === 'projektdefinition' || dialogState?.entity === 'projektdefinition'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'projektdefinition' ? handleUpdate : (fields: any) => handleCreate('projektdefinition', fields)}
          defaultValues={dialogState?.entity === 'projektdefinition' ? dialogState.record?.fields : undefined}
          teambildungList={(data as any).teambildung ?? []}
          enablePhotoScan={AI_PHOTO_SCAN['Projektdefinition']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Projektdefinition']}
        />
      )}
      {(createEntity === 'kurzregistrierung' || dialogState?.entity === 'kurzregistrierung') && (
        <KurzregistrierungDialog
          open={createEntity === 'kurzregistrierung' || dialogState?.entity === 'kurzregistrierung'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'kurzregistrierung' ? handleUpdate : (fields: any) => handleCreate('kurzregistrierung', fields)}
          defaultValues={dialogState?.entity === 'kurzregistrierung' ? dialogState.record?.fields : undefined}
          enablePhotoScan={AI_PHOTO_SCAN['Kurzregistrierung']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Kurzregistrierung']}
        />
      )}
      {viewState?.entity === 'teilnehmerregistrierung' && (
        <TeilnehmerregistrierungViewDialog
          open={viewState?.entity === 'teilnehmerregistrierung'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'teilnehmerregistrierung', record: r }); }}
        />
      )}
      {viewState?.entity === 'pitch_praesentation' && (
        <PitchPraesentationViewDialog
          open={viewState?.entity === 'pitch_praesentation'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'pitch_praesentation', record: r }); }}
          projektdefinitionList={(data as any).projektdefinition ?? []}
        />
      )}
      {viewState?.entity === 'teambildung' && (
        <TeambildungViewDialog
          open={viewState?.entity === 'teambildung'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'teambildung', record: r }); }}
          teilnehmerregistrierungList={(data as any).teilnehmerregistrierung ?? []}
        />
      )}
      {viewState?.entity === 'projektabgabe' && (
        <ProjektabgabeViewDialog
          open={viewState?.entity === 'projektabgabe'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'projektabgabe', record: r }); }}
          projektdefinitionList={(data as any).projektdefinition ?? []}
        />
      )}
      {viewState?.entity === 'projektregistrierung' && (
        <ProjektregistrierungViewDialog
          open={viewState?.entity === 'projektregistrierung'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'projektregistrierung', record: r }); }}
          teambildungList={(data as any).teambildung ?? []}
        />
      )}
      {viewState?.entity === 'projektdefinition' && (
        <ProjektdefinitionViewDialog
          open={viewState?.entity === 'projektdefinition'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'projektdefinition', record: r }); }}
          teambildungList={(data as any).teambildung ?? []}
        />
      )}
      {viewState?.entity === 'kurzregistrierung' && (
        <KurzregistrierungViewDialog
          open={viewState?.entity === 'kurzregistrierung'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'kurzregistrierung', record: r }); }}
        />
      )}

      <BulkEditDialog
        open={!!bulkEditOpen}
        onClose={() => setBulkEditOpen(null)}
        onApply={handleBulkEdit}
        fields={bulkEditOpen ? getFieldMeta(bulkEditOpen) : []}
        selectedCount={bulkEditOpen ? selectedIds[bulkEditOpen].size : 0}
        loading={bulkLoading}
        lookupLists={bulkEditOpen ? getLookupLists(bulkEditOpen) : {}}
      />

      <ConfirmDialog
        open={!!deleteTargets}
        onClose={() => setDeleteTargets(null)}
        onConfirm={handleBulkDelete}
        title="Ausgewählte löschen"
        description={`Sollen ${deleteTargets?.ids.length ?? 0} Einträge wirklich gelöscht werden? Diese Aktion kann nicht rückgängig gemacht werden.`}
      />
    </PageShell>
  );
}