import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import * as XLSX from 'xlsx';

declare global {
  interface Window {
    GattousNative?: {
      isNative: () => boolean;
      exportCsv: (filename: string, csvContent: string) => Promise<void>;
      parseExcel: (buffer: ArrayBuffer) => string[][];
    };
  }
}

window.GattousNative = {
  isNative: () => Capacitor.isNativePlatform(),
  exportCsv: async (filename: string, csvContent: string) => {
    const saved = await Filesystem.writeFile({
      path: filename,
      data: csvContent,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    await Share.share({
      title: filename,
      url: saved.uri,
      dialogTitle: 'Enregistrer ou partager le fichier CSV',
    });
  },
  parseExcel: (buffer: ArrayBuffer) => {
    const wb = XLSX.read(buffer, { type: 'array' });
    const firstSheetName = wb.SheetNames[0];
    if (!firstSheetName) return [];
    const sheet = wb.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' }) as unknown[][];
    return rows.map((r) => (Array.isArray(r) ? r.map((c) => String(c ?? '')) : []));
  },
};
