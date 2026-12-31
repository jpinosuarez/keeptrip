#!/usr/bin/env node
/**
 * Keeptrip `npm run verify` — pre-merge quality gate (Etapa A.4).
 *
 * Runs four fast, deterministic checks:
 *   1. ESLint (`npm run lint`) — must exit 0 (0 errors / 0 warnings).
 *   2. es/en i18n key parity — every namespace present in both locales, plus
 *      leaf-key parity (incl. i18next plural `_one` / `_other` pairs).
 *   3. Anti-copy — forbidden brand terms (`bitácora` / `pasaporte` / `sello`)
 *      in user-facing i18n VALUES and in `src` string literals, with a minimal
 *      documented allowlist (legacy `src/assets/sellos/` path and the dead-code
 *      `LevelUpModal.jsx`). Imports, comments and test files are not UI copy.
 *   4. Deep relative import scan — flags `>= 3` parent-hop specifiers
 *      (`from '...'` and `import('...')`) against a documented
 *      `file::specifier` allowlist, so a NEW deep import added inside an
 *      already-allowlisted file still fails the gate.
 *
 * `npm run build` and `npm run test:unit` stay SEPARATE gates so this stays fast.
 */
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(ROOT, 'src');
const LOCALES = resolve(SRC, 'i18n', 'locales');

const FORBIDDEN_COPY = /bit[áa]cora|pasaporte|sello/i;
const DEEP_IMPORT = /(?:\.\.\/){3,}/;
const STATIC_FROM = /from\s+['"]([^'"]+)['"]/g;
const DYNAMIC_IMPORT = /import\(\s*['"]([^'"]+)['"]\s*\)/g;

// Minimal, documented allowlist for the anti-copy scan (folders end with `/`).
const COPY_ALLOWLIST = [
  'src/assets/sellos/', // legacy internal asset path (.clinerules §6)
  'src/features/gamification/ui/components/LevelUpModal.jsx', // dead code, A.5c Ola 1
];

// Exact-line allowlist for verified INTERNAL identifiers (NOT user-facing copy).
// Each entry matches a specific `file` plus a distinctive substring of the code
// line, so any NEW user-facing forbidden string in the same file STILL fails.
const COPY_ALLOWLIST_ENTRIES = [
  {
    file: 'src/widgets/sidebar/ui/Sidebar.jsx',
    match: "id: 'bitacora', icon: BookOpen",
    reason: 'internal nav item id; rendered label is t(journal)',
  },
  {
    file: 'src/widgets/sidebar/ui/Sidebar.jsx',
    match: "['home', 'mapa', 'bitacora'].includes(item.id)",
    reason: 'internal primary-tabs id list for the mobile bottom bar',
  },
];

// Exact `file::specifier` allowlist for current deep relative imports.
const DEEP_IMPORT_ALLOWLIST = new Set([
  'src/features/gamification/model/achievementsEngine.js::../../../assets/sellos/index',
  'src/features/mapa/ui/components/TripRoster.jsx::../../../../assets/sellos',
  'src/features/viajes/editor/model/hooks/useEdicionCompanions.js::../../../../invitations/api/invitationsService',
  'src/pages/landing/ui/components/BentoFeatures/BentoFeatures.jsx::../../../../../widgets/tripGrid/ui/TripCard',
  'src/pages/landing/ui/components/Hero/InteractiveCardStack.jsx::../../../../../widgets/tripGrid/ui/TripCard',
  'src/pages/legal/ui/LegalPage.jsx::../../../i18n/locales/es/legal.json',
  'src/pages/trips/ui/components/WishlistCountryCard.jsx::../../../../assets/sellos',
  'src/shared/lib/utils/countryI18n.js::../../../i18n',
]);

let failures = 0;
const fail = (msg) => {
  console.error(`  \u2716 ${msg}`);
  failures += 1;
};
const ok = (msg) => console.log(`  \u2713 ${msg}`);
const relPath = (file) => relative(ROOT, file).split('\\').join('/');

const walk = (dir) =>
  readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

const isTestFile = (rel) => /\.(test|spec)\.(js|jsx)$/.test(rel) || rel.includes('/__tests__/');

const leafKeys = (obj, prefix = '', out = []) => {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) leafKeys(value, path, out);
    else out.push(path);
  }
  return out;
};

const flattenValues = (obj, prefix = '', out = {}) => {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) flattenValues(value, path, out);
    else out[path] = value;
  }
  return out;
};

const jsonNames = (dir) => {
  try {
    return readdirSync(dir)
      .filter((name) => name.endsWith('.json'))
      .map((name) => name.replace(/\.json$/, ''));
  } catch {
    return [];
  }
};

// ── [1/4] ESLint ───────────────────────────────────────────────────────────
console.log('\n[1/4] ESLint');
{
  const prevFailures = failures;
  try {
    execSync('npm run lint', { cwd: ROOT, stdio: 'inherit' });
  } catch {
    fail('eslint reported errors/warnings');
  }
  if (failures === prevFailures) ok('lint clean (0 errors / 0 warnings)');
}

