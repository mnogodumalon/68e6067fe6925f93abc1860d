import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichPitchPraesentation, enrichTeambildung, enrichProjektabgabe, enrichProjektregistrierung, enrichProjektdefinition } from '@/lib/enrich';
import type { EnrichedPitchPraesentation, EnrichedTeambildung, EnrichedProjektabgabe, EnrichedProjektregistrierung, EnrichedProjektdefinition } from '@/types/enriched';
import type { Teilnehmerregistrierung, PitchPraesentation, Teambildung, Projektabgabe, Projektregistrierung, Projektdefinition, Kurzregistrierung } from '@/types/app';
import { APP_IDS, LOOKUP_OPTIONS } from '@/types/app';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { formatDate, formatCurrency, displayLookup, displayMultiLookup } from '@/lib/formatters';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Users, FolderKanban, Presentation, FileCheck2, UserPlus, ChevronRight, Plus, Pencil, Trash2, Check, X, Clock, BarChart3, BookOpen, CheckCircle2, Circle, ArrowRight, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { StatCard } from '@/components/StatCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ProjektdefinitionDialog } from '@/components/dialogs/ProjektdefinitionDialog';
import { TeambildungDialog } from '@/components/dialogs/TeambildungDialog';
import { PitchPraesentationDialog } from '@/components/dialogs/PitchPraesentationDialog';
import { ProjektabgabeDialog } from '@/components/dialogs/ProjektabgabeDialog';
import { AI_PHOTO_SCAN } from '@/config/ai-features';

type DialogMode = 'projektdefinition' | 'teambildung' | 'pitch' | 'abgabe' | null;

interface ProjectPipeline {
  projektdefinition?: EnrichedProjektdefinition;
  team?: EnrichedTeambildung;
  pitch?: EnrichedPitchPraesentation;
  abgabe?: EnrichedProjektabgabe;
  stage: number; // 0=team only, 1=projekt, 2=pitch, 3=abgabe
  teamName: string;
  projektName: string;
}

const STAGE_LABELS = ['Team', 'Projektdefinition', 'Pitch', 'Abgabe'];
const STAGE_COLORS = [
  'bg-blue-100 text-blue-700 border-blue-200',
  'bg-violet-100 text-violet-700 border-violet-200',
  'bg-amber-100 text-amber-700 border-amber-200',
  'bg-green-100 text-green-700 border-green-200',
];
const STAGE_DOT = [
  'bg-blue-400',
  'bg-violet-400',
  'bg-amber-400',
  'bg-green-500',
];

