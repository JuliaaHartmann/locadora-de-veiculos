import { inject, signal } from '@angular/core';
import { CadastrosService } from '../../compartilhado/http/cadastros.service';

interface ClienteVinculo { id: string; nome: string; }
interface OpcaoCliente extends ClienteVinculo { tipo: 'PF' | 'PJ'; }

export class EditorVinculos {
  private readonly servico = inject(CadastrosService);
  private readonly pf = signal<ClienteVinculo | null>(null);
  private readonly versao = signal('');
  private readonly atuais = signal<string[]>([]);
  readonly opcoes = signal<OpcaoCliente[]>([]);
  readonly selecionados = signal<Set<string>>(new Set());

  nome() { return this.pf()?.nome ?? ''; }

  pendente() { return this.alteracoes().length > 0; }

  selecionado(id: string) { return this.selecionados().has(id); }

  alternar(id: string, marcado: boolean) {
    const selecionados = new Set(this.selecionados());
    if (marcado) selecionados.add(id);
    else selecionados.delete(id);
    this.selecionados.set(selecionados);
  }

  async carregar(cliente: ClienteVinculo, consultaAtual: () => boolean) {
    const [resposta, opcoes] = await Promise.all([
      this.servico.obter<ClienteVinculo[]>(`/clientes/${cliente.id}/vinculos-pj`),
      this.servico.listarOpcoes<OpcaoCliente>('/clientes'),
    ]);
    if (!consultaAtual()) return;
    const ids = resposta.dados.map(item => item.id);
    this.opcoes.set(opcoes.filter(item => item.tipo === 'PJ'));
    this.atuais.set(ids);
    this.selecionados.set(new Set(ids));
    this.pf.set(cliente);
    this.versao.set(resposta.etag);
  }

  private alteracoes() {
    const atuais = new Set(this.atuais());
    const selecionados = this.selecionados();
    return [
      ...[...selecionados].filter(id => !atuais.has(id)).map(id => ({ id, adicionar: true })),
      ...[...atuais].filter(id => !selecionados.has(id)).map(id => ({ id, adicionar: false })),
    ];
  }

  async salvar(contextoAtual: () => boolean): Promise<{ aviso: string } | { erros: Record<string, string> } | undefined> {
    const pf = this.pf();
    if (!pf) return;
    const alteracoes = this.alteracoes();
    let aplicadas = 0;
    try {
      const caminho = `/clientes/${pf.id}/vinculos-pj`;
      for (const { id, adicionar } of alteracoes) {
        const resposta = adicionar ?
          await this.servico.adicionarComEtag<ClienteVinculo[]>(caminho, { clientePjId: id }, this.versao()) :
          await this.servico.removerComEtag<ClienteVinculo[]>(`${caminho}/${id}`, this.versao());
        if (!contextoAtual()) return;
        ++aplicadas;
        this.versao.set(resposta.etag);
        this.atuais.set(resposta.dados.map(item => item.id));
      }
      return { aviso: alteracoes.length ? `Vínculos atualizados: ${pf.nome}.` : 'Nenhum vínculo foi alterado.' };
    } catch (erro: unknown) {
      if (!contextoAtual()) return;
      const descrever = (lista: typeof alteracoes) => lista.map(({ id, adicionar }) => {
        const nome = this.opcoes().find(pj => pj.id === id)?.nome ?? 'Cliente PJ';
        return `${adicionar ? 'Vincular' : 'Remover vínculo com'} ${nome}`;
      }).join('; ');
      return { erros: {
        ...(aplicadas ? { parcial: `Vínculos atualizados parcialmente. Aplicadas: ${descrever(alteracoes.slice(0, aplicadas))}. Pendentes: ${descrever(this.alteracoes())}. A seleção foi preservada.` } : {}),
        ...CadastrosService.errosDe(erro),
      } };
    }
  }
}
