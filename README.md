# D&D 5e Initiative Tracker

A simple, client-side web app for tracking combat initiative order in Dungeons & Dragons 5th Edition.

## Features

- **Add Players & Monsters** - Toggle between player and monster types, enter name and initiative roll
- **Automatic Sorting** - Combatants are sorted by initiative (highest first)
- **Tie Resolution** - When initiatives match, a popup lets you choose the turn order
- **Combat Controls** - Start combat, advance turns, and end combat
- **Jump to Turn** - Skip directly to any combatant's turn during combat
- **Undo Support** - Revert turn advances, additions, and removals
- **Round & Time Tracking** - Displays current round and elapsed in-game time (6 seconds per round)
- **Responsive Design** - Works on mobile and desktop browsers

## Usage

1. Open `index.html` in any modern web browser
2. Add combatants using the form (toggle Player/Monster, enter name and initiative)
3. Click "Start Combat" when ready
4. Use "Next Turn" to advance through the initiative order
5. Use "Go To" to jump to a specific combatant's turn
6. Use "Undo" to revert changes
7. Use "End Combat" to reset

## Deployment

This is a static site with no build step required. Deploy by:

- **GitHub Pages**: Push to a repo and enable Pages in settings
- **Any static host**: Upload the three files (`index.html`, `style.css`, `app.js`)
- **Local**: Open `index.html` directly in a browser

## Files

```
index.html  - Main HTML structure
style.css   - Styling (mobile-first with desktop breakpoints)
app.js      - Application logic
```

## License

MIT
