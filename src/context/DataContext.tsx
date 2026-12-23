import { prepareSettings, prepareDivision } from '../lib/media';
import { request } from '../lib/api';
import { DEFAULT_SETTINGS, enforceDivisionOrder } from '../data/defaults';
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import type { 
  DivisionDetail, Member, DivisionProker, 
  Announcement, Competition, BlogPost, SiteSettings 
} from '../types';

interface DataContextType {
  divisions: DivisionDetail[];
  announcements: Announcement[];
  competitions: Competition[];
  blogs: BlogPost[];
  settings: SiteSettings;
  isLoading: boolean;
  isDarkMode: boolean;
  toggleTheme: () => void;
  isAdmin: boolean;
  checkingSession: boolean;
  loadError: boolean;
  adminUsername: string;
  login: (user: string, pass: string) => Promise<boolean>;
  logout: () => Promise<void>;
  changeCredentials: (newUsername: string, newPassword: string) => Promise<void>;
  updateSettings: (newSettings: Partial<SiteSettings>) => Promise<void>;
  updateDivisionInfo: (slug: string, info: { name: string; shortName: string; about: string }) => Promise<void>;
  updateLeader: (slug: string, leader: Member) => Promise<void>;
  updateCoLeader: (slug: string, coLeader?: Member) => Promise<void>;
  addMember: (slug: string, member: Member) => Promise<void>;
  updateMember: (slug: string, index: number, member: Member) => Promise<void>;
  deleteMember: (slug: string, index: number) => Promise<void>;
  addProgram: (slug: string, program: DivisionProker) => Promise<void>;
  updateProgram: (slug: string, index: number, program: DivisionProker) => Promise<void>;
  deleteProgram: (slug: string, index: number) => Promise<void>;
  saveAnnouncement: (data: Partial<Announcement>) => Promise<void>;
  deleteAnnouncement: (id: string) => Promise<void>;
  saveCompetition: (data: Partial<Competition>) => Promise<void>;
  deleteCompetition: (id: string) => Promise<void>;
  saveBlog: (data: Partial<BlogPost>) => Promise<void>;
  deleteBlog: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);
