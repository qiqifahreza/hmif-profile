import type { DivisionProker, ProkerStatus } from '../types/index.js';

const MONTHS: Record<string, number> = {
  januari: 0, jan: 0, january: 0,
  februari: 1, feb: 1, february: 1,
  maret: 2, mar: 2, march: 2,
  april: 3, apr: 3,
  mei: 4, may: 4,
  juni: 5, jun: 5, june: 5,
  juli: 6, jul: 6, july: 6,
  agustus: 7, agu: 7, agt: 7, ags: 7, aug: 7, august: 7,
  september: 8, sep: 8, sept: 8,
  oktober: 9, okt: 9, oct: 9, october: 9,
  november: 10, nov: 10,
  desember: 11, des: 11, dec: 11, december: 11,
};

function calendarDate(year: number, month: number, day: number) {
  const date = new Date(year, month, day);
  return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day ? date : null;
}

// Helper parse string tanggal tunggal (misal: "19 November 2026" atau "2026-11-19")
function parseSingleDate(str: string, fallbackMonth?: number, fallbackYear?: number): Date | null {
  const clean = str.trim().toLowerCase();
  if (!clean) return null;

  // Format ISO: YYYY-MM-DD
  const isoMatch = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    return calendarDate(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }

  // Format DD/MM/YYYY atau DD-MM-YYYY
  const dmyMatch = clean.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmyMatch) {
    return calendarDate(Number(dmyMatch[3]), Number(dmyMatch[2]) - 1, Number(dmyMatch[1]));
  }

  // Format Indonesia lengkap: "19 November 2026"
  const fullIndo = clean.match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/);
  if (fullIndo) {
    const monthIdx = MONTHS[fullIndo[2]];
    if (monthIdx !== undefined) {
      return calendarDate(Number(fullIndo[3]), monthIdx, Number(fullIndo[1]));
    }
  }

  // Format parsial tanpa tahun: "11 Oktober" (mewarisi tahun dari tanggal akhir)
  const partialIndo = clean.match(/^(\d{1,2})\s+([a-z]+)$/);
  if (partialIndo && fallbackYear !== undefined) {
    const monthIdx = MONTHS[partialIndo[2]];
    if (monthIdx !== undefined) {
      return calendarDate(fallbackYear, monthIdx, Number(partialIndo[1]));
    }
  }

  // Format angka tanggal saja: "11" (mewarisi bulan & tahun dari tanggal akhir, misal "11 - 15 Desember 2026")
  const dayOnly = clean.match(/^(\d{1,2})$/);
  if (dayOnly && fallbackMonth !== undefined && fallbackYear !== undefined) {
    return calendarDate(fallbackYear, fallbackMonth, Number(dayOnly[1]));
  }

  return null;
}

// Helper ekstrak rentang tanggal (startDate & endDate)
export function parsePeriodRange(period?: string): { start: Date; end: Date } | null {
  if (!period) return null;
  const trimmed = period.trim();
  if (!trimmed || trimmed.toLowerCase().includes('coming soon')) return null;

  // Cek apakah berupa rentang tanggal (dipisahkan '-', '–', atau 's/d')
  // Kecualikan format ISO YYYY-MM-DD agar tidak terpecah
  const isIso = /^\d{4}-\d{1,2}-\d{1,2}$/.test(trimmed);
  if (!isIso && (trimmed.includes(' - ') || trimmed.includes('–') || trimmed.toLowerCase().includes(' s/d '))) {
    const parts = trimmed.split(/\s+-\s+|\s*–\s*|\s+s\/d\s+/i);
    if (parts.length === 2) {
      const endDate = parseSingleDate(parts[1]);
      if (endDate) {
        const startDate = parseSingleDate(parts[0], endDate.getMonth(), endDate.getFullYear());
        if (!startDate || startDate > endDate) return null;
        return { start: startDate, end: endDate };
      }
    }
  }

  const single = parseSingleDate(trimmed);
  if (single) {
    return { start: single, end: single };
  }

  return null;
}

/**
 * Menghitung status efektif proker secara real-time berdasarkan tanggal hari ini.
 */
export function getEffectiveProkerStatus(proker: DivisionProker): ProkerStatus {
  const manualStatus: ProkerStatus = proker.status || 'Direncanakan';

  // Jika admin sudah menandai Selesai, pertahankan Selesai
  if (manualStatus === 'Selesai') return 'Selesai';

  const range = parsePeriodRange(proker.period);
  if (!range) {
    return manualStatus;
  }

  // Normalisasi tanggal hari ini ke jam 00:00:00 waktu lokal
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (today > range.end) {
    return 'Selesai';
  }

  if (today >= range.start && today <= range.end) {
    return 'Berlangsung';
  }

  // Jika tanggal masih di masa depan
  return manualStatus === 'Direncanakan' ? 'Direncanakan' : 'Akan Datang';
}