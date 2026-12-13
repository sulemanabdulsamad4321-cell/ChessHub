# ChessHub 1.1 — replay repair and offline cache

## What changed
- Fixed the Chess.js loading mismatch. The original project requested Chess.js 1.4.0 as a classic global script, while that release is distributed as an ES module. The app expects the global `Chess` constructor and the legacy `load_pgn()` API.
- Switched to the compatible Chess.js 0.10.3 browser build, which exposes the global constructor and supports this project's existing PGN/FEN replay code.
- Added a service worker that caches the website files and the Chess.js script.
- Kept the existing localStorage key (`chesshub_v1`) so existing records in this browser are not intentionally reset.

## Install / run in VS Code
1. Extract this ZIP.
2. Open the `ChessHub` folder in VS Code.
3. Right-click `index.html` and choose **Open with Live Server**.
4. Keep the laptop online for the first successful load so the browser can download Chess.js and cache it.
5. Refresh the page once after the service worker installs.
6. Test a saved PGN replay while online. Then disconnect the internet and refresh the same Live Server address to test the cached replay.

## Offline limitations
- Offline replay is available only after the first successful online load has cached Chess.js, and only for the same browser + same localhost origin.
- The browser must have service-worker support and must not have cleared site data.
- Google Fonts are still remote; the page falls back to local system fonts when offline.
- Content is still stored in this browser's localStorage. It is not yet synced to a public website or another device.

## Stockfish status
Stockfish is **not included in this ZIP**. Its browser build needs matching JavaScript and WebAssembly engine files and must be wired to the app through a Web Worker. I have not inserted placeholder files or claimed engine analysis works. This should be the next separate upgrade after PGN replay is confirmed working.

## AI Coach / appearance
The conversational AI coach, voice commentary, board themes and piece sets are not included in this build. They should be added after the replay and engine foundation is tested.

## Libraries and licences
- Chess.js 0.10.3: BSD-2-Clause. Project library reference: https://cdnjs.com/libraries/chess.js/0.10.3
- Stockfish is not bundled in this release. When added, include its GPL-3.0 licence and corresponding source/build information.

## Important security note
This is still a local prototype, not a secure public content-management system. There is no administrator login or cloud database yet. Do not publish it as a private admin system until authentication and server-side authorization are implemented.


CHESSHUB 1.2 - REPLAY DISPLAY FIX
--------------------------------
This update widens the replay dialog, gives the board more room, uses a
responsive two-column layout on larger screens and stacks the board and
move panel on smaller screens. White and black pieces now have separate
contrast styling.

To install:
1. Close the old Live Server tab.
2. Extract this ZIP into a NEW folder.
3. Open the new ChessHub folder in VS Code.
4. Run index.html with Live Server.
5. Test a game from the starting position through the final move.

This is a replay-layout and piece-visibility update. It does not add
Stockfish evaluation or the conversational AI coach.


CHESSHUB 1.3 — REPLAY DISPLAY REBUILD
- Rebuilt the replay dialog sizing and responsive layout.
- Gives the board a larger square display area on desktop.
- Places the move panel beside the board on wide screens and below it on smaller screens.
- Improves contrast for both white and black Unicode chess pieces.
- Applies the same piece visibility treatment to puzzle positions.
- Keeps the existing game data key and replay controls.
Recommended test: open a saved game at its starting position and confirm all 64 squares and 32 pieces are visible before stepping through moves.


CHESSHUB 1.4 — SVG PIECE REPLACEMENT
- Replaced font-dependent Unicode chess symbols with 12 original SVG chess-piece files.
- The SVGs are stored in assets/pieces and load locally; no external piece-image request is made.
- Replay games and puzzle positions use the same piece renderer.
- Service worker cache name updated and all 12 SVGs are precached for offline use.
- These are original Staunton-inspired vector drawings created for this project, not copied from Chess.com or Lichess.

If an older version still appears, close the site tab, stop Live Server, restart it, and hard-refresh (Ctrl+Shift+R). If the browser keeps an old service worker, use DevTools > Application > Service Workers > Unregister, then reload once.
