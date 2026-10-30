import { describe, expect, it } from 'vitest';
import { migratePage } from '../services/page.migration';
import { sanitizePageContent } from '../services/page.sanitizer';

const bouquetBlock = (props: Record<string, unknown>, id = 'b1') => ({
  id,
  type: 'bouquet',
  version: 1,
  props,
  meta: { createdAt: 1, updatedAt: 1 },
});

describe('page.migration — bouquet', () => {
  it('filtra flores por especie valida e limita a lista', () => {
    const result = migratePage({
      blocks: [
        bouquetBlock({
          seed: 42,
          flowers: [
            { species: 'rosa', color: '#e11d48' },
            { species: 'orquidea' },
            'lixo',
          ],
          wrap: 'juta',
          style: 'neon',
        }),
      ],
    });
    const { props } = result.blocks[0];
    expect(props.seed).toBe(42);
    expect(props.flowers).toEqual([{ species: 'rosa', color: '#e11d48' }]);
    expect(props.wrap).toBe('juta');
    expect(props.style).toBe('pixel');
  });

  it('style svg passa intacto e valores invalidos viram pixel', () => {
    const saved = sanitizePageContent({
      blocks: [
        bouquetBlock({ seed: 5, flowers: [{ species: 'rosa' }], style: 'svg' }),
        bouquetBlock({ seed: 5, flowers: [{ species: 'rosa' }], style: 'neon' }, 'b2'),
      ],
      version: 1,
    });

    expect(saved.blocks[0].props.style).toBe('svg');
    expect(saved.blocks[1].props.style).toBe('pixel');
  });

  it('cores invalidas sao descartadas no write-path', () => {
    const saved = sanitizePageContent({
      blocks: [
        bouquetBlock({
          seed: 5,
          flowers: [{ species: 'rosa', color: 'javascript:alert(1)' }],
          ribbonColor: 'not-a-color',
          message: '<b>x</b>'.repeat(300),
        }),
      ],
      version: 1,
    });

    const { props } = saved.blocks[0];
    expect(props.flowers).toEqual([{ species: 'rosa' }]);
    expect(props.ribbonColor).toBeUndefined();
    expect(String(props.message)).not.toContain('<');
    expect(String(props.message).length).toBeLessThanOrEqual(400);
  });
});
