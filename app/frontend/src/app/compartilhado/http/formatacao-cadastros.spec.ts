import { decimalDoFormulario, formatarData, formatarMoeda } from './cadastros.service';

describe('Contratos de cadastros F2', () => {
  it('converte vírgula por texto e distingue ausência de zero', () => {
    expect(decimalDoFormulario(' 9999999999999,999999 ')).toBe('9999999999999.999999');
    expect(formatarMoeda(null)).toBe('—');
    expect(formatarMoeda('0')).toBe('R$ 0,00');
    expect(formatarMoeda('1.123456')).toBe('R$ 1,123456');
  });

  it('exibe vigências no fuso de São Paulo, inclusive no horário de verão histórico', () => {
    expect(formatarData('2026-11-23T01:30:00Z')).toBe('22/11/2026, 22:30:00');
    expect(formatarData('2018-12-01T02:30:00Z')).toBe('01/12/2018, 00:30:00');
    expect(formatarData(null)).toBe('—');
    expect(formatarData('data-invalida')).toBe('data-invalida');
  });
});
