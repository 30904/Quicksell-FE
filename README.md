# Customer List App

A performant React application for managing, searching, and sorting a million customer records with a modern, virtualized UI. Built for placement test evaluation.

## Features

- ⚡ Handles 1,000,000+ customer records efficiently
- 🔍 Fast search and multi-column sorting
- ♾️ Infinite scroll with virtualized table rendering
- ✅ Select-all and row selection
- 🎨 Pixel-perfect, modern UI (custom CSS)
- 🧑‍💻 Built with React, TypeScript, Vite

## Screenshots

![App Screenshot](public/screenshot.png)

## Getting Started

### Prerequisites
- Node.js (v16+ recommended)
- npm

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

### Type Checking
```bash
npm run type-check
```

### Build
```bash
npm run build
```

## Project Structure
```
├── src/
│   ├── components/         # UI components (table, header, loader, etc.)
│   ├── data/               # Data source and worker
│   ├── lib/                # Utility functions
│   ├── styles/             # CSS files
│   └── types/              # TypeScript types
├── public/                 # Static assets
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
```

## Technologies Used
- React
- TypeScript
- Vite
- CSS (custom, no frameworks)

## Author
Arnav

## License
MIT
