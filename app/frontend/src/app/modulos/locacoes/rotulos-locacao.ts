import type { TipoCliente, TipoSeguro } from './contratos-aluguel';
import type { Combustivel, ModalidadePlano } from './contratos-locacao';

export const rotuloPlano: Record<ModalidadePlano, string> = { Diario: 'Diário', Controlado: 'Controlado', Livre: 'Livre' };
export const rotuloCombustivel: Record<Combustivel, string> = { Gasolina: 'Gasolina', Gas: 'Gás', Diesel: 'Diesel', Alcool: 'Álcool' };
export const rotuloCliente: Record<TipoCliente, string> = { PF: 'Pessoa física', PJ: 'Pessoa jurídica' };
export const rotuloSeguro: Record<TipoSeguro, string> = { Cliente: 'Seguro do cliente', Terceiros: 'Seguro de terceiros' };
