# Angelic Ambience — Jahreskarten

Die Übersicht zeigt die Jahreskarten 2025–2021 untereinander. Die Jahreszahl und der Playlisttitel stehen außerhalb der drehbaren Karte und bleiben auf beiden Seiten sichtbar. Ein Klick dreht die Karte per CSS-3D-Transformation; die Rückseite enthält eine eigenständig scrollbar dargestellte Jahresseite. Der Rückweg erfolgt über „Zur Vorderseite“. Verdeckte Inhalte sind nicht mit der Tastatur erreichbar. Reduzierte Bewegung wird berücksichtigt.

## Historische Quellen

- 2023: `6c6d95a` (15.12.2023)
- 2024: `cfae5bb` (20.12.2024)
- Originaldateien sowie der Arbeitsstand vor dem ersten Remix liegen unter `originals/`.
- 2023–2025 werden direkt aus den vollständigen Git-Ständen gebaut, einschließlich originaler App-, Content-, CSS- und öffentlicher Dateien. Die Rückseiten laden diese isolierten Seiten per iframe aus `public/history/`. Dadurch greifen die Styles der Kartenübersicht nicht mehr in die historischen Seiten ein. Nur historische Asset-Pfade und bereits injizierte alte Bundle-Verweise werden für den Archivpfad repariert. `python3 scripts/restore-history.py` erstellt die historischen Builds reproduzierbar; die zugehörigen Commits stehen jeweils in `source.json`.
- Für 2021/2022 sind hier keine historischen Seiten oder Postkarten erhalten. Diese Karten zeigen ausdrücklich als Musikarchiv gekennzeichnete Playlists, ohne eine Originalgestaltung zu behaupten.
- Der vorherige Ansatz mit gekürzten restaurierten Komponenten wird nicht mehr verwendet. Eine visuelle Browserkontrolle war mangels Computer-Use-Berechtigung nicht möglich; die historischen Builds, Bundle-/CSS-Asset-Pfade und die Kartenbedienung wurden geprüft.

`npm start` startet die lokale Vorschau. `npm run build` erstellt `build/`. Keine Veröffentlichung vorgenommen.
