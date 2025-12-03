import { useEffect, useState } from 'react';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { APP_IDS } from '@/types/app';
import type { DefektMeldungen, SpielplatzVerwaltung } from '@/types/app';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  AlertCircle,
  Clock,
  AlertTriangle,
  PlaySquare,
  MapPin,
  Plus,
  Loader2,
} from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, parseISO, eachDayOfInterval, subDays } from 'date-fns';
import { de } from 'date-fns/locale';

// Lookup-Daten aus Metadaten
const DEFEKT_TYP_LABELS = {
  schaukel_beschaedigt: 'Beschädigte Schaukel',
  rutsche_defekt: 'Defekte Rutsche',
  klettergeruest_kaputt: 'Kaputtes Klettergerüst',
  sandkasten_beschaedigt: 'Beschädigter Sandkasten',
  wippe_defekt: 'Defekte Wippe',
  sitzbank_beschaedigt: 'Beschädigte Sitzbank',
  zaun_defekt: 'Defekter Zaun',
  sonstiger_defekt: 'Sonstiger Defekt',
};

const STATUS_LABELS = {
  neu: 'Neu gemeldet',
  bearbeitung: 'In Bearbeitung',
  reparatur_beauftragt: 'Reparatur beauftragt',
  repariert: 'Repariert',
  geschlossen: 'Geschlossen',
};

const DEFEKT_ART_OPTIONS = [
  { value: 'schaukel', label: 'Schaukel' },
  { value: 'rutsche', label: 'Rutsche' },
  { value: 'klettergeruest', label: 'Klettergerüst' },
  { value: 'sandkasten', label: 'Sandkasten' },
  { value: 'wippe', label: 'Wippe' },
  { value: 'sitzbank', label: 'Sitzbank' },
  { value: 'zaun', label: 'Zaun' },
  { value: 'sonstiges', label: 'Sonstiges' },
];

const GEFAHR_OPTIONS = [
  { value: 'ungefaehrlich', label: 'Nicht gefährlich - nur ein Schönheitsfehler' },
  { value: 'problematisch', label: 'Etwas problematisch - Gerät funktioniert nicht richtig' },
  { value: 'gefaehrlich', label: 'Gefährlich - Verletzungsgefahr möglich' },
  { value: 'sehr_gefaehrlich', label: 'Sehr gefährlich - Gerät sollte sofort gesperrt werden' },
];

