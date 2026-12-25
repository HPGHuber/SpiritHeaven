# Contributing to SpiritHeaven

Vielen Dank, dass du **SpiritHeaven** mitgestaltest!

## So kannst du beitragen

1. **Fork & Branch erstellen**
   ```bash
   git checkout -b feat/mein-beitrag
   ```
2. **Änderungen lokal testen**
   ```bash
   python3 -m http.server 8080
   ```
   Prüfe die Buchungsflows (`sepa_wero_direct`, `stripe_connect`, `hybrid_eur_neco`, `neco_community`), das Veranstalter-Cockpit sowie `events.json` / `organism.json`.
3. **Pull Request öffnen**
   Beschreibe kurz, was verbessert oder ergänzt wurde (z. B. neuer Conscious-Dance-Space, Festival-Update 2027, Payment-Verbesserung oder Barrierefreiheit).

## Leitprinzipien

- **Direkte Veranstalter-Auszahlung:** Kein Einsammeln fremder Gelder auf Plattform-Konten – Zahlungen fließen direkt an Veranstalter (SEPA/Wero GiroCode, Stripe Connect) oder transparent als NECO Community-Guthaben.
- **Zero-Tracking & Open Data:** Keine Tracking-Pixel, offene CORS-fähige JSON-/Markdown-Endpunkte (`events.json`, `organism.json`, `llms.txt`).
- **Lizenz:** Alle Beiträge stehen unter der [Apache-2.0 Lizenz](./LICENSE).
