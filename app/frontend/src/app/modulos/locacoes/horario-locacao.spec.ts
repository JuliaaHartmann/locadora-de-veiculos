import { formatarEntradaData, retornoDaTela } from './horario-locacao';

describe('Horário local da locação', () => {
  it('formata data e hora compactas sem descartar precisão ou offset colados', () => {
    expect(formatarEntradaData('10072027', false)).toBe('10/07/2027');
    expect(formatarEntradaData('100720271430', true)).toBe('10/07/2027 14:30');
    expect(formatarEntradaData('10/07/2027 14:30:00,1234567', true)).toBe('10/07/2027 14:30:00,1234567');
    expect(formatarEntradaData('16/02/2019 23:30 -02:00', true)).toBe('16/02/2019 23:30 -02:00');
    expect(formatarEntradaData('1a', false)).toBe('1a');
  });
  it('rejeita horário inexistente e exige offset quando o horário se repete', () => {
    expect(retornoDaTela('04/11/2018 00:30')).toMatchObject({ erro: expect.stringContaining('não existe') });
    expect(retornoDaTela('16/02/2019 23:30')).toMatchObject({ erro: expect.stringContaining('se repete') });
    expect(retornoDaTela('16/02/2019 23:30 -02:00')).toEqual({ iso: '2019-02-16T23:30:00-02:00' });
  });
});
