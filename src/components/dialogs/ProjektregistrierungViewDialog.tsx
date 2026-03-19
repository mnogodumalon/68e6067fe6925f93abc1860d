import type { Projektregistrierung, Teambildung } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Pencil } from 'lucide-react';

interface ProjektregistrierungViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Projektregistrierung | null;
  onEdit: (record: Projektregistrierung) => void;
  teambildungList: Teambildung[];
}

export function ProjektregistrierungViewDialog({ open, onClose, record, onEdit, teambildungList }: ProjektregistrierungViewDialogProps) {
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
          <DialogTitle>Projektregistrierung anzeigen</DialogTitle>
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
            <Badge variant="secondary">{record.fields.projekt_problembereich?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Konkretes Problem</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.projekt_problem ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Zielgruppe</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.projekt_zielgruppe ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Mein Team</Label>
            <p className="text-sm">{getTeambildungDisplayName(record.fields.team_auswahl)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Eure Lösung</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.projekt_loesung ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}