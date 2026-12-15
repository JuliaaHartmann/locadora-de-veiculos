export type ModalidadePlano = 'Diario' | 'Controlado' | 'Livre';
export type Combustivel = 'Gasolina' | 'Gas' | 'Diesel' | 'Alcool';
export type ModalidadeTaxa = 'Fixa' | 'Diaria';

export interface PlanoContratado {
  id: string;
  modalidade: ModalidadePlano;
  precoDiario: string;
  precoKm: string | null;
  franquiaDiariaKm: number | null;
}

export interface ComponenteContratado {
  origemId: string;
  categoria: 'Taxa' | 'SeguroCliente' | 'SeguroTerceiros';
  nome: string;
  modalidade: ModalidadeTaxa;
  preco: string;
  valor: string;
}

export interface DemonstrativoEstimado {
  diarias: number;
  plano: PlanoContratado;
  valorPlano: string;
  franquiaTotalKm: number | null;
  quilometragemPendente: boolean;
  adicionais: ComponenteContratado[];
  parcelasConhecidas: string;
  caucao: string;
  incompleta: boolean;
}