// ── [2/4] i18n key parity ──────────────────────────────────────────────────
console.log('\n[2/4] es/en i18n key parity');
{
  const prevFailures = failures;
  const esNames = jsonNames(resolve(LOCALES, 'es'));
  const enNames = jsonNames(resolve(LOCALES, 'en'));
  const namespaces = [...new Set([...esNames, ...enNames])].sort();

  if (namespaces.length === 0) {
    fail('no i18n namespace JSON files found under src/i18n/locales/{es,en}');
  }

  for (const ns of namespaces) {
    const inEs = esNames.includes(ns);
    const inEn = enNames.includes(ns);
    if (!inEs) {
      fail(`namespace "${ns}" is missing in es`);
      continue;
    }
    if (!inEn) {
      fail(`namespace "${ns}" is missing in en`);
      continue;
    }

    const esKeys = leafKeys(JSON.parse(readFileSync(resolve(LOCALES, 'es', `${ns}.json`), 'utf8')));
    const enKeys = leafKeys(JSON.parse(readFileSync(resolve(LOCALES, 'en', `${ns}.json`), 'utf8')));
    const esSet = new Set(esKeys);
    const enSet = new Set(enKeys);
    // Present in en but absent in es → missing in es.
    const missingInEs = enKeys.filter((k) => !esSet.has(k));
    // Present in es but absent in en → missing in en.
    const missingInEn = esKeys.filter((k) => !enSet.has(k));

    if (missingInEs.length || missingInEn.length) {
      fail(`namespace "${ns}": ${missingInEs.length} missing in es, ${missingInEn.length} missing in en`);
      missingInEs.forEach((k) => fail(`  missing in es: ${k}`));
      missingInEn.forEach((k) => fail(`  missing in en: ${k}`));
    }
  }
  if (failures === prevFailures) ok(`${namespaces.length} namespaces: es/en key parity holds`);
}

// ── [3/4] Anti-copy ────────────────────────────────────────────────────────
console.log('\n[3/4] Anti-copy (forbidden brand terms in user-facing copy)');
{
  const prevFailures = failures;
  const esNames = jsonNames(resolve(LOCALES, 'es'));
  const enNames = jsonNames(resolve(LOCALES, 'en'));
  for (const ns of [...new Set([...esNames, ...enNames])].sort()) {
    for (const lang of ['es', 'en']) {
      const file = resolve(LOCALES, lang, `${ns}.json`);
      let data;
      try {
        data = JSON.parse(readFileSync(file, 'utf8'));
      } catch {
        continue;
      }
      for (const [path, value] of Object.entries(flattenValues(data))) {
        if (FORBIDDEN_COPY.test(String(value))) fail(`${lang}/${ns}.json \u2192 ${path} = "${value}"`);
      }
    }
  }

  const isAllowedCopyPath = (rel) =>
    COPY_ALLOWLIST.some((p) => (p.endsWith('/') ? rel.startsWith(p) : rel === p));

  for (const file of walk(SRC).filter((f) => /\.(js|jsx)$/.test(f))) {
    const rel = relPath(file);
    if (isTestFile(rel) || isAllowedCopyPath(rel)) continue;
    readFileSync(file, 'utf8')
      .split('\n')
      .forEach((line, idx) => {
        // Module specifiers (static import/export-from and dynamic import())
        // and comment lines are not user-facing copy.
        if (/^\s*(import|export)\b/.test(line) || /\bfrom\s+['"]/.test(line) || /\bimport\s*\(/.test(line)) return;
        if (/^\s*(\/\/|\/\*|\*)/.test(line)) return;
        const match = line.match(/['"`][^'"`]*(bit[áa]cora|pasaporte|sello)[^'"`]*['"`]/i);
        if (!match) return;
        const allowEntry = COPY_ALLOWLIST_ENTRIES.find((e) => e.file === rel && line.includes(e.match));
        if (allowEntry) return; // verified internal identifier, not user-facing copy
        fail(`${rel}:${idx + 1} forbidden term in string literal -> ${match[0].trim()}`);
      });
  }
  if (failures === prevFailures) ok('no forbidden brand terms in i18n values or src string literals');
}

// ── [4/4] Deep relative import scan ────────────────────────────────────────
console.log('\n[4/4] Deep relative import scan (FSD aliases, >= 3 parent hops)');
{
  const prevFailures = failures;
  for (const file of walk(SRC).filter((f) => /\.(js|jsx)$/.test(f))) {
    const rel = relPath(file);
    if (isTestFile(rel)) continue;
    const content = readFileSync(file, 'utf8');
    const specifiers = new Set();
    for (const m of content.matchAll(STATIC_FROM)) specifiers.add(m[1]);
    for (const m of content.matchAll(DYNAMIC_IMPORT)) specifiers.add(m[1]);
    for (const spec of specifiers) {
      if (!DEEP_IMPORT.test(spec)) continue;
      if (!DEEP_IMPORT_ALLOWLIST.has(`${rel}::${spec}`)) {
        fail(`${rel} deep relative import not allowlisted: ${spec}`);
      }
    }
  }
  if (failures === prevFailures) {
    ok(`deep imports within documented allowlist (${DEEP_IMPORT_ALLOWLIST.size} entries)`);
  }
}

// ── Result ─────────────────────────────────────────────────────────────────
console.log('');
if (failures > 0) {
  console.error(`\u2716 npm run verify FAILED with ${failures} issue(s).`);
  process.exit(1);
}
console.log('\u2714 npm run verify passed.');
process.exit(0);
