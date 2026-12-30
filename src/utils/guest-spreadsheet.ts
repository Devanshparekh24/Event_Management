import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import * as XLSX from 'xlsx';

import type { GuestMemberCreateInput } from '@/services/invites-api';

export interface ParsedGuestSheetResult {
  valid: GuestMemberCreateInput[];
  missingMobileCount: number;
  fileName?: string;
}

const SAMPLE_ROWS = [
  ['Name', 'Mobile'],
  ['XYZ', '9876543210'],
  ['ABC', '9123456789'],
];

function findColumnValue(
  row: Record<string, unknown>,
  patterns: RegExp[],
): string {
  for (const [key, value] of Object.entries(row)) {
    const normalizedKey = key.trim().toLowerCase();
    if (patterns.some((pattern) => pattern.test(normalizedKey))) {
      return value !== null && value !== undefined ? String(value).trim() : '';
    }
  }
  return '';
}

export function parseWorkbookToGuests(
  workbook: XLSX.WorkBook,
  fileName?: string,
): ParsedGuestSheetResult {
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    return { valid: [], missingMobileCount: 0, fileName };
  }
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: '',
  });

  const valid: GuestMemberCreateInput[] = [];
  let missingMobileCount = 0;

  for (const row of rows) {
    const name = findColumnValue(row, [/^name$/, /guest.*name/, /full.*name/]);
    const mobileNo = findColumnValue(row, [
      /mobile/,
      /phone/,
      /whatsapp/,
      /contact.*no/,
      /^number$/,
    ]);
    const city = findColumnValue(row, [/city/, /location/, /town/]);

    if (!name && !mobileNo) continue;
    if (!mobileNo) {
      missingMobileCount += 1;
      continue;
    }

    valid.push({
      name: name || mobileNo,
      mobileNo,
      city: city || null,
      source: 'EXCEL',
    });
  }

  return { valid, missingMobileCount, fileName };
}

export function parseDelimitedGuestText(
  rawText: string,
): ParsedGuestSheetResult {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const valid: GuestMemberCreateInput[] = [];
  let missingMobileCount = 0;

  for (const line of lines) {
    const delimiter = line.includes('\t') ? '\t' : ',';
    const parts = line.split(delimiter).map((p) => p.trim());
    const name = parts[0] ?? '';
    if (!name) continue;
    if (
      /^name$/i.test(name) &&
      (!parts[1] || /mobile|phone|number|whatsapp/i.test(parts[1]))
    ) {
      continue;
    }
    const mobileNo = parts[1] ?? '';
    if (!mobileNo) {
      missingMobileCount += 1;
      continue;
    }
    valid.push({
      name,
      mobileNo,
      city: parts[2] || null,
      source: 'EXCEL',
    });
  }

  return { valid, missingMobileCount };
}

export async function pickGuestSpreadsheetFile(): Promise<ParsedGuestSheetResult | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv',
      'text/comma-separated-values',
      'application/csv',
      'text/plain',
    ],
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets?.[0]) {
    return null;
  }

  const asset = result.assets[0];
  const fileName = asset.name || 'guests.xlsx';

  let workbook: XLSX.WorkBook;
  if (Platform.OS === 'web') {
    const response = await fetch(asset.uri);
    const buffer = await response.arrayBuffer();
    workbook = XLSX.read(buffer, { type: 'array' });
  } else {
    const file = new File(asset.uri);
    const base64 = await file.base64();
    workbook = XLSX.read(base64, { type: 'base64' });
  }

  return parseWorkbookToGuests(workbook, fileName);
}

function toGoogleSheetCsvUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!match) {
    throw new Error('Enter a valid Google Sheets link (docs.google.com/spreadsheets/d/...).');
  }
  const sheetId = match[1];
  const gidMatch = trimmed.match(/[?#&]gid=(\d+)/);
  const gidQuery = gidMatch ? `&gid=${gidMatch[1]}` : '';
  return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidQuery}`;
}

export async function fetchGoogleSheetGuests(
  sheetUrl: string,
): Promise<ParsedGuestSheetResult> {
  const csvUrl = toGoogleSheetCsvUrl(sheetUrl);
  const response = await fetch(csvUrl);
  if (!response.ok) {
    throw new Error(
      'Unable to fetch Google Sheet. Make sure link sharing is set to "Anyone with the link can view".',
    );
  }
  const csvText = await response.text();
  const workbook = XLSX.read(csvText, { type: 'string' });
  return parseWorkbookToGuests(workbook, 'Google Sheet');
}

function buildTemplateWorkbook(): XLSX.WorkBook {
  const sheet = XLSX.utils.aoa_to_sheet(SAMPLE_ROWS);
  sheet['!cols'] = [{ wch: 24 }, { wch: 18 }, { wch: 18 }];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, 'Guests');
  return workbook;
}

export async function downloadGuestTemplate(
  format: 'xlsx' | 'csv',
): Promise<string> {
  const workbook = buildTemplateWorkbook();
  const fileName =
    format === 'xlsx' ? 'guest-invite-template.xlsx' : 'guest-invite-template.csv';

  if (Platform.OS === 'web') {
    const out = XLSX.write(workbook, {
      type: 'array',
      bookType: format,
    }) as ArrayBuffer;
    const blob = new Blob([out], {
      type:
        format === 'xlsx'
          ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          : 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
    return fileName;
  }

  const targetFile = new File(Paths.cache, fileName);
  if (format === 'xlsx') {
    const base64 = XLSX.write(workbook, {
      type: 'base64',
      bookType: 'xlsx',
    }) as string;
    targetFile.write(base64, { encoding: 'base64' });
  } else {
    const csv = XLSX.utils.sheet_to_csv(workbook.Sheets.Guests);
    targetFile.write(csv);
  }

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(targetFile.uri, {
      mimeType:
        format === 'xlsx'
          ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          : 'text/csv',
      dialogTitle: `Save ${fileName}`,
      UTI: format === 'xlsx' ? 'org.openxmlformats.spreadsheetml.sheet' : 'public.comma-separated-values-text',
    });
  }

  return fileName;
}
