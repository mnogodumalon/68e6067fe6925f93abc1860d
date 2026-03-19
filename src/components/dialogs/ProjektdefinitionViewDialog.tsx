import type { Projektdefinition, Teambildung } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Pencil, FileText } from 'lucide-react';

interface ProjektdefinitionViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Projektdefinition | null;
  onEdit: (record: Projektdefinition) => void;
  teambildungList: Teambildung[];
}

export function ProjektdefinitionViewDialog({ open, onClose, record, onEdit, teambildungList }: ProjektdefinitionViewDialogProps) {
  function getTeambildungDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return teambildungList.find(r => r.record_id === id)?.fields.teamname ?? '—';
  }

  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Projektdefinition anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Problembereich</Label>
            <Badge variant="secondary">{record.fields.problembereich?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Lösungsansatz</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.loesung_beschreibung ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Zielgruppe</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.zielgruppe ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Preismodell</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.preismodell ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Business Model Canvas</Label>
            {record.fields.business_model_canvas ? (
              <div className="relative w-full rounded-lg bg-muted overflow-hidden border">
                <img src={record.fields.business_model_canvas} alt="" className="w-full h-auto object-contain" />
              </div>
            ) : <p className="text-sm text-muted-foreground">—</p>}
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Team</Label>
            <p className="text-sm">{getTeambildungDisplayName(record.fields.team)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Spezifisches Problem</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.problem_beschreibung ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Marketingkonzept</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.marketingkonzept ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}