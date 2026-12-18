# OGD-Radar

Internal web page that lists Open Government Data (OGD) datasets from the Basel-Stadt
data catalog ([Dataspot](https://datenkatalog.bs.ch)).

A toggle switches between two lists; search and filters are kept when switching:

1. **Nicht publiziert** (default) — datasets with public state `DRAFT`
2. **Publiziert** — datasets with public state `PUBLIC`

Datasets are grouped by publishing organization (`publishingOrganization`, "Publizierende Organisation")
and publisher (`publisher`, "Herausgeber") and can be searched by title, organization and publisher.
Descriptions are not part of the list; each one is loaded via
`/api/ogd-datasets/<id>/description` when its dataset table becomes visible.

Datasets under the collection *OGD-Datensätze aus Huwise (intern)* (including nested
collections) are excluded. The website UI is German; code and documentation are English.

Production URL (internal nginx): `https://dcc.pvpinternal.bs.ch/ogd-radar`

## Stack

- [Nuxt 4](https://nuxt.com) extending the [`bs-dashboard-base`](https://github.com/StataBS/bs-dashboard-base) layer (Kanton Basel-Stadt design system), same look and feel as the Verzeichnis der Verfahren mit Personendaten
- [Bun](https://bun.sh) as package manager, [Biome](https://biomejs.dev) for linting and formatting
- No separate backend: Nitro server routes call the Dataspot Query API directly, so credentials stay on the server

## Configuration

All configuration is read from `.env` (see `.env.example`):

| Variable | Description |
| --- | --- |
| `DATASPOT_TENANT_ID` | Entra ID tenant of the Dataspot service app registration |
| `DATASPOT_CLIENT_ID` | Client ID of the service app registration |
| `DATASPOT_CLIENT_SECRET` | Client secret of the service app registration |
| `DATASPOT_EXPOSED_CLIENT_ID` | Client ID of the Dataspot API exposed in Entra ID (scope `api://<id>/.default`) |
| `DATASPOT_SERVICE_USER_ACCESS_KEY` | Access key of the Dataspot service user |
| `DATASPOT_INTERN_COLLECTION_UUID` | Optional. Root UUID of the intern OGD collection (defaults to the prod UUID) |

The Dataspot API base URL and database name (`prod`) are hardcoded in `shared/dataspot.ts`.

The `DATASPOT_*` variables provide a service-to-service (M2M) token for Dataspot. There is
no login for website users; access control is handled by nginx on the internal host.

## Development

```bash
bun install
bun run dev
```

The app runs on <http://localhost:3000/ogd-radar/> (`app.baseURL` is `/ogd-radar/`).

Other scripts:

- `bun run check` – lint and fix with Biome
- `bun run tsc` – type checking
- `bun run build` – production build

## Running with Docker

The `Dockerfile` builds the app and serves it with the Nitro production server on
port `8035`. Pass the `DATASPOT_*` variables at runtime (e.g. via `--env-file`);
do not bake them into the image.

```bash
docker build -t ogd-radar .
docker run --rm -p 8035:8035 --env-file .env ogd-radar
```

The app is then available at <http://localhost:8035/ogd-radar/>.

## Deployment

1. Push to `main` (or a tag): GitHub Actions builds and pushes the image to GitHub
   Container Registry (`ghcr.io/<org>/ogd-radar`).
2. GitLab on the server pulls the image, maps host port **8035** to container port
   **8035**, and injects the `DATASPOT_*` runtime environment variables.
3. Nginx proxies `https://dcc.pvpinternal.bs.ch/ogd-radar/` to the container and
   restricts access to the internal network.

## Where to change things

- Dataspot SQL: `server/utils/dataspotQueries.ts`
- Dataspot base URL and database: `shared/dataspot.ts`
- Row mapping / quote stripping: `server/utils/ogdDatasetMapper.ts`
- Page layout, grouping and sticky headings: `app/pages/index.vue`
- Data loading and sorting: `app/composables/useOgdDatasets.ts`
- Search, filters, status and URL parameters (`q`, `org`, `pub`, `status`): `app/composables/useOgdDatasetFilter.ts`
- On-demand description loading: `app/composables/useOgdDatasetDescription.ts`, `server/api/ogd-datasets/[id]/description.get.ts`
- Search band and status toggle: `app/components/SearchFilterBar.vue`, `app/components/StatusToggle.vue`
- Dataset details: `app/components/OgdDatasetAccordion.vue`, `app/components/OgdDatasetTable.vue`
- Header/footer links: `app/app.config.ts`; footer without feedback button: `app/components/SiteFooter.vue`
