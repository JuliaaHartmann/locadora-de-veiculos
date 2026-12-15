import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { CadastrosService, type RespostaComEtag } from '../../compartilhado/http/cadastros.service';
import { CONFIGURACAO_API } from '../../compartilhado/http/configuracao-api';
import type {
  AluguelAberto, AluguelDetalhe, AluguelResumo, ClienteOpcao, ComandoAluguel, CondutorOpcao,
  SeguroEstado, TaxaOpcao, TipoSeguro, VeiculoHistorico, VeiculoOpcao,
} from './contratos-aluguel';
import type { ComandoDevolucao, ConfirmacaoDevolucao, DevolucaoConcluida, PreviaDevolucao } from './contratos-devolucao';
import type { DemonstrativoEstimado, PlanoContratado } from './contratos-locacao';

const rota = '/alugueis';

@Injectable({ providedIn: 'root' })
export class AlugueisService {
  private readonly http = inject(HttpClient);
  private readonly cadastros = inject(CadastrosService);

  listar(pagina: number, filtros: Record<string, string | undefined>) {
    return this.cadastros.listar<AluguelResumo>(rota, pagina, 20, filtros);
  }
  obter(id: string, incluirOcultos = false) {
    return this.cadastros.obter<AluguelDetalhe>(`${rota}/${id}${incluirOcultos ? '?incluirOcultos=true' : ''}`);
  }
  async veiculosDoHistorico(incluirOcultos: boolean): Promise<VeiculoHistorico[]> {
    const lista = await this.cadastros.listarOpcoes<AluguelResumo>(rota, { incluirOcultos: incluirOcultos ? 'true' : undefined });
    const unicos = new Map<string, VeiculoHistorico>();
    for (const { veiculoId, placa, marca, modelo } of lista)
      if (!unicos.has(veiculoId)) unicos.set(veiculoId, { id: veiculoId, placa, marca, modelo });
    return [...unicos.values()].sort((a, b) => a.placa.localeCompare(b.placa, 'pt-BR') || a.id.localeCompare(b.id));
  }
  ocultar(id: string, etag: string) { return this.cadastros.excluir(`${rota}/${id}`, etag); }
  clientes() { return this.cadastros.listarOpcoes<ClienteOpcao>('/clientes'); }
  condutores(clienteId: string) { return this.cadastros.listarOpcoes<CondutorOpcao>('/condutores', { clienteId }); }
  veiculos(disponiveis = false, aluguelAtualId?: string) {
    return this.cadastros.listarOpcoes<VeiculoOpcao>('/veiculos', { disponiveis: disponiveis ? 'true' : undefined, aluguelAtualId });
  }
  planos(grupoId: string) { return this.cadastros.listarOpcoes<PlanoContratado>('/planos', { grupoId }); }
  taxas() { return this.cadastros.listarOpcoes<TaxaOpcao>('/taxas-servicos'); }
  async seguro(tipo: TipoSeguro) {
    return (await this.cadastros.obter<SeguroEstado>(`/configuracoes/seguros/${tipo}`)).dados;
  }
  async estimar(comando: ComandoAluguel) {
    return (await firstValueFrom(this.http.post<{ estimativa: DemonstrativoEstimado }>(
      `${CONFIGURACAO_API.url}${rota}/estimativas`, comando))).estimativa;
  }
  async criar(comando: ComandoAluguel, chave: string): Promise<RespostaComEtag<AluguelAberto>> {
    const resposta = await firstValueFrom(this.http.post<AluguelAberto>(`${CONFIGURACAO_API.url}${rota}`, comando, {
      observe: 'response', headers: { 'Idempotency-Key': chave },
    }).pipe(timeout({ first: 15000 })));
    return { dados: resposta.body as AluguelAberto, etag: (resposta.headers.get('ETag') ?? '').replace(/"/g, '') };
  }
  editar(id: string, comando: ComandoAluguel, etag: string) {
    return this.cadastros.editar<AluguelAberto>(`${rota}/${id}`, comando, etag);
  }
  async preverDevolucao(id: string, comando: ComandoDevolucao): Promise<RespostaComEtag<PreviaDevolucao>> {
    const resposta = await firstValueFrom(this.http.post<PreviaDevolucao>(
      `${CONFIGURACAO_API.url}${rota}/${id}/devolucao/previa`, comando, { observe: 'response' }));
    return { dados: resposta.body as PreviaDevolucao, etag: (resposta.headers.get('ETag') ?? '').replace(/"/g, '') };
  }
  async confirmarDevolucao(id: string, comando: ConfirmacaoDevolucao, etag: string,
    chave: string): Promise<RespostaComEtag<DevolucaoConcluida>> {
    const resposta = await firstValueFrom(this.http.post<DevolucaoConcluida>(
      `${CONFIGURACAO_API.url}${rota}/${id}/devolucao`, comando, { observe: 'response',
        headers: { 'If-Match': `"${etag}"`, 'Idempotency-Key': chave } }).pipe(timeout({ first: 15000 })));
    return { dados: resposta.body as DevolucaoConcluida, etag: (resposta.headers.get('ETag') ?? '').replace(/"/g, '') };
  }
}
