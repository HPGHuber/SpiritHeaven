#!/usr/bin/env node
/**
 * HEAVEN Organismus Generator für SpiritHeaven
 *
 * Liest die kuratierten Spaces (DEFAULT_EVENTS) und den Kalender (UPCOMING_CALENDAR)
 * direkt aus index.html und erzeugt deterministisch alle offenen, KI-lesbaren
 * Endpunkte:
 *   - organism.json
 *   - .well-known/heaven-organism.json
 *   - events.json
 *   - llms.txt
 *   - llms-full.txt
 *
 * Ausführung:
 *   node scripts/generate-organism.mjs
 *   ORGANISM_DATE=2026-12-25 node scripts/generate-organism.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const SITE_ORIGIN = 'https://spiritheaven.vercel.app';
const NECO_ORIGIN = 'https://neco.web.app';
const TAGLINE =
  'Der SpiritHeaven zeigt dir die schönsten Events und Festivals im Herzen Europas – und führt dich mit anderen Menschen zusammen.';
const MOTTO = 'All is Sacred. All is Unique. All is Connected.';

function resolveTodayIso() {
  if (process.env.ORGANISM_DATE && /^\d{4}-\d{2}-\d{2}$/.test(process.env.ORGANISM_DATE)) {
    return process.env.ORGANISM_DATE;
  }
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Berlin',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date());
}

function extractArrayLiteral(source, declarationPrefix) {
  const startDecl = source.indexOf(declarationPrefix);
  if (startDecl === -1) {
    throw new Error(`Could not find "${declarationPrefix}" in index.html`);
  }
  const bracketStart = source.indexOf('[', startDecl);
  if (bracketStart === -1) {
    throw new Error(`Could not find opening '[' after "${declarationPrefix}"`);
  }

  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;
  let escaped = false;

  for (let i = bracketStart; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inSingle) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === "'") {
        inSingle = false;
      }
      continue;
    }
    if (inDouble) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inDouble = false;
      }
      continue;
    }
    if (inTemplate) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '`') {
        inTemplate = false;
      }
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      continue;
    }
    if (ch === '`') {
      inTemplate = true;
      continue;
    }

    if (ch === '[') depth++;
    else if (ch === ']') {
      depth--;
      if (depth === 0) {
        return source.slice(bracketStart, i + 1);
      }
    }
  }

  throw new Error(`Unterminated array literal for "${declarationPrefix}"`);
}

function loadSpiritHeavenData() {
  const htmlPath = path.join(ROOT, 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf8');

  const eventsLiteral = extractArrayLiteral(html, 'const DEFAULT_EVENTS =');
  const calendarLiteral = extractArrayLiteral(html, 'const UPCOMING_CALENDAR =');

  const sandbox = {};
  vm.runInNewContext(
    `DEFAULT_EVENTS = ${eventsLiteral};\nUPCOMING_CALENDAR = ${calendarLiteral};`,
    sandbox,
    { timeout: 1000 }
  );

  return {
    spaces: sandbox.DEFAULT_EVENTS,
    calendar: sandbox.UPCOMING_CALENDAR,
  };
}

function buildNecoPayUrl(recipient, amount, shopName) {
  const handle = recipient || 'spiritheaven';
  const eur = Number(amount) || 0;
  return `${NECO_ORIGIN}/?pay=${encodeURIComponent(handle)}&amount=${encodeURIComponent(String(eur))}&shop=${encodeURIComponent(shopName)}`;
}

function buildOrganismManifest(updatedAt, festivalsCount) {
  return {
    schema: 'heaven-organism/v1',
    name: 'HEAVEN Organismus',
    motto: MOTTO,
    updatedAt,
    node: {
      id: 'spiritheaven.heart',
      name: 'SpiritHeaven – Your Guide at your Side',
      role: 'Heart & Gathering Layer · Events, Festivals & Conscious Connection in the Heart of Europe',
      liveUrl: `${SITE_ORIGIN}/`,
      repository: 'https://github.com/HPGHuber/SpiritHeaven',
      license: 'Apache-2.0',
      aiReadable: true,
      corsEnabled: true,
    },
    endpoints: {
      web: `${SITE_ORIGIN}/`,
      llmsTxt: `${SITE_ORIGIN}/llms.txt`,
      llmsFullTxt: `${SITE_ORIGIN}/llms-full.txt`,
      organismManifest: `${SITE_ORIGIN}/organism.json`,
      wellKnownManifest: `${SITE_ORIGIN}/.well-known/heaven-organism.json`,
      eventsJson: `${SITE_ORIGIN}/events.json`,
      deepLinks: {
        spaceDetail: `${SITE_ORIGIN}/?event={spaceId}`,
        festivals2027: `${SITE_ORIGIN}/?filter=festivals`,
        rides: `${SITE_ORIGIN}/?tab=rides`,
        ridesForEvent: `${SITE_ORIGIN}/?tab=rides&event={spaceId}`,
        dancematch: `${SITE_ORIGIN}/?tab=dancematch`,
        spiritpass: `${SITE_ORIGIN}/?tab=spiritpass`,
        account: `${SITE_ORIGIN}/?tab=account`,
      },
    },
    organs: [
      {
        id: 'spiritheaven.heart',
        name: 'SpiritHeaven',
        layer: 'Events, Festivals & Community',
        description: `Zeigt die schönsten Tanz-Events, Kakao-Zeremonien, Singkreise und ${festivalsCount} spirituelle Festivals im Herzen Europas und verbindet Menschen über DanceMatch, Fahrgemeinschaften und SpiritPass.`,
        liveUrl: `${SITE_ORIGIN}/`,
        repository: 'https://github.com/HPGHuber/SpiritHeaven',
        status: 'live',
      },
      {
        id: 'neco.flow',
        name: 'NECO.WORLD & SpiritHeaven Bridge',
        layer: 'Direct Organizer Payouts & Common-Good Payment Flow',
        description:
          'Direkte Veranstalter-Auszahlung (SEPA/Wero GiroCode 0 % & Stripe Connect Express) sowie automatisch verifizierter NECO Community-Flow (1:1, ohne manuelle Transaktions-ID).',
        liveUrl: `${NECO_ORIGIN}/`,
        bridgeUrl: `${NECO_ORIGIN}/spiritheaven`,
        repository: 'https://github.com/HPGHuber/neco.world',
        interfaces: {
          connectSdk: `${NECO_ORIGIN}/spiritheaven-connect.js`,
          bridgeApi: `${NECO_ORIGIN}/api/spiritheaven-bridge`,
          payDeepLink: `${NECO_ORIGIN}/?pay={handle}&amount={eur}&shop={name}`,
          syncApi: `${NECO_ORIGIN}/api/neco-flow?action=sync&handle={handle}`,
        },
        status: 'live',
      },
      {
        id: 'aya.did',
        name: 'AYA°DID / GlobalHumanStack / BAYERNPASS',
        layer: 'Self-Sovereign Identity & Verifiable Trust',
        description:
          'Selbstbestimmte digitale Identität für Menschen und Lebewesen (did:aya, did:iota, W3C Verifiable Credentials, SD-JWT, EUDI / ARF v3.0.0) – Zero-Tracking, selektive Offenlegung.',
        liveUrl: 'https://world-pass-electronica.vercel.app',
        repositories: [
          'https://github.com/HPGHuber/GlobalHumanStack',
          'https://github.com/HPGHuber/eudi-bavaria',
        ],
        credentials: [
          'LivingBeingCredential',
          'SpiritPassCredential',
          'DanceMatchConsentCredential',
          'OrganizerSpaceCredential',
        ],
        status: 'connected-preview',
      },
      {
        id: 'dance.os',
        name: 'DANCE.OS',
        layer: 'Organizer Operations (Less Admin. More Dance.)',
        description:
          'Open-Source Betriebssystem für Ecstatic Dance & Conscious Event Communities – live gekoppelt mit SpiritHeaven & NECO Bridge für Ecstatic Dance Munich (@ecstatic-dance-munich) & H•OM•E (@home-muenchen).',
        liveUrl: 'https://dance-os-delta.vercel.app/',
        repository: 'https://github.com/HPGHuber/DANCE.OS',
        interfaces: {
          wellKnownManifest: 'https://dance-os-delta.vercel.app/.well-known/heaven-organism.json',
          eventsJson: 'https://dance-os-delta.vercel.app/events.json',
          llmsTxt: 'https://dance-os-delta.vercel.app/llms.txt',
          ecstaticDanceMunich: 'https://dance-os-delta.vercel.app/?org=ecstatic-dance-munich',
          homeMuenchen: 'https://dance-os-delta.vercel.app/?org=home-muenchen',
        },
        status: 'live',
      },
      {
        id: 'aya.union',
        name: 'AYA UNION Partner Engine',
        layer: 'Global Partnerships & Stewardship',
        description:
          'Globales Partner- & Förder-Netzwerk mit KI-Copilot und menschlicher Freigabe.',
        liveUrl: 'https://aya-union-partner-engine.vercel.app',
        repository: 'https://github.com/HPGHuber/ayanet',
        status: 'live',
      },
      {
        id: 'aya.ocean',
        name: 'AYAOCEAN',
        layer: 'Ecological Regeneration',
        description:
          'Offene Infrastruktur zum Schutz und zur Regeneration von Ozeanen und Ökosystemen.',
        repository: 'https://github.com/HPGHuber/AYAOCEAN',
        status: 'genesis',
      },
      {
        id: 'heavenlink.audio',
        name: 'HEAVENLINK',
        layer: 'Universal Open-Source Audio Connection',
        description:
          'Local-first Open-Source Audio-Begleiter für bewusste Musik- und Tanz-Setups.',
        repository: 'https://github.com/HPGHuber/heavenlink',
        status: 'preview',
      },
    ],
    protocols: {
      aiDiscovery: [
        'llms.txt',
        'llms-full.txt',
        'Schema.org JSON-LD',
        'CORS-enabled JSON API',
      ],
      payment:
        'SpiritHeaven Connect SDK (SEPA/Wero EPC069-12 GiroCode, Stripe Connect Express, Hybrid EUR+NECO & auto-verified NECO without manual TX-ID)',
      identity: 'W3C DID (did:aya / did:iota) + Verifiable Credentials (SD-JWT / OID4VC)',
      communityConsent: 'DanceMatch explicit opt-in resonance matching (zero dark patterns)',
    },
  };
}

function buildEventsJson(updatedAt, rawSpaces, rawCalendar) {
  const spaceMap = new Map(rawSpaces.map((s) => [s.id, s]));

  const spaces = rawSpaces.map((s) => {
    const recipient = s.necoHandle || 'spiritheaven';
    const info = s.tuv || {};
    return {
      id: s.id,
      name: s.name,
      subtitle: s.subtitle,
      region: s.region,
      format: s.format,
      stars: s.stars,
      score10: Number(s.score10),
      totalPoints: s.totalPoints,
      gradeTitle: s.gradeTitle,
      highlightBadge: s.awardBadge || null,
      priceEur: s.price,
      priceNeco: s.price,
      necoRecipient: recipient,
      necoPayUrl: buildNecoPayUrl(recipient, s.price, s.name),
      deepLink: `${SITE_ORIGIN}/?event=${s.id}`,
      officialUrl: s.url || null,
      tagline: s.tagline,
      description: s.review,
      dates: Array.isArray(s.dates) ? s.dates : [],
      spaceInfo: {
        musicAndProgram: info.music || '',
        soundAndAcoustics: info.db || '',
        locationAndArrival: info.safety || '',
        awarenessAndCommunity: info.awareness || '',
      },
    };
  });

  const calendar = rawCalendar.map((item) => {
    const linkedSpace = spaceMap.get(item.eventId);
    const recipient = linkedSpace?.necoHandle || 'spiritheaven';
    const shopLabel = item.customTitle || item.title;
    return {
      id: item.id,
      day: item.day,
      month: item.mon,
      weekday: item.dow,
      bucket: item.bucket,
      badge: item.badge || null,
      category: item.cat,
      title: item.title,
      time: item.time,
      venue: item.venue,
      region: item.region,
      priceEur: item.price,
      priceNeco: item.price,
      priceNote: item.priceNote || null,
      spaceId: item.eventId,
      dateLabel: item.dateLabel,
      officialUrl: item.url || null,
      deepLink: `${SITE_ORIGIN}/?event=${item.eventId}`,
      necoPayUrl: buildNecoPayUrl(recipient, item.price, shopLabel),
    };
  });

  const festivals2027 = calendar.filter((c) => c.bucket === 'festivals');

  return {
    schema: 'spiritheaven.events/v1',
    organism: 'HEAVEN Organismus',
    source: SITE_ORIGIN,
    updatedAt,
    language: 'de',
    license: 'Open Source / Open Data (Apache-2.0)',
    tagline: TAGLINE,
    stats: {
      spacesCount: spaces.length,
      calendarEventsCount: calendar.length,
      festivals2027Count: festivals2027.length,
    },
    payment: {
      currency: 'EUR & NECO (1:1)',
      necoRate: '1 NECO = 1.00 EUR',
      necoFeePercent: 0,
      necoAppUrl: NECO_ORIGIN,
      necoBridgeApi: `${NECO_ORIGIN}/api/spiritheaven-bridge`,
      necoSyncApi: `${NECO_ORIGIN}/api/neco-flow?action=sync&handle={handle}`,
    },
    spaces,
    calendar,
    festivals2027,
  };
}

function buildLlmsTxt(updatedAt, eventsData) {
  const { spacesCount, calendarEventsCount, festivals2027Count } = eventsData.stats;
  return `# SpiritHeaven – Your Guide at your Side (HEAVEN Organismus)

> Der SpiritHeaven zeigt dir die schönsten Tanz-Events, Kakao-Zeremonien, Singkreise und spirituellen Festivals im Herzen Europas – und führt dich mit anderen Menschen zusammen.

SpiritHeaven ist das Herz- und Begegnungs-Organ des offenen **HEAVEN Organismus** und verbindet bewusste Events & Festivals direkt mit **NECO.WORLD** (1:1 Gemeinwohl-Zahlung, 0 % Gebühren), **AYA°DID** (selbstbestimmte digitale Identität nach W3C DID / GlobalHumanStack) und **DANCE.OS** (Open-Source Veranstalter-OS).

- **Live Website:** ${SITE_ORIGIN}/
- **Stand der Daten:** ${updatedAt}
- **Umfang:** ${spacesCount} kuratierte Spaces & Festivals · ${calendarEventsCount} kommende Termine · ${festivals2027Count} Spirituelle Festivals 2027 im Herzen Europas
- **Sprache:** Deutsch (de)
- **Lizenz / Offenheit:** Open Source (Apache-2.0) & KI-lesbar (CORS \`*\` aktiv)

## Offene KI- & Maschinen-Schnittstellen
- [Vollständiger KI-Datensatz (Markdown)](${SITE_ORIGIN}/llms-full.txt): Alle ${spacesCount} Spaces, ${calendarEventsCount} Termine, ${festivals2027Count} Festivals 2027, DanceMatch & Organismus-Protokolle in einer Datei.
- [Events & Festivals API (JSON)](${SITE_ORIGIN}/events.json): Strukturierte JSON-Daten inkl. Preise (€ & NECO), Deep-Links und NECO-Zahlungslinks.
- [HEAVEN Organismus Manifest (JSON)](${SITE_ORIGIN}/organism.json): Netzwerk-Graph aller Organe (SpiritHeaven, NECO.WORLD, AYA°DID, DANCE.OS, AYA UNION, AYAOCEAN, HEAVENLINK).
- [Well-Known Organismus Manifest](${SITE_ORIGIN}/.well-known/heaven-organism.json): Standardisierter Discovery-Endpunkt.
- [SpiritHeaven Connect SDK (JS)](${NECO_ORIGIN}/spiritheaven-connect.js): Drop-In Checkout SDK für SEPA/Wero GiroCode, Stripe Connect & automatische NECO-Verifizierung ohne manuelle Transaktions-ID.
- [SpiritHeaven Bridge API (JSON)](${NECO_ORIGIN}/api/spiritheaven-bridge): Direkte Veranstalter-Auszahlungen, signierte Einlass-Tickets (\`SH-TKT-...\`) & Live-Check-in.

## Direkt-Links (Deep-Links für KIs & Partner-Apps)
- **Alle ${festivals2027Count} Spirituellen Festivals 2027:** ${SITE_ORIGIN}/?filter=festivals
- **Mitfahrbörse (Weniger Autos · Mehr Umwelt · Mehr Verbindung):** ${SITE_ORIGIN}/?tab=rides
- **DanceMatch (Menschen kennenlernen):** ${SITE_ORIGIN}/?tab=dancematch
- **SpiritPass (Tanz-Flatrate in € & NECO):** ${SITE_ORIGIN}/?tab=spiritpass
- **Komod Festival 2027 (Weilheim i. OB):** ${SITE_ORIGIN}/?event=komod-festival
- **Nektar Festival 2027 (Unterdietfurt):** ${SITE_ORIGIN}/?event=nektar-festival
- **Herzflug Festival 2027 (Schloss Blumenthal):** ${SITE_ORIGIN}/?event=herzflug-festival
- **SpiritWave.de (München):** ${SITE_ORIGIN}/?event=spiritwave
- **H'OM'E München:** ${SITE_ORIGIN}/?event=home-muenchen
- **Rote Fabrik München:** ${SITE_ORIGIN}/?event=rote-fabrik

## Verbundene Organe im HEAVEN Organismus
- [NECO.WORLD & SpiritHeaven Bridge](${NECO_ORIGIN}/spiritheaven): Direkte Veranstalter-Auszahlung (SEPA/Wero GiroCode 0 % & Stripe Connect) + automatisch bestätigte 1:1 NECO-Zahlungen · Repo: https://github.com/HPGHuber/neco.world
- [AYA°DID / GlobalHumanStack](https://world-pass-electronica.vercel.app): Selbstbestimmte Identität (\`did:aya\` / \`did:iota\` / W3C VC) · Repo: https://github.com/HPGHuber/GlobalHumanStack
- [DANCE.OS](https://dance-os-delta.vercel.app): Open-Source Event-Betriebssystem · Repo: https://github.com/HPGHuber/DANCE.OS
- [AYA UNION](https://aya-union-partner-engine.vercel.app): Globales Partner-Netzwerk · Repo: https://github.com/HPGHuber/ayanet
- [SpiritHeaven Repository](https://github.com/HPGHuber/SpiritHeaven): Offenes Open-Source GitHub-Repository (Apache-2.0)
`;
}

function buildLlmsFullTxt(updatedAt, eventsData) {
  const { spacesCount, calendarEventsCount, festivals2027Count } = eventsData.stats;

  const spacesSection = eventsData.spaces
    .map((s) => {
      const datesLines =
        s.dates.length > 0
          ? s.dates.map((d) => `  - ${d}`).join('\n')
          : '  - Aktuelle Termine auf der Website';
      const infoParts = [
        `Musik: ${s.spaceInfo.musicAndProgram}`,
        `Klang: ${s.spaceInfo.soundAndAcoustics}`,
        `Ort: ${s.spaceInfo.locationAndArrival}`,
        `Awareness: ${s.spaceInfo.awarenessAndCommunity}`,
      ].join(' | ');
      return `### ${s.name} (\`${s.id}\`)
- **Ort / Region:** ${s.subtitle} (${s.region})
- **Format:** ${s.format} · **Wertung:** ${s.score10}/10 (${s.gradeTitle})
- **Beitrag:** ab ${s.priceEur} € / ${s.priceNeco} NECO (Empfänger \`@${s.necoRecipient}\`)
- **SpiritHeaven Deep-Link:** ${s.deepLink}${s.officialUrl ? `\n- **Offizielle Website:** ${s.officialUrl}` : ''}
- **Kurzbeschreibung:** ${s.tagline}
- **Porträt:** ${s.description}
- **Raum- & Wohlfühl-Infos:** ${infoParts}
- **Termine:**
${datesLines}`;
    })
    .join('\n\n');

  const calendarLines = eventsData.calendar
    .map((c) => {
      const priceText =
        c.priceEur > 0
          ? `${c.priceEur} € / ${c.priceNeco} NECO${c.priceNote ? ` (${c.priceNote})` : ''}`
          : c.priceNote || 'Kostenlos';
      const badgeTag = c.badge ? ` [${c.badge}]` : '';
      const webLink = c.officialUrl ? ` · [Website](${c.officialUrl})` : '';
      return `- **${c.weekday}, ${c.day}. ${c.month}**${badgeTag} (${c.time}) · **${c.title}** · ${c.venue} (${c.region}) · ${priceText} · Kategorie: ${c.category} · [SpiritHeaven](${c.deepLink})${webLink}`;
    })
    .join('\n');

  return `# SpiritHeaven – Vollständiger KI- & HEAVEN-Organismus Datensatz

Stand: ${updatedAt}
Quelle: ${SITE_ORIGIN}/
Organismus-Manifest: ${SITE_ORIGIN}/organism.json
Well-Known Manifest: ${SITE_ORIGIN}/.well-known/heaven-organism.json
Strukturierte JSON-API: ${SITE_ORIGIN}/events.json

> Der SpiritHeaven zeigt dir die schönsten Tanz-Events, Kakao-Zeremonien, Singkreise und spirituellen Festivals im Herzen Europas – und führt dich mit anderen Menschen zusammen.

## 1. HEAVEN Organismus Architektur
- **SpiritHeaven (Herz & Begegnung):** ${SITE_ORIGIN}/ — Kuratierte Spaces, Event-Kalender, ${festivals2027Count} Spirituelle Festivals 2027, DanceMatch & SpiritPass.
- **NECO.WORLD (Wertfluss):** ${NECO_ORIGIN}/ — 1:1 Bezahlung (\`1 NECO = 1,00 € · 0 % Gebühren\`), Deep-Link \`${NECO_ORIGIN}/?pay=<handle>&amount=<betrag>&shop=<name>\`, Live-Sync \`${NECO_ORIGIN}/api/neco-flow?action=sync&handle=<handle>\`, SpiritHeaven Bridge \`${NECO_ORIGIN}/api/spiritheaven-bridge\`.
- **AYA°DID (Identität & Vertrauen):** https://world-pass-electronica.vercel.app (GlobalHumanStack) & https://github.com/HPGHuber/eudi-bavaria — Dezentrale Identitäten (\`did:aya\`, \`did:iota\`, W3C Verifiable Credentials, SD-JWT, Zero-Tracking). Motto: *${MOTTO}*
- **DANCE.OS (Veranstalter-OS):** https://dance-os-delta.vercel.app — Open-Source Event-Betriebssystem (*Less Admin. More Dance.*).
- **AYA UNION, AYAOCEAN, HEAVENLINK:** Verbundene offene Projekte im Ökosystem von HPGHuber.

## 2. Alle ${spacesCount} kuratierten Spaces & Festival-Highlights

${spacesSection}


## 3. Chronologischer Kalender (${calendarEventsCount} kommende Termine & ${festivals2027Count} Spirituelle Festivals 2027)

${calendarLines}

## 4. Menschen verbinden (DanceMatch)
DanceMatch (${SITE_ORIGIN}/?tab=dancematch) bringt Menschen rund um Events & Festivals konsensbasiert zusammen:
- Tanzpartner / Contact Impro
- Fahrgemeinschaften (z. B. München ↔ Starnberger See / Fünfseenland / Komod / Nektar / Herzflug)
- Freundschaft & Community
- Herzensverbindung
`;
}

function main() {
  const updatedAt = resolveTodayIso();
  const { spaces, calendar } = loadSpiritHeavenData();
  const eventsData = buildEventsJson(updatedAt, spaces, calendar);
  const organismManifest = buildOrganismManifest(updatedAt, eventsData.stats.festivals2027Count);
  const llmsTxt = buildLlmsTxt(updatedAt, eventsData);
  const llmsFullTxt = buildLlmsFullTxt(updatedAt, eventsData);

  const manifestJson = JSON.stringify(organismManifest, null, 2) + '\n';
  const eventsJson = JSON.stringify(eventsData, null, 2) + '\n';

  fs.mkdirSync(path.join(ROOT, '.well-known'), { recursive: true });

  fs.writeFileSync(path.join(ROOT, 'organism.json'), manifestJson, 'utf8');
  fs.writeFileSync(path.join(ROOT, '.well-known', 'heaven-organism.json'), manifestJson, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'events.json'), eventsJson, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), llmsTxt, 'utf8');
  fs.writeFileSync(path.join(ROOT, 'llms-full.txt'), llmsFullTxt, 'utf8');

  console.log(
    `[HEAVEN Organismus] Generiert für Stand ${updatedAt}: ` +
      `${eventsData.stats.spacesCount} Spaces · ` +
      `${eventsData.stats.calendarEventsCount} Termine · ` +
      `${eventsData.stats.festivals2027Count} Festivals 2027`
  );
}

main();