export default function Dashboard() {
  const [defektMeldungen, setDefektMeldungen] = useState<DefektMeldungen[]>([]);
  const [spielplaetze, setSpielplaetze] = useState<SpielplatzVerwaltung[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state für "Defekt melden"
  const [formData, setFormData] = useState({
    spielplatz_auswahl: '',
    defekt_art: '',
    gefahr_einschaetzung: '',
    defekt_beschreibung: '',
    vorname: '',
    nachname: '',
    email: '',
    telefon: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const [meldungen, plaetze] = await Promise.all([
        LivingAppsService.getDefektMeldungen(),
        LivingAppsService.getSpielplatzVerwaltung(),
      ]);
      setDefektMeldungen(meldungen);
      setSpielplaetze(plaetze);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden der Daten');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Validierung
      if (!formData.spielplatz_auswahl || !formData.defekt_art || !formData.gefahr_einschaetzung) {
        alert('Bitte füllen Sie alle Pflichtfelder aus.');
        setSubmitting(false);
        return;
      }

      // Spielplatz URL erstellen
      const spielplatzUrl = createRecordUrl(APP_IDS.SPIELPLATZ_VERWALTUNG, formData.spielplatz_auswahl);

      await LivingAppsService.createDefektMeldenEntry({
        spielplatz_auswahl: spielplatzUrl,
        defekt_art: formData.defekt_art as any,
        gefahr_einschaetzung: formData.gefahr_einschaetzung,
        defekt_beschreibung: formData.defekt_beschreibung,
        vorname: formData.vorname,
        nachname: formData.nachname,
        email: formData.email,
        telefon: formData.telefon,
      });

      // Erfolg!
      setDialogOpen(false);
      setFormData({
        spielplatz_auswahl: '',
        defekt_art: '',
        gefahr_einschaetzung: '',
        defekt_beschreibung: '',
        vorname: '',
        nachname: '',
        email: '',
        telefon: '',
      });

      // Daten neu laden
      loadData();

      alert('Defekt erfolgreich gemeldet! Vielen Dank für Ihre Meldung.');
    } catch (err) {
      alert('Fehler beim Melden des Defekts: ' + (err instanceof Error ? err.message : 'Unbekannter Fehler'));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Daten werden geladen...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={loadData} className="mt-4">
          Erneut versuchen
        </Button>
      </div>
    );
  }

  // --- STATISTIKEN BERECHNEN ---

  // Status-Verteilung
  const statusCounts = {
    neu: defektMeldungen.filter(m => m.fields.status === 'neu').length,
    bearbeitung: defektMeldungen.filter(m => m.fields.status === 'bearbeitung').length,
    reparatur_beauftragt: defektMeldungen.filter(m => m.fields.status === 'reparatur_beauftragt').length,
    repariert: defektMeldungen.filter(m => m.fields.status === 'repariert').length,
    geschlossen: defektMeldungen.filter(m => m.fields.status === 'geschlossen').length,
  };

  // Schweregrad-Verteilung
  const schwereGradCounts = {
    niedrig: defektMeldungen.filter(m => m.fields.schweregrad === 'niedrig').length,
    mittel: defektMeldungen.filter(m => m.fields.schweregrad === 'mittel').length,
    hoch: defektMeldungen.filter(m => m.fields.schweregrad === 'hoch').length,
    kritisch: defektMeldungen.filter(m => m.fields.schweregrad === 'kritisch').length,
  };

  // Defekttyp-Verteilung für BarChart
  const defektTypData = Object.entries(DEFEKT_TYP_LABELS).map(([key, label]) => ({
    name: label,
    anzahl: defektMeldungen.filter(m => m.fields.defekt_typ === key).length,
  })).filter(item => item.anzahl > 0);

  // Schweregrad für PieChart
  const schwereGradPieData = [
    { name: 'Kritisch', value: schwereGradCounts.kritisch, color: '#ef4444' },
    { name: 'Hoch', value: schwereGradCounts.hoch, color: '#f59e0b' },
    { name: 'Mittel', value: schwereGradCounts.mittel, color: '#3b82f6' },
    { name: 'Niedrig', value: schwereGradCounts.niedrig, color: '#10b981' },
  ].filter(item => item.value > 0);

  // Zeitverlauf (letzte 30 Tage)
  const last30Days = eachDayOfInterval({
    start: subDays(new Date(), 29),
    end: new Date(),
  });

  const zeitverlaufData = last30Days.map(day => {
    const dayStr = format(day, 'yyyy-MM-dd');
    const count = defektMeldungen.filter(m => {
      if (!m.fields.meldedatum) return false;
      const meldeDate = m.fields.meldedatum.split('T')[0];
      return meldeDate === dayStr;
    }).length;
    return {
      datum: format(day, 'dd.MM', { locale: de }),
      anzahl: count,
    };
  });

  // Kritische Meldungen (Schweregrad kritisch + Status neu/bearbeitung)
  const kritischeMeldungen = defektMeldungen.filter(
    m => m.fields.schweregrad === 'kritisch' &&
         (m.fields.status === 'neu' || m.fields.status === 'bearbeitung')
  );

  // Spielplatz-Namen Map (für schnellen Lookup)
  const spielplatzMap = new Map<string, SpielplatzVerwaltung>();
  spielplaetze.forEach(sp => spielplatzMap.set(sp.record_id, sp));

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Spielplatz-Defekt-Management</h1>
          <p className="text-muted-foreground mt-2">Übersicht aller Defektmeldungen und deren Status</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="gap-2">
              <Plus className="h-5 w-5" />
              Defekt melden
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Neuen Defekt melden</DialogTitle>
              <DialogDescription>
                Bitte geben Sie alle Informationen zum Defekt an. Pflichtfelder sind markiert.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Spielplatz Auswahl */}
              <div className="space-y-2">
                <Label htmlFor="spielplatz_auswahl">Betroffener Spielplatz *</Label>
                <Select
                  value={formData.spielplatz_auswahl}
                  onValueChange={(value) => setFormData({ ...formData, spielplatz_auswahl: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Spielplatz auswählen..." />
                  </SelectTrigger>
                  <SelectContent>
                    {spielplaetze.map((sp) => (
                      <SelectItem key={sp.record_id} value={sp.record_id}>
                        {sp.fields.spielplatz_name || 'Unbenannter Spielplatz'} - {sp.fields.strasse}, {sp.fields.stadt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Defekt Art */}
              <div className="space-y-2">
                <Label htmlFor="defekt_art">Was ist defekt? *</Label>
                <Select
                  value={formData.defekt_art}
                  onValueChange={(value) => setFormData({ ...formData, defekt_art: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Defektart auswählen..." />
                  </SelectTrigger>
                  <SelectContent>
                    {DEFEKT_ART_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Gefahreneinschätzung */}
              <div className="space-y-3">
                <Label>Wie gefährlich schätzen Sie den Defekt ein? *</Label>
                <RadioGroup
                  value={formData.gefahr_einschaetzung}
                  onValueChange={(value) => setFormData({ ...formData, gefahr_einschaetzung: value })}
                  required
                >
                  {GEFAHR_OPTIONS.map((opt) => (
                    <div key={opt.value} className="flex items-center space-x-2">
                      <RadioGroupItem value={opt.value} id={opt.value} />
                      <Label htmlFor={opt.value} className="font-normal cursor-pointer">
                        {opt.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              {/* Beschreibung */}
              <div className="space-y-2">
                <Label htmlFor="defekt_beschreibung">Beschreibung des Defekts</Label>
                <Textarea
                  id="defekt_beschreibung"
                  value={formData.defekt_beschreibung}
                  onChange={(e) => setFormData({ ...formData, defekt_beschreibung: e.target.value })}
                  placeholder="Bitte beschreiben Sie den Defekt genauer..."
                  rows={4}
                />
              </div>

              {/* Kontaktdaten */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vorname">Ihr Vorname</Label>
                  <Input
                    id="vorname"
                    value={formData.vorname}
                    onChange={(e) => setFormData({ ...formData, vorname: e.target.value })}
                    placeholder="Max"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nachname">Ihr Nachname</Label>
                  <Input
                    id="nachname"
                    value={formData.nachname}
                    onChange={(e) => setFormData({ ...formData, nachname: e.target.value })}
                    placeholder="Mustermann"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Ihre E-Mail-Adresse</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="max.mustermann@example.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="telefon">Ihre Telefonnummer</Label>
                <Input
                  id="telefon"
                  type="tel"
                  value={formData.telefon}
                  onChange={(e) => setFormData({ ...formData, telefon: e.target.value })}
                  placeholder="+49 123 456789"
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={submitting}>
                  Abbrechen
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Wird gesendet...
                    </>
                  ) : (
                    'Defekt melden'
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gesamte Meldungen</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{defektMeldungen.length}</div>
            <p className="text-xs text-muted-foreground">
              {spielplaetze.length} Spielplätze registriert
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Neue Meldungen</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.neu}</div>
            <p className="text-xs text-muted-foreground">
              Warten auf Bearbeitung
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Bearbeitung</CardTitle>
            <PlaySquare className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statusCounts.bearbeitung + statusCounts.reparatur_beauftragt}
            </div>
            <p className="text-xs text-muted-foreground">
              Aktiv in Arbeit
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Kritische Defekte</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{schwereGradCounts.kritisch}</div>
            <p className="text-xs text-muted-foreground">
              Erfordern sofortige Sperrung
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Kritische Meldungen Alert */}
      {kritischeMeldungen.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Achtung!</strong> Es gibt {kritischeMeldungen.length} kritische Meldung(en), die sofortige Aufmerksamkeit erfordern.
          </AlertDescription>
        </Alert>
      )}

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Defekttypen Verteilung */}
        <Card>
          <CardHeader>
            <CardTitle>Defekttypen Verteilung</CardTitle>
            <CardDescription>Anzahl der Meldungen pro Defekttyp</CardDescription>
          </CardHeader>
          <CardContent>
            {defektTypData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={defektTypData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} fontSize={12} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="anzahl" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                Keine Daten verfügbar
              </div>
            )}
          </CardContent>
        </Card>

        {/* Schweregrad Verteilung */}
        <Card>
          <CardHeader>
            <CardTitle>Schweregrad Verteilung</CardTitle>
            <CardDescription>Anteil der Defekte nach Schweregrad</CardDescription>
          </CardHeader>
          <CardContent>
            {schwereGradPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={schwereGradPieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {schwereGradPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                Keine Daten verfügbar
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Zeitverlauf */}
      <Card>
        <CardHeader>
          <CardTitle>Meldungen der letzten 30 Tage</CardTitle>
          <CardDescription>Zeitlicher Verlauf der eingegangenen Defektmeldungen</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={zeitverlaufData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="datum" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="anzahl" stroke="#3b82f6" strokeWidth={2} name="Meldungen" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Aktuelle Meldungen Liste */}
      <Card>
        <CardHeader>
          <CardTitle>Aktuelle Meldungen</CardTitle>
          <CardDescription>Übersicht der neuesten Defektmeldungen</CardDescription>
        </CardHeader>
        <CardContent>
          {defektMeldungen.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Keine Meldungen vorhanden. Verwenden Sie den Button "Defekt melden", um eine neue Meldung zu erstellen.
            </div>
          ) : (
            <div className="space-y-4">
              {defektMeldungen.slice(0, 10).map((meldung) => {
                const spielplatzId = extractRecordId(meldung.fields.spielplatz);
                const spielplatz = spielplatzId ? spielplatzMap.get(spielplatzId) : null;

                const schwereGradColor =
                  meldung.fields.schweregrad === 'kritisch' ? 'bg-red-500' :
                  meldung.fields.schweregrad === 'hoch' ? 'bg-orange-500' :
                  meldung.fields.schweregrad === 'mittel' ? 'bg-blue-500' :
                  'bg-green-500';

                const statusColor =
                  meldung.fields.status === 'neu' ? 'bg-blue-100 text-blue-800' :
                  meldung.fields.status === 'bearbeitung' ? 'bg-orange-100 text-orange-800' :
                  meldung.fields.status === 'reparatur_beauftragt' ? 'bg-purple-100 text-purple-800' :
                  meldung.fields.status === 'repariert' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800';

                return (
                  <div key={meldung.record_id} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors">
                    <div className={`w-1 h-full rounded-full ${schwereGradColor}`} />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold">
                            {meldung.fields.defekt_typ ? DEFEKT_TYP_LABELS[meldung.fields.defekt_typ] : 'Unbekannter Defekttyp'}
                          </h4>
                          {spielplatz && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                              <MapPin className="h-3 w-3" />
                              {spielplatz.fields.spielplatz_name || 'Unbenannter Spielplatz'} - {spielplatz.fields.strasse}, {spielplatz.fields.stadt}
                            </div>
                          )}
                        </div>
                        <Badge className={statusColor}>
                          {meldung.fields.status ? STATUS_LABELS[meldung.fields.status] : 'Unbekannt'}
                        </Badge>
                      </div>
                      {meldung.fields.beschreibung && (
                        <p className="text-sm text-muted-foreground">{meldung.fields.beschreibung}</p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        {meldung.fields.meldedatum && (
                          <span>
                            Gemeldet: {format(parseISO(meldung.fields.meldedatum), 'dd.MM.yyyy HH:mm', { locale: de })}
                          </span>
                        )}
                        {meldung.fields.melder_vorname && meldung.fields.melder_nachname && (
                          <span>
                            Von: {meldung.fields.melder_vorname} {meldung.fields.melder_nachname}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
