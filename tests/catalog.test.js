import { describe, expect, it } from 'vitest';
import catalog from '../src/data/catalog.json';

const disciplines = new Set(['ALL', 'MS', 'WS', 'MD', 'WD', 'XD_M', 'XD_W']);
const categories = new Set(['foundations', 'footwork', 'serveReturn', 'overhead', 'backhandRear', 'midcourt', 'net', 'defence', 'tactical']);

describe('skill catalogue', () => {
  it('contains the complete 93-skill catalogue with unique IDs', () => {
    expect(catalog.skills).toHaveLength(93);
    expect(new Set(catalog.skills.map((skill) => skill.id)).size).toBe(93);
  });

  it('contains all supported translations and safe tutorial links', () => {
    for (const skill of catalog.skills) {
      expect(categories.has(skill.category)).toBe(true);
      expect(Array.isArray(skill.disciplines)).toBe(true);
      expect(skill.disciplines.length).toBeGreaterThan(0);
      skill.disciplines.forEach((discipline) => expect(disciplines.has(discipline)).toBe(true));
      for (const language of ['en', 'yue', 'zh']) {
        expect(skill.name?.[language]?.trim()).toBeTruthy();
        expect(skill.description?.[language]?.trim()).toBeTruthy();
      }
      expect(skill.videoUrl).toMatch(/^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//);
    }
  });
});
