# Melon

Schlagen Sie Melon-Charts, Titel, Alben, Künstler und Playlists direkt in DeepSeek Harness nach — über den Melon-MCP-Server von Kakao Entertainment (Beta) ohne Schlüssel oder Melon-Login.

Kein offizielles Plugin von Melon oder DeepSeek.

## Verwendung

1. Aktivieren Sie **Melon** in den DSH-Plugins.
2. Fragen Sie direkt im Chat oder nutzen Sie `/melon` (Leertaste oder Tab zeigt `chart`, `search`, `info`, `artist`, `new`, `genre`, `playlist`, `plays`, `play`, `ask`). `/melon` allein zeigt die Top 10 der Echtzeit-Charts.
3. Ergebnisse werden als `.md`, `.csv` und `.txt` im Ordner `멜론/` Ihres Arbeitsbereichs abgelegt.

## Einschränkungen

- **Menge & Größe**: Bis zu 30 Titel pro Chart-Abruf, 100 Treffer pro Suchseite und bis zu 200 IDs für Details/Links ([Endpunkte](endpoints.md)).
- **Abruf-Limits**: Kein veröffentlichtes Limit, aber etwa 100 Abrufe in wenigen Sekunden werden kurz blockiert. Das Skript stellt höchstens 4 Anfragen gleichzeitig, wartet bei einer Blockade und versucht es erneut.
- **Anmeldung & Rechte**: Nur-Lese-Abfragen ohne Login; persönliche Kontofunktionen sind ausgeschlossen.
- **Datenaktualität**: Echtzeit-TOP100 stündlich, Tages-/Wochencharts nach Melon-Zyklus.
- **Nicht unterstützt**: Album-Charts, historische Charts, Liedtexte, direkte Audiowiedergabe in DSH und Kontodaten.
- **Dienststatus**: Der Melon-MCP-Server befindet sich in der Beta und kann sich unangekündigt ändern.
- **Kosten**: Kostenlos; für vollständige Wiedergabe auf Melon kann ein Abo nötig sein.
- **Datenschutz & Speicherung**: Nur Suchbegriffe und Melon-IDs werden gesendet; Exporte bleiben lokal im Ordner `멜론/`.
- **Region & Sprache**: Koreanischer Dienst; internationale Künstler am besten englisch suchen. Plugin-UI unterstützt 9 Sprachen.
- **Netzwerk**: Internetverbindung zu `https://mcp.melon.com/mcp` erforderlich.
