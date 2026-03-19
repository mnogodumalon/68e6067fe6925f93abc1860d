// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS, LOOKUP_OPTIONS, FIELD_TYPES } from '@/types/app';
import type { Teilnehmerregistrierung, PitchPraesentation, Teambildung, Projektabgabe, Projektregistrierung, Projektdefinition, Kurzregistrierung } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: unknown): string | null {
  if (!url) return null;
  if (typeof url !== 'string') return null;
  const match = url.match(/([a-f0-9]{24})$/i);
  return match ? match[1] : null;
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

/** Upload a file to LivingApps. Returns the file URL for use in record fields. */
export async function uploadFile(file: File | Blob, filename?: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', file, filename ?? (file instanceof File ? file.name : 'upload'));
  const res = await fetch(`${API_BASE_URL}/files`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });
  if (!res.ok) throw new Error(`File upload failed: ${res.status}`);
  const data = await res.json();
  return data.url;
}

function enrichLookupFields<T extends { fields: Record<string, unknown> }>(
  records: T[], entityKey: string
): T[] {
  const opts = LOOKUP_OPTIONS[entityKey];
  if (!opts) return records;
  return records.map(r => {
    const fields = { ...r.fields };
    for (const [fieldKey, options] of Object.entries(opts)) {
      const val = fields[fieldKey];
      if (typeof val === 'string') {
        const m = options.find(o => o.key === val);
        fields[fieldKey] = m ?? { key: val, label: val };
      } else if (Array.isArray(val)) {
        fields[fieldKey] = val.map(v => {
          if (typeof v === 'string') {
            const m = options.find(o => o.key === v);
            return m ?? { key: v, label: v };
          }
          return v;
        });
      }
    }
    return { ...r, fields } as T;
  });
}

/** Normalize fields for API writes: strip lookup objects to keys, fix date formats. */
export function cleanFieldsForApi(
  fields: Record<string, unknown>,
  entityKey: string
): Record<string, unknown> {
  const clean: Record<string, unknown> = { ...fields };
  for (const [k, v] of Object.entries(clean)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && 'key' in v) clean[k] = (v as any).key;
    if (Array.isArray(v)) clean[k] = v.map((item: any) => item && typeof item === 'object' && 'key' in item ? item.key : item);
  }
  const types = FIELD_TYPES[entityKey];
  if (types) {
    for (const [k, ft] of Object.entries(types)) {
      const val = clean[k];
      if (typeof val !== 'string' || !val) continue;
      if (ft === 'date/datetimeminute') clean[k] = val.slice(0, 16);
      else if (ft === 'date/date') clean[k] = val.slice(0, 10);
    }
  }
  return clean;
}

let _cachedUserProfile: Record<string, unknown> | null = null;

export async function getUserProfile(): Promise<Record<string, unknown>> {
  if (_cachedUserProfile) return _cachedUserProfile;
  const raw = await callApi('GET', '/user');
  const skip = new Set(['id', 'image', 'lang', 'gender', 'title', 'fax', 'menus', 'initials']);
  const data: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (v != null && !skip.has(k)) data[k] = v;
  }
  _cachedUserProfile = data;
  return data;
}

export interface HeaderProfile {
  firstname: string;
  surname: string;
  email: string;
  image: string | null;
  company: string | null;
}

let _cachedHeaderProfile: HeaderProfile | null = null;

export async function getHeaderProfile(): Promise<HeaderProfile> {
  if (_cachedHeaderProfile) return _cachedHeaderProfile;
  const raw = await callApi('GET', '/user');
  _cachedHeaderProfile = {
    firstname: raw.firstname ?? '',
    surname: raw.surname ?? '',
    email: raw.email ?? '',
    image: raw.image ?? null,
    company: raw.company ?? null,
  };
  return _cachedHeaderProfile;
}

export interface AppGroupInfo {
  id: string;
  name: string;
  image: string | null;
  createdat: string;
  /** Resolved link: /objects/{id}/ if the dashboard exists, otherwise /gateway/apps/{firstAppId}?template=list_page */
  href: string;
}

let _cachedAppGroups: AppGroupInfo[] | null = null;

