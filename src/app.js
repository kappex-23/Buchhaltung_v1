// Krohns Buchhaltung – Grundprodukt
// Die App liest alles Kundenspezifische aus window.APP_CONFIG (config/config.js).

(function () {
  "use strict";

  const STANDARD = {
    appName: "Krohns Buchhaltung",
    firmenname: "",
    logoText: "KB",
    farbePrimaer: "#1f6feb",
    farbeAkzent: "#2da44e",
    kleinunternehmer: false,
    steuersaetze: [19, 7, 0],
    standardSteuersatz: 19,
    kategorienEinnahmen: ["Umsatz"],
    kategorienAusgaben: ["Sonstige Ausgabe"],
    waehrung: "EUR",
    sprache: "de-DE",
  };
  const cfg = Object.assign({}, STANDARD, window.APP_CONFIG || {});

  // Speicher-Schlüssel pro Firma, damit mehrere Kunden-Versionen im selben Browser getrennt bleiben
  const SPEICHER = "kb-buchungen-" + (cfg.firmenname || cfg.appName).toLowerCase().replace(/[^a-z0-9]+/g, "-");

  const geld = new Intl.NumberFormat(cfg.sprache, { style: "currency", currency: cfg.waehrung });
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Daten ----------
  function laden() {
    try { return JSON.parse(localStorage.getItem(SPEICHER)) || []; } catch (e) { return []; }
  }
  function speichern() {
    try { localStorage.setItem(SPEICHER, JSON.stringify(buchungen)); }
    catch (e) { alert("Speichern im Browser nicht möglich. Bitte Sicherung herunterladen."); }
  }
  let buchungen = laden();

  // Netto/Steuer aus Brutto berechnen (auf Cent gerundet)
  function aufteilen(b) {
    const satz = cfg.kleinunternehmer ? 0 : Number(b.steuer) || 0;
    const netto = Math.round((b.betrag / (1 + satz / 100)) * 100) / 100;
    return { netto, ust: Math.round((b.betrag - netto) * 100) / 100 };
  }

  // ---------- Branding ----------
  function brandingAnwenden() {
    document.title = cfg.appName;
    $("#appName").textContent = cfg.appName;
    $("#firmenname").textContent = cfg.firmenname;
    $("#logo").textContent = cfg.logoText;
    document.documentElement.style.setProperty("--primaer", cfg.farbePrimaer);
    document.documentElement.style.setProperty("--akzent", cfg.farbeAkzent);
    if (cfg.kleinunternehmer) {
      $("#kachelUst").hidden = true;
      $("#feldSteuer").hidden = true;
    }
  }

  // ---------- Formular ----------
  const form = $("#formular");
  function optionen(sel, werte, gewaehlt, suffix) {
    sel.innerHTML = werte.map((w) => `<option value="${esc(w)}"${w == gewaehlt ? " selected" : ""}>${esc(w)}${suffix || ""}</option>`).join("");
  }
  function kategorienFuellen() {
    const typ = form.typ.value;
    optionen(form.kategorie, typ === "einnahme" ? cfg.kategorienEinnahmen : cfg.kategorienAusgaben);
  }
  function formularVorbereiten() {
    optionen(form.steuer, cfg.steuersaetze, cfg.standardSteuersatz, " %");
    kategorienFuellen();
    form.datum.value = new Date().toISOString().slice(0, 10);
    form.querySelectorAll('input[name="typ"]').forEach((r) => r.addEventListener("change", kategorienFuellen));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const betrag = Math.round(parseFloat(String(form.betrag.value).replace(",", ".")) * 100) / 100;
      if (!(betrag > 0)) return;
      buchungen.push({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        typ: form.typ.value,
        datum: form.datum.value,
        betrag,
        steuer: cfg.kleinunternehmer ? 0 : Number(form.steuer.value),
        kategorie: form.kategorie.value,
        text: form.text.value.trim(),
      });
      speichern();
      jahrAuswahl(form.datum.value.slice(0, 4));
      form.betrag.value = "";
      form.text.value = "";
      form.betrag.focus();
      anzeigen();
    });
  }

  // ---------- Jahr ----------
  const jahrSel = $("#jahrFilter");
  function jahrAuswahl(gewuenscht) {
    const jahre = new Set(buchungen.map((b) => b.datum.slice(0, 4)));
    jahre.add(String(new Date().getFullYear()));
    const liste = [...jahre].sort().reverse();
    const aktuell = gewuenscht || jahrSel.value || String(new Date().getFullYear());
    optionen(jahrSel, liste, aktuell);
  }
  jahrSel.addEventListener("change", anzeigen);
  $("#suche").addEventListener("input", anzeigen);

  // ---------- Anzeige ----------
  function anzeigen() {
    const jahr = jahrSel.value;
    const imJahr = buchungen.filter((b) => b.datum.startsWith(jahr));

    let ein = 0, aus = 0, ustEin = 0, ustAus = 0;
    const monate = Array.from({ length: 12 }, () => ({ ein: 0, aus: 0 }));
    imJahr.forEach((b) => {
      const { netto, ust } = aufteilen(b);
      const m = Number(b.datum.slice(5, 7)) - 1;
      if (b.typ === "einnahme") { ein += netto; ustEin += ust; monate[m].ein += netto; }
      else { aus += netto; ustAus += ust; monate[m].aus += netto; }
    });

    $("#sumEin").textContent = geld.format(ein);
    $("#sumAus").textContent = geld.format(aus);
    const gewinn = ein - aus;
    $("#sumGewinn").textContent = geld.format(gewinn);
    $("#sumGewinn").className = gewinn >= 0 ? "plus" : "minus";
    $("#sumUst").textContent = geld.format(ustEin - ustAus);

    const monatsNamen = Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleString(cfg.sprache, { month: "short" }));
    $("#monate").innerHTML =
      `<tr><th>Monat</th><th class="zahl">Einnahmen (netto)</th><th class="zahl">Ausgaben (netto)</th><th class="zahl">Ergebnis</th></tr>` +
      monate.map((m, i) => `<tr><td>${monatsNamen[i]}</td><td class="zahl">${geld.format(m.ein)}</td><td class="zahl">${geld.format(m.aus)}</td><td class="zahl ${m.ein - m.aus >= 0 ? "plus" : "minus"}">${geld.format(m.ein - m.aus)}</td></tr>`).join("");

    const q = $("#suche").value.trim().toLowerCase();
    const sichtbar = imJahr
      .filter((b) => !q || (b.text + " " + b.kategorie).toLowerCase().includes(q))
      .sort((a, b) => b.datum.localeCompare(a.datum));
    $("#leer").hidden = sichtbar.length > 0;
    $("#buchungen").innerHTML = sichtbar.length === 0 ? "" :
      `<tr><th>Datum</th><th>Kategorie</th><th>Beschreibung</th>${cfg.kleinunternehmer ? "" : '<th class="zahl">USt</th>'}<th class="zahl">Brutto</th><th></th></tr>` +
      sichtbar.map((b) => {
        const vz = b.typ === "einnahme" ? "" : "−";
        return `<tr>
          <td>${new Date(b.datum).toLocaleDateString(cfg.sprache)}</td>
          <td>${esc(b.kategorie)}</td>
          <td>${esc(b.text)}</td>
          ${cfg.kleinunternehmer ? "" : `<td class="zahl">${b.steuer} %</td>`}
          <td class="zahl ${b.typ === "einnahme" ? "plus" : "minus"}">${vz}${geld.format(b.betrag)}</td>
          <td><button class="loeschen" data-id="${b.id}" title="Löschen">✕</button></td>
        </tr>`;
      }).join("");
  }

  $("#buchungen").addEventListener("click", (e) => {
    const id = e.target.dataset && e.target.dataset.id;
    if (!id || !confirm("Buchung wirklich löschen?")) return;
    buchungen = buchungen.filter((b) => b.id !== id);
    speichern();
    anzeigen();
  });

  // ---------- Export / Sicherung ----------
  function herunterladen(name, inhalt, typ) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([inhalt], { type: typ }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $("#csvExport").addEventListener("click", () => {
    const jahr = jahrSel.value;
    const zahl = (n) => n.toFixed(2).replace(".", ",");
    const zeilen = [["Datum", "Typ", "Kategorie", "Beschreibung", "Netto", "USt-Satz", "USt", "Brutto"]];
    buchungen.filter((b) => b.datum.startsWith(jahr)).sort((a, b) => a.datum.localeCompare(b.datum)).forEach((b) => {
      const { netto, ust } = aufteilen(b);
      zeilen.push([b.datum, b.typ === "einnahme" ? "Einnahme" : "Ausgabe", b.kategorie, b.text, zahl(netto), b.steuer + " %", zahl(ust), zahl(b.betrag)]);
    });
    const csv = zeilen.map((z) => z.map((f) => `"${String(f).replace(/"/g, '""')}"`).join(";")).join("\r\n");
    herunterladen(`buchungen-${jahr}.csv`, "﻿" + csv, "text/csv;charset=utf-8");
  });
  $("#backupExport").addEventListener("click", () => {
    herunterladen(`sicherung-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ version: 1, buchungen }, null, 2), "application/json");
  });
  $("#backupImport").addEventListener("change", (e) => {
    const datei = e.target.files[0];
    if (!datei) return;
    datei.text().then((t) => {
      const daten = JSON.parse(t);
      if (!Array.isArray(daten.buchungen)) throw new Error();
      if (!confirm(`${daten.buchungen.length} Buchungen laden? Die aktuellen Daten werden ersetzt.`)) return;
      buchungen = daten.buchungen;
      speichern();
      jahrAuswahl();
      anzeigen();
    }).catch(() => alert("Die Datei ist keine gültige Sicherung."));
    e.target.value = "";
  });

  // ---------- Start ----------
  brandingAnwenden();
  formularVorbereiten();
  jahrAuswahl();
  anzeigen();
})();
