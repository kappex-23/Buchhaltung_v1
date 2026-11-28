// =============================================================
//  Kunden-Konfiguration – NUR DIESE DATEI pro Kunde anpassen
// =============================================================
// Für einen neuen Kunden: Ordner unter /kunden kopieren, Werte
// ändern und die Datei hierher kopieren (siehe README.md).

window.APP_CONFIG = {
  // Branding
  appName: "Krohns Buchhaltung",
  firmenname: "Muster GmbH",
  logoText: "KB",            // Kürzel im Logo-Kreis
  farbePrimaer: "#1f6feb",   // Hauptfarbe (Buttons, Kopfzeile)
  farbeAkzent: "#2da44e",    // Farbe für Einnahmen / Gewinn

  // Steuer
  kleinunternehmer: false,   // true = keine Umsatzsteuer (§19 UStG)
  steuersaetze: [19, 7, 0],  // Auswahl im Formular
  standardSteuersatz: 19,

  // Kategorien
  kategorienEinnahmen: ["Umsatz", "Dienstleistung", "Sonstige Einnahme"],
  kategorienAusgaben: [
    "Wareneinkauf",
    "Miete",
    "Büromaterial",
    "Software & Abos",
    "Fahrtkosten",
    "Telefon & Internet",
    "Versicherung",
    "Werbung",
    "Sonstige Ausgabe",
  ],

  // Sonstiges
  waehrung: "EUR",
  sprache: "de-DE",
};
