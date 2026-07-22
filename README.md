# WTTG III Tracking Assistant

An unofficial second-screen companion for **Welcome to the Game III**. It helps players organize the sites imported from Codex of Silence, Toxic Delights, and The Red Mirror without connecting to or modifying the game.

**Live site:** [efesu.github.io/wttg3-assistant](https://efesu.github.io/wttg3-assistant/)

## Features

- Independent site lists for all three Deep Wikis
- Availability and alphabetical sorting
- Recommended scan order based on the current in-game minute
- Four progress markers for every site and subpage
- Run notes and page-specific notes with local autosave
- VirtMesh mining rates and threat reference cards
- Full run backup and restore
- Annotated local HTML references for 51 sites and 81 subpages

## Privacy

The assistant does not collect live game data. Wiki lists, markers, notes, and run state remain in the browser's local storage. Run data can be moved between browsers using **Export Run** and **Import Run**.

## Development

```bash
npm install
npm run dev
```

Production checks:

```bash
npm run build
npm test
```

GitHub Pages is deployed automatically from `main` through the included GitHub Actions workflow.

## Disclaimer

This is an unofficial, fan-made companion project. It is not affiliated with or endorsed by the creators or publishers of *Welcome to the Game III*.

Game names, website designs, and extracted media remain the property of their respective rights holders. No license to redistribute those third-party assets is granted by this repository.
