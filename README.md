# Krohns Buchhaltung – Grundprodukt

Eine einfache Buchhaltungs-App für Selbstständige und kleine Firmen.
Sie läuft komplett im Browser, braucht keinen Server und keine Installation.

![Vorschau](docs/vorschau.png)

## Was die App kann

- Einnahmen und Ausgaben erfassen (Datum, Betrag brutto, USt-Satz, Kategorie, Beschreibung)
- Übersicht: Einnahmen, Ausgaben, Gewinn und USt-Zahllast pro Jahr
- Monatsübersicht (netto)
- Suche in den Buchungen
- CSV-Export für den Steuerberater (öffnet direkt in Excel)
- Sicherung herunterladen und wieder laden
- Kleinunternehmer-Modus (ohne Umsatzsteuer)
- Heller und dunkler Modus, funktioniert auch am Handy

## App starten

Doppelklick auf `index.html`. Fertig.

## Für einen neuen Kunden anpassen

Alles Kundenspezifische steht in **einer Datei**: `config/config.js`.

1. Den Ordner `kunden/beispiel-baeckerei` kopieren und nach dem Kunden benennen.
2. In der kopierten `config.js` Name, Kürzel, Farben, Steuersätze und Kategorien ändern.
3. Diese Datei nach `config/config.js` kopieren.
4. Den ganzen Ordner (ohne `kunden/`) an den Kunden geben oder online stellen.

Am restlichen Code muss für einen Kunden nichts geändert werden.
Verbesserungen am Grundprodukt (in `src/`) kommen so automatisch allen Kunden zugute.

## Ordner

```
index.html          Startseite der App
config/config.js    Einstellungen des aktuellen Kunden
kunden/             Gespeicherte Einstellungen je Kunde
src/app.js          Logik (für alle Kunden gleich)
src/styles.css      Aussehen (für alle Kunden gleich)
```

## Wichtig

- Die Daten liegen nur im Browser des Nutzers. Regelmäßig „Sicherung herunterladen“ nutzen.
- Die App ersetzt keine GoBD-konforme Buchhaltungssoftware und keinen Steuerberater.
