import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

declare global {
  interface Window {
    GattousNative?: {
      isNative: () => boolean;
      exportCsv: (filename: string, csvContent: string) => Promise<void>;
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
};
