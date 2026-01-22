# LeadHunter

**Find clients faster** | **Знаходь клієнтів швидше**

Free desktop app for finding potential clients on Google Maps.

## Quick Start

### macOS
Double-click `start.command` — browser opens automatically.

### Windows
Double-click `start.bat` — browser opens automatically.

### Manual (any OS)
```bash
# 1. Install dependencies (first time only)
npm install

# 2. Start the app
npm run dev

# 3. Open browser
# http://localhost:3000
```

## Requirements

- **Node.js 18+** (recommended: 20+)
- **npm** or **yarn**
- Internet connection

### Check Node.js version
```bash
node -v  # should be v18.0.0 or higher
```

### Install Node.js
- **macOS**: `brew install node` or download from [nodejs.org](https://nodejs.org)
- **Windows**: Download from [nodejs.org](https://nodejs.org)
- **Linux**: `sudo apt install nodejs npm` or use [nvm](https://github.com/nvm-sh/nvm)

## Features

- Search businesses by category and location
- 25+ business categories
- Real-time results with Server-Sent Events
- Filters: phone, no website, min reviews, rating
- Sort by any column
- Mark leads as processed
- Auto-save results (localStorage)
- Export to CSV
- Interactive map with distance calculation
- UA/EN language switcher

## How to Use

1. Click "Search" to open settings
2. Select business category
3. Enter location (city, country)
4. Optionally click on map for precise search point
5. Click "Start Search"
6. Results appear in real-time
7. Filter and sort the table
8. Mark processed leads
9. Export to CSV

## Project Structure

```
├── app/                 # Next.js app router
│   ├── api/            # API routes (search, export)
│   └── page.tsx        # Main page
├── components/         # React components
│   └── ui/            # shadcn/ui components
├── hooks/             # Custom React hooks
├── lib/               # Utilities
├── public/            # Static files
└── scraper.js         # Puppeteer scraper
```

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Tech Stack

- Next.js 16 + React 19
- TypeScript
- Tailwind CSS + shadcn/ui
- Puppeteer (headless Chrome)
- Leaflet (maps)
- Server-Sent Events (real-time)

## Troubleshooting

### "Puppeteer failed to download Chromium"
```bash
npx puppeteer browsers install chrome
```

### Port 3000 is busy
```bash
PORT=3001 npm run dev
```

### Permission denied on macOS
```bash
chmod +x start.command
```

---

MIT License