export default function DashboardOverview() {
  const {
    teilnehmerregistrierung, pitchPraesentation, teambildung, projektabgabe, projektregistrierung, projektdefinition, kurzregistrierung,
    teilnehmerregistrierungMap, teambildungMap, projektdefinitionMap,
    loading, error, fetchAll,
  } = useDashboardData();

  const enrichedPitchPraesentation = enrichPitchPraesentation(pitchPraesentation, { projektdefinitionMap });
  const enrichedTeambildung = enrichTeambildung(teambildung, { teilnehmerregistrierungMap });
  const enrichedProjektabgabe = enrichProjektabgabe(projektabgabe, { projektdefinitionMap });
  const enrichedProjektregistrierung = enrichProjektregistrierung(projektregistrierung, { teambildungMap });
  const enrichedProjektdefinition = enrichProjektdefinition(projektdefinition, { teambildungMap });

  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [editProjektdefinition, setEditProjektdefinition] = useState<EnrichedProjektdefinition | null>(null);
  const [editTeam, setEditTeam] = useState<EnrichedTeambildung | null>(null);
  const [editPitch, setEditPitch] = useState<EnrichedPitchPraesentation | null>(null);
  const [editAbgabe, setEditAbgabe] = useState<EnrichedProjektabgabe | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: string; id: string; label: string } | null>(null);
  const [activeStageFilter, setActiveStageFilter] = useState<number | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectPipeline | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Build pipeline: group all entities per team
  const pipelines = useMemo<ProjectPipeline[]>(() => {
    const result: ProjectPipeline[] = [];
    const seenTeams = new Set<string>();

    // Teams with projekt definitions
    enrichedProjektdefinition.forEach(pd => {
      const teamId = extractRecordId(pd.fields.team);
      const team = teamId ? enrichedTeambildung.find(t => t.record_id === teamId) : undefined;
      const teamName = team?.fields.teamname ?? pd.teamName ?? 'Team unbekannt';

      const pitch = enrichedPitchPraesentation.find(p => extractRecordId(p.fields.projekt_pitch) === pd.record_id);
      const abgabe = enrichedProjektabgabe.find(a => extractRecordId(a.fields.projekt) === pd.record_id);

      let stage = 1;
      if (abgabe) stage = 3;
      else if (pitch) stage = 2;

      const key = teamId ?? pd.record_id;
      if (!seenTeams.has(key)) {
        seenTeams.add(key);
        result.push({ projektdefinition: pd, team, pitch, abgabe, stage, teamName, projektName: pd.fields.loesung_beschreibung ?? 'Projekt' });
      }
    });

    // Teams without projekt definitions yet
    enrichedTeambildung.forEach(t => {
      if (!seenTeams.has(t.record_id)) {
        seenTeams.add(t.record_id);
        result.push({ team: t, stage: 0, teamName: t.fields.teamname ?? 'Team', projektName: '' });
      }
    });

    return result;
  }, [enrichedProjektdefinition, enrichedTeambildung, enrichedPitchPraesentation, enrichedProjektabgabe]);

  const filteredPipelines = useMemo(() => {
    let list = pipelines;
    if (activeStageFilter !== null) list = list.filter(p => p.stage === activeStageFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p =>
        p.teamName.toLowerCase().includes(q) ||
        p.projektName.toLowerCase().includes(q) ||
        p.projektdefinition?.fields.problembereich?.label?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [pipelines, activeStageFilter, searchQuery]);

  const stageCount = useMemo(() => {
    const counts = [0, 0, 0, 0];
    pipelines.forEach(p => counts[p.stage]++);
    return counts;
  }, [pipelines]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'projektdefinition') await LivingAppsService.deleteProjektdefinitionEntry(deleteTarget.id);
      else if (deleteTarget.type === 'teambildung') await LivingAppsService.deleteTeambildungEntry(deleteTarget.id);
      else if (deleteTarget.type === 'pitch') await LivingAppsService.deletePitchPraesentationEntry(deleteTarget.id);
      else if (deleteTarget.type === 'abgabe') await LivingAppsService.deleteProjektabgabeEntry(deleteTarget.id);
      setDeleteTarget(null);
      setSelectedProject(null);
      fetchAll();
    } catch (e) { console.error(e); }
  };

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const activeCount = teilnehmerregistrierung.filter(t => t.fields.ich_bin_noch_aktiv?.key === 'ja').length;
  const submittedCount = enrichedProjektabgabe.length;
  const pitchCount = enrichedPitchPraesentation.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Projekt-Pipeline</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{pipelines.length} Teams im System</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => { setEditTeam(null); setDialogMode('teambildung'); }}>
            <Plus size={14} className="mr-1.5 shrink-0" />
            <span className="hidden sm:inline">Neues Team</span>
            <span className="sm:hidden">Team</span>
          </Button>
          <Button size="sm" onClick={() => { setEditProjektdefinition(null); setDialogMode('projektdefinition'); }}>
            <Plus size={14} className="mr-1.5 shrink-0" />
            <span className="hidden sm:inline">Neue Projektdefinition</span>
            <span className="sm:hidden">Projekt</span>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Teilnehmer aktiv"
          value={String(activeCount)}
          description={`von ${teilnehmerregistrierung.length} gesamt`}
          icon={<Users size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Teams"
          value={String(enrichedTeambildung.length)}
          description="Gruppen gebildet"
          icon={<FolderKanban size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Pitch-Termine"
          value={String(pitchCount)}
          description="Präsentationen geplant"
          icon={<Presentation size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Abgaben"
          value={String(submittedCount)}
          description="Projekte eingereicht"
          icon={<FileCheck2 size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Stage filter + search */}
      <div className="flex flex-wrap gap-2 items-center">
        <input
          type="text"
          placeholder="Team oder Projekt suchen…"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="border border-border rounded-xl px-3 py-1.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 min-w-0 w-full sm:w-56"
        />
        <button
          onClick={() => setActiveStageFilter(null)}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${activeStageFilter === null ? 'bg-foreground text-background border-foreground' : 'bg-background text-muted-foreground border-border hover:border-foreground/30'}`}
        >
          Alle ({pipelines.length})
        </button>
        {STAGE_LABELS.map((label, i) => (
          <button
            key={i}
            onClick={() => setActiveStageFilter(activeStageFilter === i ? null : i)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${activeStageFilter === i ? `${STAGE_COLORS[i]} border-current` : 'bg-background text-muted-foreground border-border hover:border-foreground/30'}`}
          >
            {label} ({stageCount[i]})
          </button>
        ))}
      </div>

      {/* Pipeline board — two-panel: list + detail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Project list */}
        <div className="lg:col-span-2 space-y-2">
          {filteredPipelines.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <FolderKanban size={40} className="text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">Keine Teams gefunden</p>
              <Button variant="outline" size="sm" className="mt-4" onClick={() => { setEditTeam(null); setDialogMode('teambildung'); }}>
                <Plus size={14} className="mr-1.5" /> Team erstellen
              </Button>
            </div>
          ) : (
            filteredPipelines.map((p, idx) => (
              <ProjectCard
                key={p.projektdefinition?.record_id ?? p.team?.record_id ?? idx}
                pipeline={p}
                isSelected={selectedProject === p}
                onSelect={() => setSelectedProject(prev => prev === p ? null : p)}
                onEditProjekt={() => { setEditProjektdefinition(p.projektdefinition ?? null); setDialogMode('projektdefinition'); }}
                onDeleteProjekt={() => p.projektdefinition && setDeleteTarget({ type: 'projektdefinition', id: p.projektdefinition.record_id, label: p.projektName })}
                onEditTeam={() => { setEditTeam(p.team ?? null); setDialogMode('teambildung'); }}
                onDeleteTeam={() => p.team && setDeleteTarget({ type: 'teambildung', id: p.team.record_id, label: p.teamName })}
              />
            ))
          )}
        </div>

        {/* Detail panel */}
        <div className="lg:col-span-1">
          {selectedProject ? (
            <ProjectDetail
              pipeline={selectedProject}
              onEditProjekt={() => { setEditProjektdefinition(selectedProject.projektdefinition ?? null); setDialogMode('projektdefinition'); }}
              onDeleteProjekt={() => selectedProject.projektdefinition && setDeleteTarget({ type: 'projektdefinition', id: selectedProject.projektdefinition.record_id, label: selectedProject.projektName })}
              onEditTeam={() => { setEditTeam(selectedProject.team ?? null); setDialogMode('teambildung'); }}
              onAddPitch={() => { setEditPitch(null); setDialogMode('pitch'); }}
              onEditPitch={() => { setEditPitch(selectedProject.pitch ?? null); setDialogMode('pitch'); }}
              onDeletePitch={() => selectedProject.pitch && setDeleteTarget({ type: 'pitch', id: selectedProject.pitch.record_id, label: 'Pitch' })}
              onAddAbgabe={() => { setEditAbgabe(null); setDialogMode('abgabe'); }}
              onEditAbgabe={() => { setEditAbgabe(selectedProject.abgabe ?? null); setDialogMode('abgabe'); }}
              onDeleteAbgabe={() => selectedProject.abgabe && setDeleteTarget({ type: 'abgabe', id: selectedProject.abgabe.record_id, label: 'Abgabe' })}
            />
          ) : (
            <div className="border border-dashed border-border rounded-2xl flex flex-col items-center justify-center h-48 text-center px-6">
              <Eye size={28} className="text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">Wähle ein Projekt aus der Liste für Details</p>
            </div>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <ProjektdefinitionDialog
        open={dialogMode === 'projektdefinition'}
        onClose={() => setDialogMode(null)}
        onSubmit={async (fields) => {
          if (editProjektdefinition) {
            await LivingAppsService.updateProjektdefinitionEntry(editProjektdefinition.record_id, fields);
          } else {
            await LivingAppsService.createProjektdefinitionEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editProjektdefinition?.fields}
        teambildungList={teambildung}
        enablePhotoScan={AI_PHOTO_SCAN['Projektdefinition']}
      />

      <TeambildungDialog
        open={dialogMode === 'teambildung'}
        onClose={() => setDialogMode(null)}
        onSubmit={async (fields) => {
          if (editTeam) {
            await LivingAppsService.updateTeambildungEntry(editTeam.record_id, fields);
          } else {
            await LivingAppsService.createTeambildungEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editTeam?.fields}
        teilnehmerregistrierungList={teilnehmerregistrierung}
        enablePhotoScan={AI_PHOTO_SCAN['Teambildung']}
      />

      <PitchPraesentationDialog
        open={dialogMode === 'pitch'}
        onClose={() => setDialogMode(null)}
        onSubmit={async (fields) => {
          if (editPitch) {
            await LivingAppsService.updatePitchPraesentationEntry(editPitch.record_id, fields);
          } else {
            await LivingAppsService.createPitchPraesentationEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editPitch?.fields ?? (selectedProject?.projektdefinition ? {
          projekt_pitch: createRecordUrl(APP_IDS.PROJEKTDEFINITION, selectedProject.projektdefinition.record_id)
        } : undefined)}
        projektdefinitionList={projektdefinition}
        enablePhotoScan={AI_PHOTO_SCAN['PitchPraesentation']}
      />

      <ProjektabgabeDialog
        open={dialogMode === 'abgabe'}
        onClose={() => setDialogMode(null)}
        onSubmit={async (fields) => {
          if (editAbgabe) {
            await LivingAppsService.updateProjektabgabeEntry(editAbgabe.record_id, fields);
          } else {
            await LivingAppsService.createProjektabgabeEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editAbgabe?.fields ?? (selectedProject?.projektdefinition ? {
          projekt: createRecordUrl(APP_IDS.PROJEKTDEFINITION, selectedProject.projektdefinition.record_id)
        } : undefined)}
        projektdefinitionList={projektdefinition}
        enablePhotoScan={AI_PHOTO_SCAN['Projektabgabe']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Eintrag löschen"
        description={`"${deleteTarget?.label}" wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.`}
        onConfirm={handleDeleteConfirm}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

// ---- Sub-components ----

function StageBadge({ stage }: { stage: number }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border ${STAGE_COLORS[stage]}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${STAGE_DOT[stage]}`} />
      {STAGE_LABELS[stage]}
    </span>
  );
}

function ProjectCard({
  pipeline,
  isSelected,
  onSelect,
  onEditTeam,
}: {
  pipeline: ProjectPipeline;
  isSelected: boolean;
  onSelect: () => void;
  onEditProjekt: () => void;
  onDeleteProjekt: () => void;
  onEditTeam: () => void;
  onDeleteTeam: () => void;
}) {
  const { teamName, projektName, stage, projektdefinition, team, pitch, abgabe } = pipeline;

  return (
    <div
      onClick={onSelect}
      className={`group cursor-pointer rounded-2xl border p-4 transition-all ${
        isSelected
          ? 'border-primary/40 bg-primary/5 shadow-sm'
          : 'border-border bg-card hover:border-primary/20 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start gap-3 min-w-0">
        {/* Stage indicator */}
        <div className="flex flex-col items-center gap-1 shrink-0 mt-0.5">
          {[0,1,2,3].map(s => (
            <div key={s} className={`w-2 h-2 rounded-full ${s <= stage ? STAGE_DOT[stage] : 'bg-border'}`} />
          ))}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-foreground truncate">{teamName}</span>
            <StageBadge stage={stage} />
          </div>

          {projektdefinition && (
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
              {projektdefinition.fields.problembereich?.label && (
                <span className="font-medium">{projektdefinition.fields.problembereich.label} · </span>
              )}
              {projektName}
            </p>
          )}

          {/* Mini progress bar */}
          <div className="flex items-center gap-1 mt-2">
            {STAGE_LABELS.map((label, i) => (
              <div
                key={i}
                title={label}
                className={`h-1 flex-1 rounded-full transition-colors ${i <= stage ? STAGE_DOT[stage] : 'bg-border'}`}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={e => { e.stopPropagation(); onEditTeam(); }}
            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-accent transition-all"
            title="Team bearbeiten"
          >
            <Pencil size={12} className="text-muted-foreground" />
          </button>
          <ChevronRight size={14} className={`text-muted-foreground transition-transform ${isSelected ? 'rotate-90' : ''}`} />
        </div>
      </div>
    </div>
  );
}

function ProjectDetail({
  pipeline,
  onEditProjekt,
  onDeleteProjekt,
  onEditTeam,
  onAddPitch,
  onEditPitch,
  onDeletePitch,
  onAddAbgabe,
  onEditAbgabe,
  onDeleteAbgabe,
}: {
  pipeline: ProjectPipeline;
  onEditProjekt: () => void;
  onDeleteProjekt: () => void;
  onEditTeam: () => void;
  onAddPitch: () => void;
  onEditPitch: () => void;
  onDeletePitch: () => void;
  onAddAbgabe: () => void;
  onEditAbgabe: () => void;
  onDeleteAbgabe: () => void;
}) {
  const { teamName, projektName, stage, projektdefinition, team, pitch, abgabe } = pipeline;

  return (
    <div className="border border-border rounded-2xl bg-card overflow-hidden sticky top-4">
      {/* Header */}
      <div className={`px-4 py-3 border-b border-border ${stage === 3 ? 'bg-green-50' : stage === 2 ? 'bg-amber-50' : stage === 1 ? 'bg-violet-50' : 'bg-blue-50'}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-bold text-foreground truncate">{teamName}</p>
            {projektName && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{projektName}</p>}
          </div>
          <StageBadge stage={stage} />
        </div>
      </div>

      <div className="divide-y divide-border">
        {/* Team section */}
        <DetailSection
          title="Team"
          icon={<Users size={14} />}
          done={!!team}
          onEdit={onEditTeam}
          onDelete={undefined}
        >
          {team ? (
            <div className="text-xs space-y-1">
              <p><span className="text-muted-foreground">Kontakt:</span> {team.fields.kontakt_email ?? '–'}</p>
              <p><span className="text-muted-foreground">Leiter:</span> {team.teamleiterName || '–'}</p>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">Noch kein Team</p>
          )}
        </DetailSection>

        {/* Projektdefinition section */}
        <DetailSection
          title="Projektdefinition"
          icon={<FolderKanban size={14} />}
          done={!!projektdefinition}
          onEdit={projektdefinition ? onEditProjekt : undefined}
          onDelete={projektdefinition ? onDeleteProjekt : undefined}
          onAdd={!projektdefinition ? onEditProjekt : undefined}
        >
          {projektdefinition ? (
            <div className="text-xs space-y-1">
              {projektdefinition.fields.problembereich && (
                <p><span className="text-muted-foreground">Bereich:</span> {projektdefinition.fields.problembereich.label}</p>
              )}
              {projektdefinition.fields.problem_beschreibung && (
                <p className="line-clamp-2 text-muted-foreground">{projektdefinition.fields.problem_beschreibung}</p>
              )}
              {projektdefinition.fields.zielgruppe && (
                <p><span className="text-muted-foreground">Zielgruppe:</span> {projektdefinition.fields.zielgruppe}</p>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">Noch keine Projektdefinition</p>
          )}
        </DetailSection>

        {/* Pitch section */}
        <DetailSection
          title="Pitch-Präsentation"
          icon={<Presentation size={14} />}
          done={!!pitch}
          onEdit={pitch ? onEditPitch : undefined}
          onDelete={pitch ? onDeletePitch : undefined}
          onAdd={!pitch && !!projektdefinition ? onAddPitch : undefined}
        >
          {pitch ? (
            <div className="text-xs space-y-1">
              {pitch.fields.pitch_datum && (
                <p><span className="text-muted-foreground">Datum:</span> {formatDate(pitch.fields.pitch_datum)}</p>
              )}
              {pitch.fields.pitch_dauer && (
                <p><span className="text-muted-foreground">Dauer:</span> {pitch.fields.pitch_dauer} Min.</p>
              )}
              {pitch.fields.umsetzbarkeit_bewertung && (
                <p><span className="text-muted-foreground">Umsetzbarkeit:</span> {pitch.fields.umsetzbarkeit_bewertung.label}</p>
              )}
              {pitch.fields.innovation_bewertung && (
                <p><span className="text-muted-foreground">Innovation:</span> {pitch.fields.innovation_bewertung.label}</p>
              )}
              {pitch.fields.feedback && (
                <p className="line-clamp-2 text-muted-foreground italic">"{pitch.fields.feedback}"</p>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">
              {projektdefinition ? 'Noch kein Pitch' : 'Erst Projekt definieren'}
            </p>
          )}
        </DetailSection>

        {/* Abgabe section */}
        <DetailSection
          title="Projektabgabe"
          icon={<FileCheck2 size={14} />}
          done={!!abgabe}
          onEdit={abgabe ? onEditAbgabe : undefined}
          onDelete={abgabe ? onDeleteAbgabe : undefined}
          onAdd={!abgabe && !!projektdefinition ? onAddAbgabe : undefined}
        >
          {abgabe ? (
            <div className="text-xs space-y-1">
              {abgabe.fields.abgabe_datum && (
                <p><span className="text-muted-foreground">Abgabe:</span> {formatDate(abgabe.fields.abgabe_datum)}</p>
              )}
              {abgabe.fields.projektzusammenfassung && (
                <p className="line-clamp-2 text-muted-foreground">{abgabe.fields.projektzusammenfassung}</p>
              )}
              <div className="flex gap-2 flex-wrap pt-1">
                {abgabe.fields.praesentation && (
                  <a href={abgabe.fields.praesentation} target="_blank" rel="noopener noreferrer"
                    className="text-primary text-xs underline underline-offset-2">Folien</a>
                )}
                {abgabe.fields.projektdokumentation && (
                  <a href={abgabe.fields.projektdokumentation} target="_blank" rel="noopener noreferrer"
                    className="text-primary text-xs underline underline-offset-2">Dokumentation</a>
                )}
                {abgabe.fields.business_model_canvas_final && (
                  <a href={abgabe.fields.business_model_canvas_final} target="_blank" rel="noopener noreferrer"
                    className="text-primary text-xs underline underline-offset-2">Business Canvas</a>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">
              {projektdefinition ? 'Noch keine Abgabe' : 'Erst Projekt definieren'}
            </p>
          )}
        </DetailSection>
      </div>
    </div>
  );
}

function DetailSection({
  title,
  icon,
  done,
  onEdit,
  onDelete,
  onAdd,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  done: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onAdd?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="px-4 py-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className={done ? 'text-green-500' : 'text-muted-foreground'}>{icon}</span>
          <span className="text-xs font-semibold text-foreground">{title}</span>
          {done
            ? <CheckCircle2 size={11} className="text-green-500 ml-0.5" />
            : <Circle size={11} className="text-muted-foreground/40 ml-0.5" />
          }
        </div>
        <div className="flex items-center gap-1">
          {onAdd && (
            <button onClick={onAdd} className="p-1 rounded hover:bg-accent transition-colors" title="Hinzufügen">
              <Plus size={12} className="text-primary" />
            </button>
          )}
          {onEdit && (
            <button onClick={onEdit} className="p-1 rounded hover:bg-accent transition-colors" title="Bearbeiten">
              <Pencil size={12} className="text-muted-foreground" />
            </button>
          )}
          {onDelete && (
            <button onClick={onDelete} className="p-1 rounded hover:bg-accent transition-colors" title="Löschen">
              <Trash2 size={12} className="text-destructive/60 hover:text-destructive" />
            </button>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <AlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
