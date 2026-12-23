BEGIN;
ALTER TABLE divisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_creds ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE competitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read divisions" ON divisions;
DROP POLICY IF EXISTS "Public write divisions" ON divisions;
DROP POLICY IF EXISTS "Public read admin_creds" ON admin_creds;
DROP POLICY IF EXISTS "Public write admin_creds" ON admin_creds;
DROP POLICY IF EXISTS "Public full on site_settings" ON site_settings;
DROP POLICY IF EXISTS "Public full on announcements" ON announcements;
DROP POLICY IF EXISTS "Public full on competitions" ON competitions;
DROP POLICY IF EXISTS "Public full on blogs" ON blogs;
REVOKE ALL ON public.admin_creds, public.divisions, public.site_settings, public.announcements, public.competitions, public.blogs FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_creds, public.divisions, public.site_settings, public.announcements, public.competitions, public.blogs TO service_role;
COMMIT;
