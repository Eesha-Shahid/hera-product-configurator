# Hera Product Configurator

A 3D bathroom configurator for **HERA Bathroom** (Singapore), plus the **sales console** the team uses to turn every saved design into a sale.

Shoppers build a vanity set in the browser, see the price update as they go, and save the design with their contact details. That creates a lead, sends them their design on email and WhatsApp, and puts them in the sales team's pipeline.

**Back end:** [hera-product-configurator-server](https://github.com/Eesha-Shahid/hera-product-configurator-server) (Go API, Postgres, Respond.io, Resend)

![React](https://img.shields.io/badge/React-18-149c99?style=flat-square&logo=react&logoColor=white)
![Three.js](https://img.shields.io/badge/React_Three_Fiber-3D-149c99?style=flat-square&logo=threedotjs&logoColor=white)
![Mantine](https://img.shields.io/badge/Mantine-7-149c99?style=flat-square&logo=mantine&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-149c99?style=flat-square&logo=reactquery&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-149c99?style=flat-square&logo=vite&logoColor=white)
![Netlify](https://img.shields.io/badge/Netlify-deployed-149c99?style=flat-square&logo=netlify&logoColor=white)

<img src="docs/screenshots/lead-tracker.webp" alt="Sales console: lead tracker with KPI cards, pipeline tabs and lead list" width="100%" />

---

## Contents

- [The 3D configurator](#the-3d-configurator)
- [The sales console](#the-sales-console)
- [How leads move through the pipeline](#how-leads-move-through-the-pipeline)
- [Architecture and data model](#architecture)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Deployment](#deployment)

## The 3D configurator

| Vanity cabinet in 3D | Mix and match |
| --- | --- |
| <img src="docs/screenshots/configurator.webp" alt="3D vanity cabinet in the configurator" /> | <img src="docs/screenshots/configurator-customize.webp" alt="Customise panel with breadth, width and colour options" /> |

- **Real-time 3D** with React Three Fiber and drei. The vanity cabinet, stand, basin or countertop, tap, pop-up, overflow ring and handles are separate models swapped live.
- **Mix and match:** breadth (40 or 46 cm), width (60 or 80 cm), colours, insert basin or countertop with ceramic and glass finishes, taps, handles and stands. Every choice shows its dimensions and price.
- **Live price and shopping list:** the cart button shows the running total, and the drawer lists every part.
- **Dimensions toggle** overlays measurements on the model.
- **Save design:** name, email and WhatsApp number. The design gets a shareable link (`?session_key=…`) that reopens it exactly as saved.
- Works on desktop and mobile, with a separate mobile layout.

## The sales console

Signed-in staff open `/user/tracking`. **Admins** see every lead and manage users. **Salespeople** see only the leads assigned to them.

### At a glance

- **KPI cards:** total leads, new this week, **follow-ups due**, showroom visits in the next 7 days, conversion rate and, for admins, unassigned leads. The follow-up and unassigned cards are clickable filters.
- **Pipeline tabs:** New → Contacted → Appointment → Visited → Won, with each stage's count and share of all leads. Click one to filter.
- **Search** across name, email and phone (and salesperson, for admins), plus filters for buying phase, salesperson or unassigned, and "follow-up due". Sorting by newest, oldest, recently updated, next appointment or name.
- **Shareable views:** every filter, the page, the view and the open lead live in the URL.

### List and board

<img src="docs/screenshots/pipeline-board.webp" alt="Pipeline board with leads grouped by stage" width="100%" />

The **list** shows each lead with their stage, the **next step** (for example *"First call overdue"*, *"Follow-up 2 in 3 days"*, *"Showroom tomorrow"*), buying phase, latest saved design and salesperson. WhatsApp and call buttons sit on every row.

The **board** groups leads by stage. Drag a card forward to move it:

| Drop on | What gets saved |
| --- | --- |
| Contacted | Follow-up 1 is set to today, if it was empty |
| Appointment | Opens the lead so you can pick the appointment date |
| Visited | *Visited showroom* = yes |
| Won | *Visited showroom* and *Purchased* = yes |

Moving a lead backwards is done in the lead details, so a stray drag can't erase data.

### Lead details

<img src="docs/screenshots/lead-details.webp" alt="Lead details drawer with follow-up timeline" width="100%" />

Clicking a lead opens a side panel with:

- **Quick actions:** WhatsApp, call, email and copy contact details.
- **Saved designs:** every design they saved, newest first, each opening in 3D.
- **Qualification:** buying phase (haven't collected keys, collected keys, renovating), key collection date and interested products.
- **Follow-up timeline:** three follow-ups with a **Log follow-up today** button. Dates must stay in order.
- **Showroom:** next appointment date, *visited* and *purchased* switches.
- **Assignment** (admins) and **notes**.
- Only changed fields are sent when you save, and the stage badge and next step update as you edit.

### Bulk assignment and export

<img src="docs/screenshots/bulk-assign.webp" alt="Bulk assignment bar with three leads selected" width="100%" />

Admins can select leads and assign them to a salesperson, or unassign them, in one action. **Export** downloads a CSV of the leads that match the current filters (up to 5,000 rows).

### Salesperson view

<img src="docs/screenshots/salesperson-view.webp" alt="Lead tracker as seen by a salesperson" width="100%" />

Salespeople get the same console scoped to their own leads, without the assignment controls. The server enforces this, not just the UI.

## How leads move through the pipeline

<img src="docs/assets/lead-lifecycle.svg" alt="Lead lifecycle: design, save, lead created, instant follow-up, conversation, then pipeline stages" width="100%" />

A lead's **stage** is worked out from the fields the team already fills in, so it can't drift out of sync:

| Stage | Rule |
| --- | --- |
| **Won** | Purchased |
| **Visited** | Visited the showroom |
| **Appointment** | A showroom appointment date is set |
| **Contacted** | Follow-up 1 is logged |
| **New** | None of the above |

A **follow-up is due** when a lead hasn't bought, hasn't had all three follow-ups, and either nobody has called within **2 days** of saving or the last follow-up was more than **7 days** ago. The same rules run on the server (`internal/pkg/contact/pipeline.go`) and in the console (`src/views/tracking/pipeline.ts`).

## Architecture

<img src="docs/assets/architecture.svg" alt="Architecture: shopper and sales team, Netlify front end, Go API, Postgres, Respond.io, Resend" width="100%" />

### Data model

<img src="docs/assets/data-model.svg" alt="Data model: contacts, configuration_sessions, users, clients and product_sets" width="100%" />

## Getting started

Requires Node.js 20+ and the [API server](https://github.com/Eesha-Shahid/hera-product-configurator-server) running locally or deployed.

```bash
git clone https://github.com/Eesha-Shahid/hera-product-configurator.git
cd hera-product-configurator
npm install
echo "VITE_API_URL=http://localhost:8080" > .env
npm run dev
```

- Configurator: <http://localhost:5173>
- Sales console: <http://localhost:5173/auth> (register, then have an admin approve the account)

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run lint` | ESLint |
| `npm run preview` | Serve the production build |

The 3D models, textures and HDRI lighting live in `public/` (about 50 MB).

## Project structure

```text
src/
├── components/            # 3D scene (Canvas, VanityCabinet, Basin, Tap, …), customise panel, cart, save form
├── views/
│   ├── productConfiguration/   # the configurator page
│   ├── tracking/               # sales console: lead tracker
│   │   ├── index.tsx           #   page state, URL sync, data loading
│   │   ├── pipeline.ts         #   stages, follow-up rules, next-step logic
│   │   └── components/         #   KPI cards, pipeline tabs, toolbar, table, board, drawer, bulk bar
│   ├── userMangement/          # approve and remove staff accounts
│   └── layout/                 # sign-in layout and the console shell
├── lib/
│   ├── services/          # Axios API clients (contacts, users, auth, sessions, product sets)
│   ├── hooks/             # TanStack Query hooks
│   └── context/           # auth, services, event system
├── store/                 # Zustand store for the 3D design
└── routing/               # console routes and role access
public/                    # GLB models, textures, HDRI, product images
```

## Deployment

The app deploys to **Netlify**. `netlify.toml` adds an SPA fallback so `/user/*` routes work on refresh. The GitHub workflow builds with `VITE_API_URL` from the repository variables and deploys through the shared `shopxr-lib/common` Netlify workflow on every push to `main`. Pull requests get preview deploys, and the API accepts their origins.

---

<sub>Built by [Eesha Shahid](https://github.com/Eesha-Shahid) at [ShopXR](https://shopxr.org) for HERA Bathroom.</sub>