const TOKEN_KEY = 'hmif_serverless_token';
const USERNAME_KEY = 'hmif_serverless_user';

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [divisions, setDivisions] = useState<DivisionDetail[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => localStorage.getItem('hmif_theme') !== 'light');
  
  const { pathname } = useLocation();
  const adminRoute = pathname.startsWith('/admin');
  const [adminUsername, setAdminUsername] = useState('');
  const [checkingSession, setCheckingSession] = useState(adminRoute);
  const isAdmin = !!adminUsername;

  const applyThemeColors = useCallback((dark: boolean, currentSettings: SiteSettings) => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      root.style.setProperty('--theme-primary', currentSettings.primary_color_dark);
      root.style.setProperty('--theme-secondary', currentSettings.secondary_color_dark);
    } else {
      root.classList.remove('dark');
      root.style.setProperty('--theme-primary', currentSettings.primary_color_light);
      root.style.setProperty('--theme-secondary', currentSettings.secondary_color_light);
    }
  }, []);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);
  useEffect(() => {
    localStorage.setItem('hmif_theme', isDarkMode ? 'dark' : 'light');
    applyThemeColors(isDarkMode, settings);
  }, [applyThemeColors, isDarkMode, settings]);

  const revision = React.useRef(0);
  const clearSession = useCallback(() => {
    revision.current++;
    setAdminUsername('');
    setAnnouncements(items => items.filter(item => item.is_published));
    setBlogs(items => items.filter(item => item.is_published));
    setIsLoading(false);
  }, []);

  const logout = async () => {
    await request('auth', { action: 'logout' });
    clearSession();
  };

  useEffect(() => {
    for (const storage of [localStorage, sessionStorage]) {
      storage.removeItem(TOKEN_KEY);
      storage.removeItem(USERNAME_KEY);
    }
    if (!adminRoute) {
      clearSession();
      setIsLoading(true);
      return;
    }
    let active = true;
    setCheckingSession(true);
    request('auth', { action: 'session' })
      .then(result => { if (active) setAdminUsername(result.username || ''); })
      .catch(() => { if (active) clearSession(); })
      .finally(() => { if (active) setCheckingSession(false); });
    return () => { active = false; };
  }, [adminRoute, clearSession]);

  const [loadError, setLoadError] = useState(false);
  const fetchAllData = useCallback(async () => {
    const current = ++revision.current;
    setIsLoading(true);
    try {
      const json = await request('data', undefined, adminRoute);
      if (current !== revision.current) return;
      setSettings({ ...DEFAULT_SETTINGS, ...json.settings });
      setDivisions(enforceDivisionOrder(json.divisions.map(
        (row: DivisionDetail & { short_name: string; co_leader?: Member }) => ({
          ...row, shortName: row.short_name, coLeader: row.co_leader,
          members: row.members ?? [], programs: row.programs ?? [],
        })
      )));
      setAnnouncements(json.announcements);
      setCompetitions(json.competitions);
      setBlogs(json.blogs);
      setLoadError(false);
    } catch (error) {
      if (current !== revision.current) return;
      if (error instanceof Error && 'status' in error && error.status === 403) clearSession();
      setLoadError(true);
    } finally {
      if (current === revision.current) setIsLoading(false);
    }
  }, [adminRoute, clearSession]);

  useEffect(() => {
    if (adminRoute && (!isAdmin || checkingSession)) return;
    const timer = setTimeout(() => void fetchAllData(), 0);
    return () => { clearTimeout(timer); revision.current++; };
  }, [fetchAllData, adminRoute, checkingSession, isAdmin]);

  const login = async (username: string, password: string) => {
    const result = await request('auth', { action: 'login', username, password });
    setIsLoading(true);
    setAdminUsername(result.username);
    return true;
  };

  const mutate = async (path: 'auth' | 'data', body: unknown) => {
    try {
      return await request(path, body);
    } catch (error) {
      if (error instanceof Error && 'status' in error && error.status === 403) clearSession();
      throw error;
    }
  };

  const changeCredentials = async (newUsername: string, newPassword: string) => {
    const result = await mutate('auth', { action: 'change-credentials', newUsername, newPassword });
    setAdminUsername(result.username);
  };

  const sendServerlessMutation = (type: string, payload: unknown) => mutate('data', { type, payload });

  const uploadPublicImage = async (image: string): Promise<string> => {
    if (!image.startsWith('data:')) return image;
    if (image.length > 4194336) throw new Error('Ukuran foto melebihi 3 MB.');
    const result = await sendServerlessMutation('upload-image', { image });
    return result.url;
  };

  const updateSettings = async (input: Partial<SiteSettings>) => {
    const newSettings = await prepareSettings(input, uploadPublicImage);
    await sendServerlessMutation('update-settings', newSettings);
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const saveDivision = async (slug: string, input: DivisionDetail) => {
    const updated = await prepareDivision(input, uploadPublicImage);
    await sendServerlessMutation('update-division', { slug, data: updated });
    setDivisions(prev => prev.map(d => d.slug === slug ? updated : d));
  };

  const updateDivisionInfo = async (slug: string, info: { name: string; shortName: string; about: string }) => {
    const target = divisions.find((d) => d.slug === slug);
    if (!target) throw new Error('Divisi tidak ditemukan.');
    const updated = { ...target, name: info.name.trim(), shortName: info.shortName.trim(), about: info.about.trim() };
    await saveDivision(slug, updated);
  };

  const updateLeader = async (slug: string, leader: Member) => {
    const target = divisions.find((d) => d.slug === slug);
    if (!target) throw new Error('Divisi tidak ditemukan.');
    const updated = { ...target, leader };
    await saveDivision(slug, updated);
  };

  const updateCoLeader = async (slug: string, coLeader?: Member) => {
    const target = divisions.find((d) => d.slug === slug);
    if (!target) throw new Error('Divisi tidak ditemukan.');
    const updated = { ...target, coLeader };
    await saveDivision(slug, updated);
  };

  const addMember = async (slug: string, member: Member) => {
    const target = divisions.find((d) => d.slug === slug);
    if (!target) throw new Error('Divisi tidak ditemukan.');
    const updated = { ...target, members: [...target.members, member] };
    await saveDivision(slug, updated);
  };

  const updateMember = async (slug: string, index: number, member: Member) => {
    const target = divisions.find((d) => d.slug === slug);
    if (!target) throw new Error('Divisi tidak ditemukan.');
    const newMembers = [...target.members];
    newMembers[index] = member;
    const updated = { ...target, members: newMembers };
    await saveDivision(slug, updated);
  };

  const deleteMember = async (slug: string, index: number) => {
    const target = divisions.find((d) => d.slug === slug);
    if (!target) throw new Error('Divisi tidak ditemukan.');
    const newMembers = target.members.filter((_, i) => i !== index);
    const updated = { ...target, members: newMembers };
    await saveDivision(slug, updated);
  };

  const addProgram = async (slug: string, program: DivisionProker) => {
    const target = divisions.find((d) => d.slug === slug);
    if (!target) throw new Error('Divisi tidak ditemukan.');
    const updated = { ...target, programs: [...target.programs, program] };
    await saveDivision(slug, updated);
  };

  const updateProgram = async (slug: string, index: number, program: DivisionProker) => {
    const target = divisions.find((d) => d.slug === slug);
    if (!target) throw new Error('Divisi tidak ditemukan.');
    const newPrograms = [...target.programs];
    newPrograms[index] = program;
    const updated = { ...target, programs: newPrograms };
    await saveDivision(slug, updated);
  };

  const deleteProgram = async (slug: string, index: number) => {
    const target = divisions.find((d) => d.slug === slug);
    if (!target) throw new Error('Divisi tidak ditemukan.');
    const newPrograms = target.programs.filter((_, i) => i !== index);
    const updated = { ...target, programs: newPrograms };
    await saveDivision(slug, updated);
  };

  const saveAnnouncement = async (item: Partial<Announcement>) => {
    const payload = item.is_published && item.poster_url
      ? { ...item, poster_url: await uploadPublicImage(item.poster_url) } : item;
    await sendServerlessMutation('save-announcement', payload);
    await fetchAllData();
  };

  const deleteAnnouncement = async (id: string) => {
    await sendServerlessMutation('delete-announcement', { id });
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  };

  const saveCompetition = async (item: Partial<Competition>) => {
    const payload = item.poster_url
      ? { ...item, poster_url: await uploadPublicImage(item.poster_url) } : item;
    await sendServerlessMutation('save-competition', payload);
    await fetchAllData();
  };

  const deleteCompetition = async (id: string) => {
    await sendServerlessMutation('delete-competition', { id });
    setCompetitions((prev) => prev.filter((c) => c.id !== id));
  };

  const saveBlog = async (item: Partial<BlogPost>) => {
    const payload = item.is_published && item.cover_url
      ? { ...item, cover_url: await uploadPublicImage(item.cover_url) } : item;
    await sendServerlessMutation('save-blog', payload);
    await fetchAllData();
  };

  const deleteBlog = async (id: string) => {
    await sendServerlessMutation('delete-blog', { id });
    setBlogs((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <DataContext.Provider
      value={{
        divisions,
        announcements,
        competitions,
        blogs,
        settings,
        isLoading,
        isDarkMode,
        toggleTheme,
        isAdmin, checkingSession, loadError,
        adminUsername,
        login,
        logout,
        changeCredentials,
        updateSettings,
        updateDivisionInfo,
        updateLeader,
        updateCoLeader,
        addMember,
        updateMember,
        deleteMember,
        addProgram,
        updateProgram,
        deleteProgram,
        saveAnnouncement,
        deleteAnnouncement,
        saveCompetition,
        deleteCompetition,
        saveBlog,
        deleteBlog,
      }}
    >
      {loadError && (!adminRoute || isAdmin) && <div role="alert" className="fixed inset-x-0 bottom-0 z-[9999] bg-red-900 p-3 text-center text-white">
        Data gagal dimuat. <button className="underline" onClick={() => void fetchAllData()}>Coba lagi</button>
      </div>}
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
};