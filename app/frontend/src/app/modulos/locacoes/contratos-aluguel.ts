import type { DemonstrativoDevolucao } from './contratos-devolucao';
import type { Combustivel, DemonstrativoEstimado, ModalidadePlano, ModalidadeTaxa } from './contratos-locacao';

export type TipoSeguro = 'Cliente' | 'Terceiros';
export type TipoCliente = 'PF' | 'PJ';
export type EstadoAluguel = 'EmAberto' | 'Concluido';

export interface VeiculoLocacao {
  id: string; placa: string; marca: string; modelo: string; combustivel: Combustivel; capacidadeLitros: string;
}
interface ContratoPreservado {
  id: string; numeroExibicao: string; saida: string; retornoPrevisto: string; hodometroInicial: number;
  cliente: { id: string; nome: string; tipo: TipoCliente; documentoMascarado: string };
  condutor: { id: string; nome: string; validadeCnh: string };
  veiculo: VeiculoLocacao;
  grupo: { id: string; nome: string };
}
export type AluguelAberto = ContratoPreservado & { estado: 'EmAberto'; estimativa: DemonstrativoEstimado };
export type AluguelConcluido = ContratoPreservado & { estado: 'Concluido'; final: DemonstrativoDevolucao; oculto?: boolean };
export type AluguelDetalhe = AluguelAberto | AluguelConcluido;

interface ResumoPreservado {
  id: string; numeroExibicao: string; condutor: string; veiculoId: string; placa: string; marca: string;
  modelo: string; plano: ModalidadePlano; saida: string; retornoPrevisto: string;
}
export type AluguelResumo = ResumoPreservado &
  ({ estado: 'EmAberto'; parcelasConhecidas: string } | { estado: 'Concluido'; totalFinal: string; oculto?: boolean });
export type VeiculoHistorico = { id: string; placa: string; marca: string; modelo: string; };

export interface ComandoAluguel {
  clienteId: string; condutorId: string; veiculoId: string; planoId: string; retornoPrevisto: string;
  hodometroInicial: number; taxaIds: string[]; seguros: TipoSeguro[];
}

export interface ClienteOpcao { id: string; nome: string; tipo: TipoCliente; }
export interface CondutorOpcao { id: string; nome: string; validadeCnh: string; }
export interface VeiculoOpcao extends VeiculoLocacao { grupoId: string; grupoNome: string; }
export interface TaxaOpcao { id: string; nome: string; preco: string; modalidade: ModalidadeTaxa; }
export interface SeguroEstado { configurado: boolean; precoDiario: string | null; }