export async function getAppGroups(): Promise<AppGroupInfo[]> {
  if (_cachedAppGroups) return _cachedAppGroups;
  const raw = await callApi('GET', '/appgroups?with=apps');
  const groups: AppGroupInfo[] = Object.values(raw)
    .map((g: any) => {
      const firstAppId = Object.keys(g.apps ?? {})[0] ?? g.id;
      return {
        id: g.id,
        name: g.name,
        image: g.image ?? null,
        createdat: g.createdat ?? '',
        href: `/gateway/apps/${firstAppId}?template=list_page`,
        _firstAppId: firstAppId,
      };
    })
    .sort((a, b) => b.createdat.localeCompare(a.createdat));

  // Check which appgroups have a working dashboard at /objects/{id}/
  const checks = await Promise.allSettled(
    groups.map(g => fetch(`/objects/${g.id}/`, { method: 'HEAD', credentials: 'include' }))
  );
  checks.forEach((result, i) => {
    if (result.status === 'fulfilled' && result.value.ok) {
      groups[i].href = `/objects/${groups[i].id}/`;
    }
  });

  // Clean up internal helper property
  groups.forEach(g => delete (g as any)._firstAppId);

  _cachedAppGroups = groups;
  return _cachedAppGroups;
}

export class LivingAppsService {
  // --- TEILNEHMERREGISTRIERUNG ---
  static async getTeilnehmerregistrierung(): Promise<Teilnehmerregistrierung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.TEILNEHMERREGISTRIERUNG}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as Teilnehmerregistrierung[];
    return enrichLookupFields(records, 'teilnehmerregistrierung');
  }
  static async getTeilnehmerregistrierungEntry(id: string): Promise<Teilnehmerregistrierung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.TEILNEHMERREGISTRIERUNG}/records/${id}`);
    const record = { record_id: data.id, ...data } as Teilnehmerregistrierung;
    return enrichLookupFields([record], 'teilnehmerregistrierung')[0];
  }
  static async createTeilnehmerregistrierungEntry(fields: Teilnehmerregistrierung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.TEILNEHMERREGISTRIERUNG}/records`, { fields });
  }
  static async updateTeilnehmerregistrierungEntry(id: string, fields: Partial<Teilnehmerregistrierung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.TEILNEHMERREGISTRIERUNG}/records/${id}`, { fields });
  }
  static async deleteTeilnehmerregistrierungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.TEILNEHMERREGISTRIERUNG}/records/${id}`);
  }

  // --- PITCH_PRAESENTATION ---
  static async getPitchPraesentation(): Promise<PitchPraesentation[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.PITCH_PRAESENTATION}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as PitchPraesentation[];
    return enrichLookupFields(records, 'pitch_praesentation');
  }
  static async getPitchPraesentationEntry(id: string): Promise<PitchPraesentation | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.PITCH_PRAESENTATION}/records/${id}`);
    const record = { record_id: data.id, ...data } as PitchPraesentation;
    return enrichLookupFields([record], 'pitch_praesentation')[0];
  }
  static async createPitchPraesentationEntry(fields: PitchPraesentation['fields']) {
    return callApi('POST', `/apps/${APP_IDS.PITCH_PRAESENTATION}/records`, { fields });
  }
  static async updatePitchPraesentationEntry(id: string, fields: Partial<PitchPraesentation['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.PITCH_PRAESENTATION}/records/${id}`, { fields });
  }
  static async deletePitchPraesentationEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.PITCH_PRAESENTATION}/records/${id}`);
  }

  // --- TEAMBILDUNG ---
  static async getTeambildung(): Promise<Teambildung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.TEAMBILDUNG}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as Teambildung[];
    return enrichLookupFields(records, 'teambildung');
  }
  static async getTeambildungEntry(id: string): Promise<Teambildung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.TEAMBILDUNG}/records/${id}`);
    const record = { record_id: data.id, ...data } as Teambildung;
    return enrichLookupFields([record], 'teambildung')[0];
  }
  static async createTeambildungEntry(fields: Teambildung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.TEAMBILDUNG}/records`, { fields });
  }
  static async updateTeambildungEntry(id: string, fields: Partial<Teambildung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.TEAMBILDUNG}/records/${id}`, { fields });
  }
  static async deleteTeambildungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.TEAMBILDUNG}/records/${id}`);
  }

  // --- PROJEKTABGABE ---
  static async getProjektabgabe(): Promise<Projektabgabe[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.PROJEKTABGABE}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as Projektabgabe[];
    return enrichLookupFields(records, 'projektabgabe');
  }
  static async getProjektabgabeEntry(id: string): Promise<Projektabgabe | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.PROJEKTABGABE}/records/${id}`);
    const record = { record_id: data.id, ...data } as Projektabgabe;
    return enrichLookupFields([record], 'projektabgabe')[0];
  }
  static async createProjektabgabeEntry(fields: Projektabgabe['fields']) {
    return callApi('POST', `/apps/${APP_IDS.PROJEKTABGABE}/records`, { fields });
  }
  static async updateProjektabgabeEntry(id: string, fields: Partial<Projektabgabe['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.PROJEKTABGABE}/records/${id}`, { fields });
  }
  static async deleteProjektabgabeEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.PROJEKTABGABE}/records/${id}`);
  }

  // --- PROJEKTREGISTRIERUNG ---
  static async getProjektregistrierung(): Promise<Projektregistrierung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.PROJEKTREGISTRIERUNG}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as Projektregistrierung[];
    return enrichLookupFields(records, 'projektregistrierung');
  }
  static async getProjektregistrierungEntry(id: string): Promise<Projektregistrierung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.PROJEKTREGISTRIERUNG}/records/${id}`);
    const record = { record_id: data.id, ...data } as Projektregistrierung;
    return enrichLookupFields([record], 'projektregistrierung')[0];
  }
  static async createProjektregistrierungEntry(fields: Projektregistrierung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.PROJEKTREGISTRIERUNG}/records`, { fields });
  }
  static async updateProjektregistrierungEntry(id: string, fields: Partial<Projektregistrierung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.PROJEKTREGISTRIERUNG}/records/${id}`, { fields });
  }
  static async deleteProjektregistrierungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.PROJEKTREGISTRIERUNG}/records/${id}`);
  }

  // --- PROJEKTDEFINITION ---
  static async getProjektdefinition(): Promise<Projektdefinition[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.PROJEKTDEFINITION}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as Projektdefinition[];
    return enrichLookupFields(records, 'projektdefinition');
  }
  static async getProjektdefinitionEntry(id: string): Promise<Projektdefinition | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.PROJEKTDEFINITION}/records/${id}`);
    const record = { record_id: data.id, ...data } as Projektdefinition;
    return enrichLookupFields([record], 'projektdefinition')[0];
  }
  static async createProjektdefinitionEntry(fields: Projektdefinition['fields']) {
    return callApi('POST', `/apps/${APP_IDS.PROJEKTDEFINITION}/records`, { fields });
  }
  static async updateProjektdefinitionEntry(id: string, fields: Partial<Projektdefinition['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.PROJEKTDEFINITION}/records/${id}`, { fields });
  }
  static async deleteProjektdefinitionEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.PROJEKTDEFINITION}/records/${id}`);
  }

  // --- KURZREGISTRIERUNG ---
  static async getKurzregistrierung(): Promise<Kurzregistrierung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURZREGISTRIERUNG}/records`);
    const records = Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    })) as Kurzregistrierung[];
    return enrichLookupFields(records, 'kurzregistrierung');
  }
  static async getKurzregistrierungEntry(id: string): Promise<Kurzregistrierung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.KURZREGISTRIERUNG}/records/${id}`);
    const record = { record_id: data.id, ...data } as Kurzregistrierung;
    return enrichLookupFields([record], 'kurzregistrierung')[0];
  }
  static async createKurzregistrierungEntry(fields: Kurzregistrierung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.KURZREGISTRIERUNG}/records`, { fields });
  }
  static async updateKurzregistrierungEntry(id: string, fields: Partial<Kurzregistrierung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.KURZREGISTRIERUNG}/records/${id}`, { fields });
  }
  static async deleteKurzregistrierungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.KURZREGISTRIERUNG}/records/${id}`);
  }

}