# Automatisierte Consent-Tests (inklusive expliziter Projekt-ID)

```
TAP version 13
# Subtest: Nur eine neue ausdrückliche Zustimmung wird als Consent-Analytics vorbereitet
ok 1 - Nur eine neue ausdrückliche Zustimmung wird als Consent-Analytics vorbereitet
  ---
  duration_ms: 1.712184
  type: 'test'
  ...
# Subtest: UI: kompaktes Dialogdesign, neue Bezeichnungen und rahmenloser Hover-Consent-Button
ok 2 - UI: kompaktes Dialogdesign, neue Bezeichnungen und rahmenloser Hover-Consent-Button
  ---
  duration_ms: 2.760389
  type: 'test'
  ...
# Subtest: Dialog erlaubt Schließen ohne Consent-Änderung nur bei früherer Entscheidung; Datenschutz-Vorlage entfernt
ok 3 - Dialog erlaubt Schließen ohne Consent-Änderung nur bei früherer Entscheidung; Datenschutz-Vorlage entfernt
  ---
  duration_ms: 1.401556
  type: 'test'
  ...
# Subtest: Diagnose-Ansicht ist nur per URL-Parameter aktiv und zeigt keinen Token
ok 4 - Diagnose-Ansicht ist nur per URL-Parameter aktiv und zeigt keinen Token
  ---
  duration_ms: 0.57239
  type: 'test'
  ...
# Subtest: Consent wird nicht implizit gewährt; erlaubt Ablehnung, spätere Zustimmung, Widerruf und Ablauf
ok 5 - Consent wird nicht implizit gewährt; erlaubt Ablehnung, spätere Zustimmung, Widerruf und Ablauf
  ---
  duration_ms: 4.896408
  type: 'test'
  ...
# Subtest: normaler Browser-Tab ist kein Standalone-Modus
ok 6 - normaler Browser-Tab ist kein Standalone-Modus
  ---
  duration_ms: 0.603146
  type: 'test'
  ...
# Subtest: iOS Home-Bildschirm Standalone
ok 7 - iOS Home-Bildschirm Standalone
  ---
  duration_ms: 0.120351
  type: 'test'
  ...
# Subtest: Display-Mode standalone über CSS Media Query
ok 8 - Display-Mode standalone über CSS Media Query
  ---
  duration_ms: 0.090916
  type: 'test'
  ...
# Subtest: fehlende APIs werden sicher behandelt
ok 9 - fehlende APIs werden sicher behandelt
  ---
  duration_ms: 0.810228
  type: 'test'
  ...
# Subtest: Piano SDK und Events warten auf Consent; Widerruf stoppt Übermittlung
ok 10 - Piano SDK und Events warten auf Consent; Widerruf stoppt Übermittlung
  ---
  duration_ms: 17.545849
  type: 'test'
  ...
# Subtest: Vercel same-origin PostHog proxy routes only capture to EU Cloud
ok 11 - Vercel same-origin PostHog proxy routes only capture to EU Cloud
  ---
  duration_ms: 2.249
  type: 'test'
  ...
# Subtest: PostHog adapter: Consent, events, sessions and revocation
ok 12 - PostHog adapter: Consent, events, sessions and revocation
  ---
  duration_ms: 15.229719
  type: 'test'
  ...
# Subtest: Editorial project source preserved byte-for-byte
ok 13 - Editorial project source preserved byte-for-byte
  ---
  duration_ms: 1.256588
  type: 'test'
  ...
# Subtest: Project identifier is stable and shared tracking modules are wired
ok 14 - Project identifier is stable and shared tracking modules are wired
  ---
  duration_ms: 0.276305
  type: 'test'
  ...
1..14
# tests 14
# suites 0
# pass 14
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 208.730473

```
