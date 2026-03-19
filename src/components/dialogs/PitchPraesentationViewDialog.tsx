import type { PitchPraesentation, Projektdefinition } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Pencil, FileText } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

function formatDate(d?: string) {
  if (!d) return '—';
  try { return format(parseISO(d), 'dd.MM.yyyy', { locale: de }); } catch { return d; }
}

interface PitchPraesentationViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: PitchPraesentation | null;
  onEdit: (record: PitchPraesentation) => void;
  projektdefinitionList: Projektdefinition[];
}

export function PitchPraesentationViewDialog({ open, onClose, record, onEdit, projektdefinitionList }: PitchPraesentationViewDialogProps) {
  function getProjektdefinitionDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return projektdefinitionList.find(r => r.record_id === id)?.fields.loesung_beschreibung ?? '—';
  }

  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Pitch-Präsentation anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <Pencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Pitch-Termin</Label>
            <p className="text-sm">{formatDate(record.fields.pitch_datum)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Präsentationsdauer (Minuten)</Label>
            <p className="text-sm">{record.fields.pitch_dauer ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Pitch-Folien</Label>
            {record.fields.pitch_folien ? (
              <div className="relative w-full rounded-lg bg-muted overflow-hidden border">
                <img src={record.fields.pitch_folien} alt="" className="w-full h-auto object-contain" />
              </div>
            ) : <p className="text-sm text-muted-foreground">—</p>}
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Demo-Material</Label>
            {record.fields.demo_material ? (
              <div className="relative w-full rounded-lg bg-muted overflow-hidden border">
                <img src={record.fields.demo_material} alt="" className="w-full h-auto object-contain" />
              </div>
            ) : <p className="text-sm text-muted-foreground">—</p>}
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Umsetzbarkeit</Label>
            <Badge variant="secondary">{record.fields.umsetzbarkeit_bewertung?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Präsentationsqualität</Label>
            <Badge variant="secondary">{record.fields.praesentation_bewertung?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Feedback</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.feedback ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Projekt</Label>
            <p className="text-sm">{getProjektdefinitionDisplayName(record.fields.projekt_pitch)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Innovation</Label>
            <Badge variant="secondary">{record.fields.innovation_bewertung?.label ?? '—'}</Badge>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}