# SpiritHeaven – Your Guide at your Side

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-1E3A2F.svg)](./LICENSE)
[![Live](https://img.shields.io/badge/Live-spiritheaven.vercel.app-C89D54.svg)](https://spiritheaven.vercel.app/)
[![Bridge](https://img.shields.io/badge/Bridge-neco.web.app%2Fspiritheaven-0E6E73.svg)](https://neco.web.app/spiritheaven)

**SpiritHeaven** ist das offene Herz- und Begegnungs-Organ des **HEAVEN Organismus** – für bewusste Tanz-Events, Kakao-Zeremonien, Singkreise und 22 spirituelle Festivals im Herzen Europas.

> *All is Sacred. All is Unique. All is Connected.*

## ✨ SpiritHeaven × NECO.WORLD Bridge & Direkte Veranstalter-Auszahlung

Das Buchungsmodal (`index.html`) bindet direkt das offizielle Drop-In SDK [`https://neco.web.app/spiritheaven-connect.js`](https://neco.web.app/spiritheaven-connect.js) sowie die Live-Bridge [`https://neco.web.app/api/spiritheaven-bridge`](https://neco.web.app/api/spiritheaven-bridge) ein:

- **⚡ SEPA-Echtzeit / Wero GiroCode (0 % Gebühr, direkt aufs Veranstalter-Konto):** Standardkonformer `EPC069-12` (UTF-8) GiroCode-QR direkt im Buchungsmodal inkl. IBAN-, Verwendungszweck-Kopierfunktion und Wero-/Banking-App-Deep-Link. Kein Plattform-Zwischenkonto (BaFin/ZAG-konform).
- **💳 Stripe Connect Express:** Direkte Auszahlung auf das eigene verbundene Stripe-Konto (`acct_...`) des Veranstalters inkl. transparenter Netto-Auszahlungsanzeige.
- **🌿 Hybrid-Checkout (Echt-Euro + NECO Community):** Eintritt direkt in Echt-Euro an den Veranstalter + optionaler Zeremonie-Bio-Rohkakao (+5 NECO) als automatisch bestätigter Community-Anteil.
- **💧 Automatische NECO-Bestätigung (ohne manuelle Transaktions-ID!):**
  - 1-Klick-Zahlung über `SpiritHeavenConnect.openNecoCheckout(...)`
  - Automatische Rückmeldung über `window.postMessage` (`NECO_PAYMENT_CONFIRMED`), Live-Polling (`/api/spiritheaven-bridge?action=verify`) und automatische Return-Param-Verifizierung (`SpiritHeavenConnect.readAndVerifyReturnParams()`) beim Seitenaufruf
  - Sofortiges kryptografisch signiertes Einlass-QR-Ticket (`SH-TKT-...`)
- **🎛️ Veranstalter-Cockpit Self-Service:** Direkte Pflege von IBAN, BIC, Wero-Alias und Stripe Connect Account ID (`action: "register_organizer"`) sowie Live-Gästeliste, Zahlungsbestätigung (`confirm_payment`) und 1-Klick Tür-Check-in (`checkin_ticket`).

## 📂 Projektstruktur

| Datei | Beschreibung |
|---|---|
| [`index.html`](./index.html) | Vollständige Single-File Web-App (Entdecken, **🚗 Mitfahrbörse**, SpiritPass, DanceMatch, Veranstalter-Cockpit, Mein SpiritHeaven & integriertes SpiritHeaven-Connect-Buchungsmodal) |
| [`events.json`](./events.json) | Offene JSON-API aller kuratierten Spaces, Termine & 22 Festivals 2027 (CORS `*`) |
| [`organism.json`](./organism.json) | HEAVEN Organismus Manifest (JSON) |
| [`.well-known/heaven-organism.json`](./.well-known/heaven-organism.json) | Standardisierter Discovery-Endpunkt |
| [`llms.txt`](./llms.txt) & [`llms-full.txt`](./llms-full.txt) | KI-lesbare Schnittstellen für Agenten & Suchmaschinen |
| [`scripts/generate-organism.mjs`](./scripts/generate-organism.mjs) | Zero-Dependency Generator für `organism.json`, `.well-known/heaven-organism.json`, `events.json`, `llms.txt` & `llms-full.txt` aus `index.html` |
| [`vercel.json`](./vercel.json) | CORS- (`*`) & UTF-8-Header-Konfiguration für Vercel |
| [`LICENSE`](./LICENSE) | Apache-2.0 Open-Source-Lizenz |

## 🚀 Lokal starten & Organismus-Dateien generieren

Keine Build-Toolchain nötig – einfach über einen beliebigen statischen HTTP-Server ausliefern:

```bash
python3 -m http.server 8080
# oder
npx serve .
```

Danach `http://localhost:8080` im Browser öffnen.

Nach Event- oder Kalender-Updates in `index.html` alle KI-lesbaren Dateien automatisch neu erzeugen:

```bash
npm run generate
# bzw. direkt:
node scripts/generate-organism.mjs
```

## 🔗 Verbundene Open-Source-Organe

- **SpiritHeaven Live:** https://spiritheaven.vercel.app/
- **NECO.WORLD & SpiritHeaven Bridge:** https://neco.web.app/spiritheaven · [HPGHuber/neco.world](https://github.com/HPGHuber/neco.world)
- **DANCE.OS:** https://dance-os-delta.vercel.app · [HPGHuber/DANCE.OS](https://github.com/HPGHuber/DANCE.OS)
- **AYA°DID / GlobalHumanStack:** https://world-pass-electronica.vercel.app · [HPGHuber/GlobalHumanStack](https://github.com/HPGHuber/GlobalHumanStack)

## 🤝 Mitwirken (Open Source)

Beiträge sind herzlich willkommen! Siehe [CONTRIBUTING.md](./CONTRIBUTING.md) für Details zu Pull Requests, neuen Spaces/Festivals und Payment-Adaptern.

## 📄 Lizenz

Veröffentlicht unter der [Apache License 2.0](./LICENSE).
