import { describe, expect, it } from 'vitest';
import { lizenzenText, paketName } from '../werkzeuge/lizenzen';

const paket = { name: 'beispiel', version: '1.2.3', identifier: 'MIT', text: 'Copyright Beispiel' };

describe('Lizenzdatei', () => {
  it('nennt die eigene Lizenz und jedes Paket mit Text', () => {
    const text = lizenzenText('Eigene Lizenz', [paket], ['beispiel']);
    expect(text).toContain('Eigene Lizenz');
    expect(text).toContain('beispiel 1.2.3 (MIT)');
    expect(text).toContain('Copyright Beispiel');
  });

  it('bricht ab, wenn ein Lizenztext fehlt oder leer ist', () => {
    expect(() => lizenzenText('', [{ ...paket, text: undefined }], [])).toThrow('beispiel');
    expect(() => lizenzenText('', [{ ...paket, text: ' \n' }], [])).toThrow('beispiel');
  });

  it('bricht ab, wenn eine Schrift aus einem Paket stammt, das nicht in der Liste steht', () => {
    expect(() => lizenzenText('', [paket], ['@fontsource/schrift'])).toThrow('@fontsource/schrift');
  });

  it('liest den Paketnamen aus dem Pfad', () => {
    expect(paketName('C:\\x\\node_modules\\react\\index.js')).toBe('react');
    expect(paketName('node_modules/@fontsource/schrift/files/a.woff2')).toBe('@fontsource/schrift');
    expect(paketName('node_modules/a/node_modules/b/index.js')).toBe('b');
    expect(paketName('src/main.tsx')).toBeNull();
  });
});
