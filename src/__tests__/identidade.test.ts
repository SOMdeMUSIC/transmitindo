// @ts-nocheck
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
function arquivos(dir: string): string[] {
  return readdirSync(dir).flatMap(n => { const p = join(dir, n); return statSync(p).isDirectory() ? arquivos(p) : [p]; });
}
describe('identidade TRANSMITINDO', () => {
  it('nenhum nome do outro nem escape literal em texto de tela', () => {
    const alvos = arquivos('src').filter(p => /\.(tsx|ts)$/.test(p) && !p.includes('__tests__') && !p.includes('.test.'));
    for (const p of alvos) {
      const s = readFileSync(p, 'utf8');
      expect(s, p).not.toMatch(/SCRCPY GUI|(?<!about)ScrcpyGUI|github\.com|kil0bit|patreon/i);
      expect(s, p).not.toMatch(/\\u00[0-9a-f]{2}/i);
      if (p.endsWith('pt-BR.ts')) {
        expect(s).toContain("'Português (Brasil)'");
        expect(s).not.toMatch(/Portugais|Brésil|Anglais|Chinois|Ignore Encoder|Anti-Tearing|Flashear/);
      }
    }
  });
});
