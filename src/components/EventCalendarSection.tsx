import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, ArrowRight, Clock, RotateCcw } from 'lucide-react';
import { useData } from '../context/DataContext';
import { SpotlightCard } from './SpotlightCard';
import { getEffectiveProkerStatus, parsePeriodRange } from '../utils/prokerStatus';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const SHORT_MONTHS = [
  'JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN',
  'JUL', 'AGS', 'SEP', 'OKT', 'NOV', 'DES',
];

const DAY_HEADERS = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];

export const EventCalendarSection: React.FC = () => {
  const { divisions, settings } = useData();

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Kumpulkan semua proker beserta rentang tanggal dan status efektifnya
  const allProgramsWithDates = useMemo(() => {
    return divisions.flatMap((d) =>
      d.programs.map((p, idx) => {
        const range = parsePeriodRange(p.period);
        const status = getEffectiveProkerStatus(p);
        return {
          ...p,
          status,
          range,
          divName: d.name,
          divShort: d.shortName,
          divSlug: d.slug,
          idx,
        };
      })
    );
  }, [divisions]);

  // Proker yang akan datang / berlangsung (untuk tampilan default sebelah kanan)
  const upcomingPrograms = useMemo(() => {
    return allProgramsWithDates.filter(
      (p) => p.status === 'Akan Datang' || p.status === 'Berlangsung'
    );
  }, [allProgramsWithDates]);

  // Daftar proker yang ditampilkan (terfilter jika user mengklik tanggal tertentu di kalender)
  const displayedPrograms = useMemo(() => {
    if (selectedDate) {
      return allProgramsWithDates.filter((p) => {
        if (!p.range) return false;
        return selectedDate >= p.range.start && selectedDate <= p.range.end;
      });
    }
    return upcomingPrograms.slice(0, 4);
  }, [selectedDate, allProgramsWithDates, upcomingPrograms]);

  // Hitung grid hari untuk bulan yang sedang dilihat
  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Minggu
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: (Date | null)[] = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(viewYear, viewMonth, day));
    }
    return cells;
  }, [viewYear, viewMonth]);

  // Cek apakah sebuah tanggal memiliki event/proker
  const getEventsOnDate = (date: Date) => {
    return allProgramsWithDates.filter((p) => {
      if (!p.range) return false;
      return date >= p.range.start && date <= p.range.end;
    });
  };

  const isSameDay = (a: Date | null, b: Date | null) => {
    if (!a || !b) return false;
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Jumlah event terjadwal pada bulan kalender yang sedang dibuka
  const scheduledInMonthCount = useMemo(() => {
    return allProgramsWithDates.filter((p) => {
      if (!p.range) return false;
      return (
        (p.range.start.getMonth() === viewMonth && p.range.start.getFullYear() === viewYear) ||
        (p.range.end.getMonth() === viewMonth && p.range.end.getFullYear() === viewYear)
      );
    }).length;
  }, [allProgramsWithDates, viewMonth, viewYear]);

  return (
    <section className="w-full px-4 sm:px-6 md:px-10 lg:px-14 xl:px-20">

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-slate-600 dark:text-[#bebeca]/70 font-bold block mb-1.5">
            Agenda &amp; Event Reguler
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 dark:text-white tracking-tight">
            Kalender Kegiatan Organisasi
          </h2>
        </div>

        <Link
          to="/proker"
          className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-secondary hover:underline flex items-center gap-1.5 w-fit"
        >
          Lihat Seluruh Proker <ArrowRight size={15} />
        </Link>
      </div>

      {/* Layout 2 Kolom: Kiri Kalender (5 Col), Kanan Daftar Proker (7 Col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

        {/* ========================================================
            KOLOM KIRI: KALENDER INTERAKTIF
           ======================================================== */}
        <div className="lg:col-span-5 w-full">
          <SpotlightCard className="p-6 sm:p-7 rounded-3xl border border-slate-300/80 dark:border-secondary/20">

            {/* Header Bulan & Tombol Navigasi */}
            <div className="flex items-center justify-between mb-6">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2 rounded-xl border border-slate-300 dark:border-[#3c3c44] hover:bg-slate-200 dark:hover:bg-[#232329] text-slate-700 dark:text-[#bebeca] transition-colors cursor-pointer"
                aria-label="Bulan Sebelumnya"
              >
                <ChevronLeft size={16} />
              </button>

              <div className="text-center">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-950 dark:text-white">
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </h3>
                <p className="text-[11px] font-mono text-slate-500 dark:text-[#bebeca]/60">
                  Kalender Event {settings.cabinet_name}
                </p>
              </div>

              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2 rounded-xl border border-slate-300 dark:border-[#3c3c44] hover:bg-slate-200 dark:hover:bg-[#232329] text-slate-700 dark:text-[#bebeca] transition-colors cursor-pointer"
                aria-label="Bulan Berikutnya"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Nama Hari (MIN - SAB) */}
            <div className="grid grid-cols-7 gap-1 mb-2 text-center">
              {DAY_HEADERS.map((day) => (
                <div key={day} className="text-[10px] sm:text-[11px] font-mono font-bold text-slate-400 dark:text-[#bebeca]/50 py-1">
                  {day}
                </div>
              ))}
            </div>

            {/* Grid Tanggal */}
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {calendarDays.map((date, idx) => {
                if (!date) {
                  return <div key={`empty-${idx}`} className="h-10" />;
                }

                const isToday = isSameDay(date, today);
                const isSelected = isSameDay(date, selectedDate);
                const events = getEventsOnDate(date);
                const hasEvent = events.length > 0;
                const hasUpcoming = events.some((ev) => ev.status === 'Akan Datang' || ev.status === 'Berlangsung');

                return (
                  <button
                    key={date.toISOString()}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setSelectedDate(null);
                      } else if (hasEvent) {
                        setSelectedDate(date);
                      }
                    }}
                    className={`relative h-10 rounded-xl text-xs font-semibold flex flex-col items-center justify-center transition-all ${
                      hasEvent ? 'cursor-pointer' : 'cursor-default'
                    } ${
                      isToday
                        ? 'bg-slate-900 text-white dark:bg-[#bebeca] dark:text-[#121215] font-black shadow-md'
                        : isSelected
                        ? 'bg-blue-600 text-white font-bold shadow-md ring-2 ring-blue-400/50'
                        : hasEvent
                        ? 'bg-blue-500/10 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300 font-bold hover:bg-blue-500/20 border border-blue-500/30'
                        : 'text-slate-700 dark:text-[#bebeca]/80 hover:bg-slate-200/60 dark:hover:bg-white/5'
                    }`}
                    title={hasEvent ? events.map((e) => e.title).join(', ') : undefined}
                  >
                    <span>{date.getDate()}</span>

                    {/* Titik Indikator Event */}
                    {hasEvent && !isToday && !isSelected && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                          hasUpcoming ? 'bg-blue-500 dark:bg-blue-400' : 'bg-emerald-500 dark:bg-emerald-400'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legenda Bawah Kalender */}
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-secondary/15 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-600 dark:text-[#bebeca]/70">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-900 dark:bg-[#bebeca] inline-block" />
                  Hari Ini
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
                  Ada Event
                </span>
              </div>

              {selectedDate && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(null)}
                  className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw size={11} /> Reset Filter
                </button>
              )}
            </div>

          </SpotlightCard>
        </div>

        {/* ========================================================
            KOLOM KANAN: LIST AGENDA TERBARU / TERFILTER
           ======================================================== */}
        <div className="lg:col-span-7 w-full space-y-4">

          {/* Sub-header Kolom Kanan */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                {selectedDate
                  ? `Agenda Tanggal ${selectedDate.getDate()} ${MONTH_NAMES[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`
                  : `${upcomingPrograms.length} Agenda Terbaru (Upcoming)`}
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-600 dark:text-[#bebeca]/85">
              {scheduledInMonthCount} Event di Bulan Ini
            </span>
          </div>

          {/* Daftar Kartu Proker Vertikal */}
          {displayedPrograms.length === 0 ? (
            <div className="p-10 text-center liquid-glass rounded-3xl border border-slate-300 dark:border-secondary/20 text-xs sm:text-sm text-slate-500 dark:text-[#bebeca]/70 space-y-2">
              <CalendarIcon size={24} className="mx-auto opacity-50" />
              <p>Belum ada agenda yang dijadwalkan untuk kategori ini.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedPrograms.map((p, idx) => {
                // Ekstrak tanggal untuk Badge di sebelah kiri kartu
                const start = p.range?.start;
                const badgeMonth = start ? SHORT_MONTHS[start.getMonth()] : 'SOON';
                const badgeDay = start ? String(start.getDate()).padStart(2, '0') : null;

                return (
                  <SpotlightCard
                    key={idx}
                    className="p-4 sm:p-5 rounded-2xl border border-slate-300/80 dark:border-secondary/20"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                      {/* Kiri: Kotak Tanggal + Info Konten */}
                      <div className="flex items-start gap-4">
                        {/* Badge Tanggal Persegi (Ala Referensi) */}
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-slate-900 text-white dark:bg-[#3c3c44] dark:text-white border border-slate-700 dark:border-[#bebeca]/30 flex flex-col items-center justify-center shrink-0 shadow-md">
                          <span className="text-[10px] font-mono uppercase tracking-widest opacity-80 font-bold">
                            {badgeMonth}
                          </span>
                          {badgeDay ? (
                            <span className="text-lg sm:text-xl font-black leading-none mt-0.5">{badgeDay}</span>
                          ) : (
                            <Clock size={16} className="mt-1 opacity-90" />
                          )}
                        </div>

                        {/* Teks Judul, Jadwal & Deskripsi */}
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-[#bebeca]">
                              {p.divShort}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500 dark:text-[#bebeca]/70 flex items-center gap-1">
                              <Clock size={11} /> {p.period || 'Coming Soon'}
                            </span>
                          </div>

                          <h4 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white leading-snug">
                            {p.title}
                          </h4>

                          <p className="text-xs text-slate-600 dark:text-[#bebeca]/80 line-clamp-2 leading-relaxed font-normal">
                            {p.description}
                          </p>
                        </div>
                      </div>

                      {/* Kanan: Tombol Detail */}
                      <div className="sm:shrink-0 flex justify-end">
                        <Link
                          to={`/proker/${p.divSlug}/${p.idx}`}
                          className="px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-[#bebeca] dark:text-[#121215] text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition-all shadow-sm"
                        >
                          Detail <ArrowRight size={13} />
                        </Link>
                      </div>

                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          )}

        </div>

      </div>
    </section>
  );
};