// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { SpielplatzVerwaltung, DefektMeldungen, DefektMelden } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://corsproxy.io/?url=https://my.living-apps.de/rest';
const API_KEY = '6915f82bvjhmjGdAXfmtRdIngjeJzOsrjomInMXbhmTSyNJASDLxVNRneftfuMgeYUuXSAbFSGMQrRnynpHVbJfOUfniYDFFGN'

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  const parts = url.split('/');
  return parts[parts.length - 1];
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'X-API-KEY': API_KEY, 'Content-Type': 'application/json' },
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

export class LivingAppsService {
  // --- SPIELPLATZ_VERWALTUNG ---
  static async getSpielplatzVerwaltung(): Promise<SpielplatzVerwaltung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.SPIELPLATZ_VERWALTUNG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getSpielplatzVerwaltungEntry(id: string): Promise<SpielplatzVerwaltung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.SPIELPLATZ_VERWALTUNG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createSpielplatzVerwaltungEntry(fields: SpielplatzVerwaltung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.SPIELPLATZ_VERWALTUNG}/records`, { fields });
  }
  static async updateSpielplatzVerwaltungEntry(id: string, fields: Partial<SpielplatzVerwaltung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.SPIELPLATZ_VERWALTUNG}/records/${id}`, { fields });
  }
  static async deleteSpielplatzVerwaltungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.SPIELPLATZ_VERWALTUNG}/records/${id}`);
  }

  // --- DEFEKT_MELDUNGEN ---
  static async getDefektMeldungen(): Promise<DefektMeldungen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.DEFEKT_MELDUNGEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getDefektMeldungenEntry(id: string): Promise<DefektMeldungen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.DEFEKT_MELDUNGEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createDefektMeldungenEntry(fields: DefektMeldungen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.DEFEKT_MELDUNGEN}/records`, { fields });
  }
  static async updateDefektMeldungenEntry(id: string, fields: Partial<DefektMeldungen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.DEFEKT_MELDUNGEN}/records/${id}`, { fields });
  }
  static async deleteDefektMeldungenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.DEFEKT_MELDUNGEN}/records/${id}`);
  }

  // --- DEFEKT_MELDEN ---
  static async getDefektMelden(): Promise<DefektMelden[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.DEFEKT_MELDEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getDefektMeldenEntry(id: string): Promise<DefektMelden | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.DEFEKT_MELDEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createDefektMeldenEntry(fields: DefektMelden['fields']) {
    return callApi('POST', `/apps/${APP_IDS.DEFEKT_MELDEN}/records`, { fields });
  }
  static async updateDefektMeldenEntry(id: string, fields: Partial<DefektMelden['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.DEFEKT_MELDEN}/records/${id}`, { fields });
  }
  static async deleteDefektMeldenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.DEFEKT_MELDEN}/records/${id}`);
  }

}