# Solve Tango

A daily Tango logic puzzle built with Angular. Fill the 6×6 board with suns and moons while keeping every row and column balanced.

## Requirements

- Node.js 20.11 or newer
- npm

## Run locally

```bash
npm install
npm start
```

Open the local URL printed by Angular CLI (usually `http://localhost:4200`).

## Build

```bash
npm run build
```

The production build is written to `dist/`.

## How to play

- Click an empty tile to cycle through sun, moon, and empty.
- Each row and column must contain exactly three suns and three moons.
- No row or column may contain three identical symbols consecutively.
- Use **Get a hint** to reveal one tile, **Check my board** to validate your entries, or **Show me the solution** to reveal the completed grid.

## Tech stack

- Angular standalone components
- TypeScript
- CSS
