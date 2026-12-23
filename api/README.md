# Endpoint HTTP

GET /api/data mengembalikan data publik. Header X-HMIF-Admin bernilai 1 meminta data termasuk draf dan memerlukan cookie sesi yang valid. POST /api/data menerima type dan payload untuk mutasi admin.

POST /api/auth menerima login, session, logout atau change-credentials. Semua POST memakai JSON dan header X-HMIF-Client bernilai web dari origin aplikasi. Browser mengirim cookie HttpOnly secara otomatis. Uji kontrak melalui tests/api.test.ts.
