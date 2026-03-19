import type { Teambildung, Teilnehmerregistrierung } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Pencil } from 'lucide-react';

interface TeambildungViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: Teambildung | null;
  onEdit: (record: Teambildung) => void;
  teilnehmerregistrierungList: Teilnehmerregistrierung[];
}

export function TeambildungViewDialog({ open, onClose, record, onEdit, teilnehmerregistrierungList }: TeambildungViewDialogProps) {
  function getTeilnehmerregistrierungDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return teilnehmerregistrierungList.find(r => r.record_id === id)?.fields.gruppe ?? '—';
  }

  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Teambildung anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Teammitglieder</Label>
            <p className="text-sm">{getTeilnehmerregistrierungDisplayName(record.fields.teammitglieder)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Team-Kontakt E-Mail</Label>
            <p className="text-sm">{record.fields.kontakt_email ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Teamname</Label>
            <p className="text-sm">{record.fields.teamname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Teamleiter</Label>
            <p className="text-sm">{getTeilnehmerregistrierungDisplayName(record.fields.teamleiter)}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}