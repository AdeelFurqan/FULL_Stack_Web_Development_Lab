# Deployment: Docker and CI/CD

## The containers

```mermaid
flowchart LR
  B[Browser] -->|port 8080| W
  subgraph Docker Compose
    W["web<br/>nginx + React files"] -->|/api| A["api<br/>NestJS, port 3000"]
    A --> D[("db<br/>PostgreSQL 16")]
    D --- V[(db-data volume)]
  end
```

- Only `web` is open to the outside. nginx serves the React app and forwards `/api` to the API.
- Each container has a health check. Compose starts them in order: `db`, then `api`, then `web`.
- Orders and products live in the `db-data` volume, so they survive restarts and new versions.
- Both of our images use multi-stage builds: compilers and dev packages stay out of the final image, and nothing in it runs as root.

## Run it on your computer

You need Docker Desktop.

```bash
cd "lab 13/ecommerce"
cp .env.example .env            # Windows cmd: copy .env.example .env
docker compose up --build -d
```

Open http://localhost:8080.

| Command | What it does |
|---|---|
| `docker compose ps` | Show the containers and their health |
| `docker compose logs -f api` | Follow the API logs |
| `npm run test:api` | End-to-end tests against the running shop (adds test data; needs Node 22) |
| `docker compose down` | Stop, keep the data |
| `docker compose down -v` | Stop and delete the data |

## The pipeline

File: `.github/workflows/ecommerce-ci-cd.yml` in the root of the repository.

```mermaid
flowchart LR
  P[Push or pull request] --> T["1. Test<br/>compile, unit tests,<br/>frontend build, npm audit"]
  T --> I["2. Images<br/>build, start whole shop,<br/>end-to-end tests"]
  I -->|main only| R[("GitHub Container<br/>Registry")]
  R --> S["3. Staging<br/>pull images, deploy,<br/>test again"]
  S -->|if a server is set up| X["4. Production<br/>deploy over SSH,<br/>roll back if unhealthy"]
```

- A failed step stops everything after it, so an image is published only after its tests pass.
- Images are tagged with the commit ID, so staging and production run exactly what was tested.
- Pull requests run steps 1 and 2 only. They never publish or deploy.
- Staging is a clean temporary GitHub machine. It proves the published images deploy correctly, then it is deleted.
- Steps 1 to 3 need no setup or secrets. Push to `main` and open the **Actions** tab.

## Run the published images

The images appear under **Packages** on your GitHub profile. If they are private, first run `docker login ghcr.io` with a personal access token that has `read:packages`.

In a folder with `docker-compose.yml`, `deploy.sh` and a `.env` containing `DB_PASSWORD=...` (on Windows use Git Bash or WSL):

```bash
IMAGE_PREFIX=ghcr.io/your-github-name bash deploy.sh latest
```

## Turn on production (step 4, optional)

You need a Linux server with Docker and the Compose plugin.

1. On the server: `mkdir ~/ecommerce`, then create `~/ecommerce/.env` with `DB_PASSWORD=<a strong password>` and `WEB_PORT=80`.
2. On GitHub, open **Settings > Secrets and variables > Actions** and add these secrets:

   | Secret | Value |
   |---|---|
   | `DEPLOY_HOST` | Server address |
   | `DEPLOY_USER` | SSH user that may run Docker |
   | `DEPLOY_SSH_KEY` | Private SSH key for that user |
   | `DEPLOY_KNOWN_HOSTS` | Output of `ssh-keyscan <server address>` |

3. On the **Variables** tab add `DEPLOY_ENABLED` = `true`.

The next push to `main` deploys to the server. `deploy/deploy.sh` waits for the health checks and returns to the previous version if the new one fails.

**Before using a public server:** the shop's login is demo-only. Anyone who opens the site can manage products.
