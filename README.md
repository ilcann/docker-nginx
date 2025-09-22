# docker-nginx

Bu repo, Nginx ters proxy arkasında React (Vite) tabanlı bir frontend ve NestJS tabanlı bir backend (API) çalıştırmak için örnek bir Docker Compose kurulumu içerir.

## Mimari

- `frontend`: Vite + React geliştirme sunucusu (port `5173`).
- `backend`: NestJS API (env `PORT=5000`).
- `nginx`: Frontend ve Backend için reverse proxy. Dışarıdan gelen istekleri yönlendirir.

### Ağ ve Port Haritası

- Nginx dış portu: `http://localhost:5000`
  - `/` -> Frontend (Vite dev server)
  - `/backend` -> Backend (NestJS API) — Nginx, `/backend/*` isteklerini backend'e rewrite ile yönlendirir.
- Frontend konteyner portu: `5173` (host: `5002`)
- Backend konteyner portu: `5000` (host: `5001`)

Docker Compose servisleri:

- `backend`: `5001:5000` (container PORT=5000)
- `frontend`: `5002:5173` (container 5173), env: `VITE_API_URL=http://localhost:5001`
- `nginx`: `5000:80` (Nginx 80 -> dış 5000)

Not: Geliştirme sırasında API çağrıları Nginx üzerinden `http://localhost:5000/backend/...` veya doğrudan `http://localhost:5001/...` olarak yapılabilir. Frontend, kendi içinde `VITE_API_URL` ile doğrudan backend'e erişecek şekilde yapılandırılmıştır.

## Ön Koşullar

- Docker ve Docker Compose
- Windows PowerShell (komut örnekleri PowerShell uyumludur)

## Hızlı Başlangıç

Projenin kök dizininde aşağıdaki komutu çalıştırın:

```powershell
# İlk kurulum ve başlatma
docker compose up --build -d

# Logları izlemek için
docker compose logs -f
```

Uygulama adresleri:

- Frontend (Nginx üzerinden): `http://localhost:5000/`
- Backend (Nginx üzerinden): `http://localhost:5000/backend`
- Backend (doğrudan): `http://localhost:5001/`
- Frontend (doğrudan Vite dev server): `http://localhost:5002/`
- Swagger (Nginx üzerinden backend `api`): `http://localhost:5000/backend/api`
- Swagger (doğrudan backend): `http://localhost:5001/api`

## Geliştirme Akışı

- Kod değişiklikleri (frontend ve backend) ilgili konteynerlerde `dev` komutlarıyla hot-reload eder.
- Backend NestJS giriş noktası `src/main.ts` olup `PORT` env değeriyle dinler (default `5000`).
- Frontend Vite, container içinde `--host 0.0.0.0` ile dışarı açılır.

Yerel bağımlılık kurulumu konteyner içinde `pnpm` ile yapılır (Dockerfile'larda global pnpm kurulumu vardır). Yerel makinede pnpm kurmanıza gerek yoktur.

## Sık Karşılaşılan Sorunlar

- Port çakışması: `5000`, `5001`, `5002` portları başka bir uygulama tarafından kullanılıyorsa host portlarını `docker-compose.yml` içinde değiştirin.
- Nginx upstream isimleri: `nginx/default.conf` dosyası, Compose servis isimlerine ve varsayılan container adlarına (`docker-nginx-frontend-1`, `docker-nginx-backend-1`) göre yapılandırılmıştır. Compose proje adını değiştirirseniz veya ölçekleme yaparsanız, upstream hedeflerini servis isimleriyle çözümleyecek şekilde güncellemeniz gerekebilir. Örn. `server frontend:5173;` ve `server backend:5000;` kullanmak daha dayanıklıdır.
- CORS: Nginx üzerinden erişim kullanıyorsanız, backend CORS ayarlarını veya Nginx headerlarını ihtiyaca göre ekleyin.

## Dizin Yapısı

```text
backend/
  Dockerfile
  src/
    main.ts
    app.controller.ts
frontend/
  Dockerfile
  src/
    main.tsx
    App.tsx
nginx/
  Dockerfile
  default.conf

docker-compose.yml
```

## Faydalı Komutlar (PowerShell)

```powershell
# Servisleri başlat (detached)
docker compose up -d

# Derleyip başlat
docker compose up --build -d

# Logları izle
docker compose logs -f

# Tek servis logu (ör: backend)
docker compose logs -f backend

# Servisleri durdur
docker compose down

# Sadece bir servisi yeniden başlat (ör: frontend)
docker compose restart frontend
```

## Notlar ve İyileştirmeler

- Nginx `default.conf` içinde upstream olarak sabit container isimleri kullanılıyor. Compose'da servis isimleriyle çözümleme yapmak için şu şekilde sadeleştirme önerilir:

```nginx
upstream frontend { server frontend:5173; }
upstream backend  { server backend:5000; }
```

- Frontend çevre değişkeni `VITE_API_URL=http://localhost:5001` doğrudan backend'e işaret eder. Nginx üzerinden erişim tercih edilecekse `http://localhost:5000/backend` olarak ayarlanabilir.

- Backend `Dockerfile` içinde `EXPOSE 4000` tanımlı; uygulama `PORT=5000` ile çalıştığı için `EXPOSE 5000` olarak güncellenebilir (işlevsellik açısından şart değildir, bellek amaçlıdır).

---

Herhangi bir sorunda issue açabilir veya katkıda bulunabilirsiniz.
