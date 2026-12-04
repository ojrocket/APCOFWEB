# Temporary MySQL Connection Guide

This guide describes the temporary Docker/Kubernetes setup for MySQL.

> **Important:** the application currently uses `data/db.json` through `api/db/jsonDb.js`. The MySQL service and environment variables in this setup do not replace that JSON database yet. To make MySQL the real application database, the API database adapter and schema migration must be implemented. Until then, MySQL is available for tooling and for a later migration, but application data is not stored in MySQL.

## Temporary default credentials

The default values are for local testing only:

| Item | Value |
|---|---|
| Database | `apcof` |
| Application user | `apcof` |
| Application password | `change-me-temp` |
| Root password | `change-root-temp` |
| Host from host machine | `localhost` |
| Host from Docker/Kubernetes app containers | `mysql` |
| Port | `3306` |

Do not reuse these values in a shared or production environment.

## Connect with Docker Compose

1. Copy the example environment file:

   ```powershell
   Copy-Item .env.mysql.example .env
   ```

2. Edit `.env` and replace every temporary password.

3. Build and start the services:

   ```powershell
   docker compose up -d --build
   ```

4. Open:

   - Public website: http://localhost:3000
   - CMS: http://localhost:5173
   - API: http://localhost:4000/api/health

5. Connect to MySQL from PowerShell:

   ```powershell
   docker compose exec mysql mysql -u apcof -p apcof
   ```

   Enter `change-me-temp` unless you changed `MYSQL_PASSWORD`.

6. Connect as root if needed:

   ```powershell
   docker compose exec mysql mysql -uroot -p
   ```

7. The application-facing variables are:

   ```text
   MYSQL_HOST=mysql
   MYSQL_PORT=3306
   MYSQL_DATABASE=apcof
   MYSQL_USER=apcof
   MYSQL_PASSWORD=<temporary password>
   ```

## Connect MySQL to the application later

Before MySQL can become the active database:

1. Install a MySQL Node.js driver in the API, for example `mysql2`.
2. Replace `api/db/jsonDb.js` as the database implementation or add a database-switching adapter.
3. Create and migrate all tables and seed data in MySQL.
4. Set `DB_TYPE=mysql` and the `MYSQL_*` variables.
5. Verify all CRUD operations through the API.
6. Perform a data export/import from `data/db.json`.
7. Backup `data/db.json` before switching.

## Connect from MySQL Workbench or a desktop client

Use:

| Field | Value |
|---|---|
| Hostname | `127.0.0.1` |
| Port | `3306` |
| Username | `apcof` |
| Password | value of `MYSQL_PASSWORD` |
| Default Schema | `apcof` |

For root access, use `root` and `MYSQL_ROOT_PASSWORD`.

## Temporary Kubernetes setup

1. Build local images:

   ```powershell
   docker build -f api/Dockerfile -t apcof-api:temporary .
   docker build -f cms/Dockerfile -t apcof-cms:temporary .
   docker build -f website/Dockerfile -t apcof-website:temporary .
   ```

2. Load or push the images according to the Kubernetes cluster.

3. Deploy MySQL and the applications:

   ```powershell
   kubectl apply -f k8s/mysql.yaml
   kubectl apply -f k8s/application.yaml
   kubectl apply -f k8s/ingress.yaml
   ```

4. Check resources:

   ```powershell
   kubectl get pods -n apcof
   kubectl get svc -n apcof
   ```

   For local testing, add these temporary host entries:

   ```text
   127.0.0.1 www.apcof.local cms.apcof.local
   ```

   Then open http://www.apcof.local for the public website and http://cms.apcof.local for the CMS.

5. For temporary local MySQL access:

   ```powershell
   kubectl port-forward -n apcof service/mysql 3306:3306
   ```

   Then use host `127.0.0.1`, port `3306`, and the values in `k8s/mysql.yaml`.

## How to disconnect and remove MySQL

### Docker Compose

Stop containers only while retaining MySQL data:

```powershell
docker compose stop mysql
```

Stop all containers:

```powershell
docker compose down
```

Remove MySQL data permanently:

```powershell
docker compose down -v
```

Remove the temporary environment file:

```powershell
Remove-Item .env -ErrorAction SilentlyContinue
```

Before deleting data, export it if needed:

```powershell
docker compose exec mysql mysqldump -u apcof -p apcof > apcof-backup.sql
```

### Kubernetes

Remove all temporary Kubernetes resources:

```powershell
kubectl delete -f k8s/ingress.yaml
kubectl delete -f k8s/application.yaml
kubectl delete -f k8s/mysql.yaml
```

Remove the persistent MySQL volume data only after backing it up:

```powershell
kubectl delete pvc mysql-data -n apcof
```
