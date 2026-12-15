# Idea Bubbles

![Screenshot](docs/screenshot.png)

A tiny web app that shows ideas as bubbles grouped by topic, so they don't get forgotten.
Ideas live in `ideas.json` in this folder. No database, no dependencies.

## Run

```sh
node server.js        # then open http://localhost:4321
```

- Type an idea in the top bar and press Enter to add it to the chosen topic.
- Click a bubble to edit its notes, move it to another topic, or delete it.
- Click a topic's name to rename it or change its colour. "+ Topic" adds a new one.

Every save is committed to git automatically (only `ideas.json`), so the repo keeps the history.
Options: `AUTO_COMMIT=0` to skip committing, `AUTO_PUSH=1` to also push after each save, `PORT=8080` to change the port.

You can also edit `ideas.json` by hand (or on GitHub) and reload the page.
