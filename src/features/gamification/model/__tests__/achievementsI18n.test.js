/** @vitest-environment node */
/**
 * [BUG-I18N-BADGES-01] regression — every one of the 53 gamification badges
 * must be fully localized in BOTH `es` and `en` (title + description), with no
 * raw snake_case fallbacks, no forbidden brand terms, and a properly pluralized
 * `assistant.remainingCount` (`_one` / `_other`). Pure data test: no DOM.
 */
import { describe, it, expect } from 'vitest';
import { ACHIEVEMENTS } from '../achievementDefinitions';
import esHub from '../../../../i18n/locales/es/hub.json';
import enHub from '../../../../i18n/locales/en/hub.json';

const FORBIDDEN = /bit[áa]cora|pasaporte|sello/i;
const LOCALES = [
  ['es', esHub],
  ['en', enHub],
];

describe('achievements i18n — 53 badges fully localized (BUG-I18N-BADGES-01)', () => {
  it('defines exactly 53 achievements (baseline guard)', () => {
    expect(ACHIEVEMENTS).toHaveLength(53);
  });

  it('every badge has a non-empty title and description in both locales', () => {
    for (const [lang, hub] of LOCALES) {
      const achievements = hub.achievements;
      for (const { id } of ACHIEVEMENTS) {
        const title = achievements[id];
        const desc = achievements[`${id}_desc`];
        expect(typeof title, `${lang}:${id} title type`).toBe('string');
        expect(title.trim().length, `${lang}:${id} title empty`).toBeGreaterThan(0);
        expect(typeof desc, `${lang}:${id} desc type`).toBe('string');
        expect(desc.trim().length, `${lang}:${id} desc empty`).toBeGreaterThan(0);
      }
    }
  });

  it('never falls back to the raw snake_case id as the title', () => {
    for (const [lang, hub] of LOCALES) {
      for (const { id } of ACHIEVEMENTS) {
        expect(hub.achievements[id], `${lang}:${id} equals raw id`).not.toBe(id);
      }
    }
  });

  it('contains no forbidden brand terms in any badge title or description', () => {
    for (const [lang, hub] of LOCALES) {
      for (const { id } of ACHIEVEMENTS) {
        expect(FORBIDDEN.test(hub.achievements[id]), `${lang}:${id} title`).toBe(false);
        expect(FORBIDDEN.test(hub.achievements[`${id}_desc`]), `${lang}:${id} desc`).toBe(false);
      }
    }
  });

  it('assistant.title has no 🎯 emoji and no leading/trailing whitespace', () => {
    for (const [lang, hub] of LOCALES) {
      const title = hub.assistant.title;
      expect(title.includes('🎯'), `${lang} assistant.title still has emoji`).toBe(false);
      expect(title, `${lang} assistant.title is trimmed`).toBe(title.trim());
    }
  });

  it('assistant.remainingCount uses _one/_other pluralization with singular copy', () => {
    for (const [lang, hub] of LOCALES) {
      expect(typeof hub.assistant.remainingCount_one, `${lang} _one type`).toBe('string');
      expect(typeof hub.assistant.remainingCount_other, `${lang} _other type`).toBe('string');
      expect(hub.assistant.remainingCount_other).toContain('{{count}}');
    }
    // Singular must read "Falta 1", never "Faltan 1".
    expect(esHub.assistant.remainingCount_one.startsWith('Falta 1')).toBe(true);
    expect(esHub.assistant.remainingCount_one.includes('Faltan')).toBe(false);
  });
});
