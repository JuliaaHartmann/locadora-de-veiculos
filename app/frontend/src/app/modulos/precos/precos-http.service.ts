import { Injectable, inject } from '@angular/core';
import { CadastrosService } from '../../compartilhado/http/cadastros.service';

export type ModalidadeTaxa = 'Fixa' | 'Diaria';
export type TipoSeguro = 'Cliente' | 'Terceiros';
export type Combustivel = 'Gasolina' | 'Gas' | 'Diesel' | 'Alcool';

export interface DadosTaxa {
  nome: string;
  preco: string;
  modalidade: ModalidadeTaxa;
}

export interface Taxa extends DadosTaxa {
  id: string;
  numeroExibicao: string;
}

export interface SeguroEstado {
  tipo: TipoSeguro;
  configurado: boolean;
  precoDiario: string | null;
}

export interface CombustivelEstado {
  tipo: Combustivel;
  configurado: boolean;
  id: string | null;
  preco: string | null;
  inicioVigenciaUtc: string | null;
  ordem: number | null;
}

export interface VersaoCombustivel {
  id: string;
  numeroExibicao: string;
  tipo: Combustivel;
  preco: string;
  inicioVigenciaUtc: string;
  ordem: number;
}

const taxas = '/taxas-servicos';
const seguros = '/configuracoes/seguros';
const combustiveis = '/configuracoes/combustiveis';

@Injectable({ providedIn: 'root' })
export class PrecosHttp {
  private readonly cadastros = inject(CadastrosService);

  listarTaxas(pagina: number) {
    return this.cadastros.listar<Taxa>(taxas, pagina);
  }

  obterTaxa(id: string, paraEdicao = false) {
    return this.cadastros.obter<Taxa>(`${taxas}/${id}${paraEdicao ? '?paraEdicao=true' : ''}`);
  }

  criarTaxa(dados: DadosTaxa) {
    return this.cadastros.criar<Taxa>(taxas, dados);
  }

  editarTaxa(id: string, dados: DadosTaxa, etag: string) {
    return this.cadastros.editar<Taxa>(`${taxas}/${id}`, dados, etag);
  }

  excluirTaxa(id: string, etag: string) {
    return this.cadastros.excluir(`${taxas}/${id}`, etag);
  }

  obterSeguro(tipo: TipoSeguro) {
    return this.cadastros.obter<SeguroEstado>(`${seguros}/${tipo}`);
  }

  configurarSeguro(tipo: TipoSeguro, precoDiario: string, etag: string) {
    return this.cadastros.editar<SeguroEstado>(`${seguros}/${tipo}`, { precoDiario }, etag);
  }

  obterCombustivel(tipo: Combustivel) {
    return this.cadastros.obter<CombustivelEstado>(`${combustiveis}/${tipo}`);
  }

  adicionarPrecoCombustivel(tipo: Combustivel, preco: string, etag: string) {
    return this.cadastros.editar<CombustivelEstado>(`${combustiveis}/${tipo}`, { preco }, etag);
  }

  listarHistoricoCombustivel(tipo: Combustivel, pagina: number) {
    return this.cadastros.listar<VersaoCombustivel>(`${combustiveis}/${tipo}/historico`, pagina);
  }
}
