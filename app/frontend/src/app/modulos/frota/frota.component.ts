import { Component, DestroyRef, ElementRef, Injector, afterNextRender, computed, effect, inject, signal, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormField, form, required } from '@angular/forms/signals';
import { LucideCheck, LucidePencil, LucideTrash2, LucideX } from '@lucide/angular';
import { CadastrosService, decimalDoFormulario, formatarMoeda } from '../../compartilhado/http/cadastros.service';
import { EditorVeiculo, type Veiculo } from './editor-veiculo';
import { FotoMiniaturaComponent, LeiturasMiniaturasFrota } from './foto-miniatura.component';
import { SessaoService } from '../../sessao/sessao.service';
import { SaidaCoordenador } from '../../sessao/saida-coordenador.service';
import { IconeModuloComponent } from '../../compartilhado/navegacao/icone-modulo.component';

type Aba = 'grupos' | 'planos' | 'veiculos';
type Modalidade = 'Diario' | 'Controlado' | 'Livre';

interface Plano {
  id: string;
  numeroExibicao: string;
  grupoId: string;
  grupoNome: string;
  modalidade: Modalidade;
  precoDiario: string;
  precoKm: string | null;
  franquiaDiariaKm: number | null;
}

interface Grupo {
  id: string;
  numeroExibicao: string;
  nome: string;
  planos: Plano[];
}

interface GrupoModelo { nome: string; }
interface PlanoModelo {
  grupoId: string; modalidade: Modalidade; precoDiario: string; precoKm: string; franquiaDiariaKm: string;
}

interface Exclusao { caminho: string; entidade: 'grupo' | 'plano' | 'veículo'; nome: string; }

@Component({
  standalone: true,
  imports: [FormField, NgTemplateOutlet, FotoMiniaturaComponent, IconeModuloComponent, LucideCheck, LucidePencil, LucideTrash2, LucideX],
  providers: [LeiturasMiniaturasFrota],
  styleUrls: ['../../compartilhado/quadro-operacional.css', './frota.component.css'],
  templateUrl: './frota.component.html',
})
export class FrotaComponent {
  private consultaAtual = 0;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destruicao = inject(DestroyRef);
  private readonly servico = inject(CadastrosService);
  private readonly injector = inject(Injector);
  private readonly resumo = viewChild<ElementRef<HTMLElement>>('resumo');
  private readonly sessao = inject(SessaoService);
  private readonly saida = inject(SaidaCoordenador);
  private readonly contexto = this.sessao.contexto();
  private readonly dialogoExclusao = viewChild<ElementRef<HTMLDialogElement>>('dialogoExclusao');
  private readonly cadastrar = viewChild<ElementRef<HTMLButtonElement>>('cadastrar');
  private readonly resumoFoto = viewChild<ElementRef<HTMLElement>>('resumoFoto');
  private readonly tituloFoto = viewChild<ElementRef<HTMLElement>>('tituloFoto');
  private readonly avisoElemento = viewChild<ElementRef<HTMLElement>>('avisoElemento');
  private readonly tituloEditorElemento = viewChild<ElementRef<HTMLElement>>('tituloEditorElemento');
  private readonly entradaFoto = viewChild<ElementRef<HTMLInputElement>>('entradaFoto');
  private consultaEditor = 0;
  private origemExclusao?: HTMLElement;
  private readonly referenciaEditor = signal('');

  readonly abas: { valor: Aba; rotulo: string }[] = [
    { valor: 'grupos', rotulo: 'Grupos' },
    { valor: 'planos', rotulo: 'Planos' },
    { valor: 'veiculos', rotulo: 'Veículos' },
  ];
  readonly aba = signal<Aba>('grupos');
  readonly carregando = signal(false);
  private readonly salvandoGrupoOuPlano = signal(false);
  readonly salvando = computed(() => this.salvandoGrupoOuPlano() || this.editorVeiculo.salvando());
  readonly excluindo = signal(false);
  readonly exclusao = signal<Exclusao | null>(null);
  readonly erroConsulta = signal('');
  readonly aviso = signal('');
  readonly faseSaida = this.saida.fase;
  readonly erros = signal<Record<string, string>>({});
  readonly pagina = signal(1);
  readonly total = signal(0);
  readonly editando = signal(false);
  private readonly idGrupoOuPlano = signal<string | null>(null);
  readonly editandoId = computed(() => this.aba() === 'veiculos' ? this.editorVeiculo.id() : this.idGrupoOuPlano());
  private readonly etagGrupoOuPlano = signal('');
  readonly grupos = signal<Grupo[]>([]);
  readonly planos = signal<Plano[]>([]);
  readonly veiculos = signal<Veiculo[]>([]);
  readonly gruposOpcoes = signal<Grupo[]>([]);
  readonly filtroGrupo = signal('');
  readonly agrupar = signal(false);
  readonly bloquearNavegacaoFoto = computed(() => this.salvando() || this.excluindo() ||
    !!this.editorVeiculo.operacaoFoto() || this.saida.fase() !== 'livre');

  readonly temErros = computed(() => Object.keys(this.erros()).length > 0);
  readonly mensagensErro = computed(() => Object.values(this.erros()));
  readonly tituloLista = computed(() => this.abas.find(x => x.valor === this.aba())?.rotulo ?? '');
  readonly tituloEditor = computed(() => this.aba() === 'grupos' ? 'grupo'
    : this.aba() === 'planos' ? 'plano' : 'veículo');
  readonly veiculosAgrupados = computed(() => {
    const blocos: { grupoId: string; grupoNome: string; itens: Veiculo[] }[] = [];
    for (const veiculo of this.veiculos()) {
      let bloco = blocos.find(x => x.grupoId === veiculo.grupoId);
      if (!bloco) {
        bloco = { grupoId: veiculo.grupoId, grupoNome: veiculo.grupoNome, itens: [] };
        blocos.push(bloco);
      }
      bloco.itens.push(veiculo);
    }
    return blocos;
  });

  readonly grupoModelo = signal<GrupoModelo>({ nome: '' });
  readonly grupoForm = form(this.grupoModelo, caminho => {
    required(caminho.nome, { message: 'Informe o nome.' });
  });

  readonly planoModelo = signal<PlanoModelo>({
    grupoId: '', modalidade: 'Diario', precoDiario: '', precoKm: '', franquiaDiariaKm: '',
  });
  readonly planoForm = form(this.planoModelo, caminho => {
    required(caminho.grupoId, { message: 'Selecione o grupo.' });
    required(caminho.precoDiario, { message: 'Informe o preço diário.' });
  });

  readonly editorVeiculo: EditorVeiculo = new EditorVeiculo({
    aviso: this.aviso,
    erros: this.erros,
    contextoAtual: () => this.contextoAtual(),
    bloqueada: () => this.bloquearNavegacaoFoto(),
    iniciarMutacao: () => this.iniciarMutacao(),
    falharCampos: erros => this.falharCampos(erros),
    concluir: mensagem => this.encerrarEditor(mensagem),
    focarFoto: alvo => {
      const elemento = alvo === 'titulo' ? this.tituloFoto : this.resumoFoto;
      afterNextRender(() => elemento()?.nativeElement.focus(), { injector: this.injector });
    },
    limparEntradaFoto: () => {
      const entrada = this.entradaFoto()?.nativeElement;
      if (entrada) entrada.value = '';
    },
  });

  constructor() {
    const removerEditor = this.saida.registrar({ estado: () => ({
      rascunhoAlterado: this.editando() && !this.editorVeiculo.cadastroConfirmado() && this.snapshotEditor() !== this.referenciaEditor(),
      selecaoPendente: !!this.editorVeiculo.arquivoFoto(),
      fotoPendenteAposCadastro: this.editorVeiculo.cadastroConfirmado() && !!this.editorVeiculo.arquivoFoto(),
      operacaoEmCurso: this.salvando() || this.excluindo() || !!this.editorVeiculo.operacaoFoto(),
    }) });
    effect(() => {
      if (!this.sessao.autenticada()) this.limparConsultaEFoto();
    });
    this.destruicao.onDestroy(() => {
      removerEditor();
      this.limparConsultaEFoto();
    });
    void this.carregar();
  }

  private contextoAtual() {
    return !this.destruicao.destroyed && this.sessao.contexto() === this.contexto;
  }

  reautenticar() {
    if (this.contexto !== undefined && this.contextoAtual()) this.sessao.reautenticar(this.contexto);
  }

  podeNavegar() {
    return this.faseSaida() === 'livre' && !this.saida.ocupada();
  }

  private snapshotEditor() {
    if (this.aba() === 'grupos') return this.grupoModelo().nome.trim();
    if (this.aba() === 'veiculos') return JSON.stringify(this.editorVeiculo.modelo());
    const plano = this.planoModelo();
    return JSON.stringify({
      ...plano,
      precoKm: plano.modalidade === 'Livre' ? '' : plano.precoKm,
      franquiaDiariaKm: plano.modalidade === 'Controlado' ? plano.franquiaDiariaKm : '',
    });
  }

  trocarAba(aba: Aba) {
    if (this.bloquearNavegacaoFoto()) return;
    this.aba.set(aba);
    this.cancelar();
    this.pagina.set(1);
    this.filtroGrupo.set('');
    this.aviso.set('');
    void this.carregar();
  }

  async carregar() {
    const consulta = ++this.consultaAtual;
    this.carregando.set(true);
    this.erroConsulta.set('');
    try {
      if (this.aba() === 'grupos') {
        const pagina = await this.servico.listar<Grupo>('/grupos', this.pagina());
        if (consulta !== this.consultaAtual || !this.contextoAtual()) return;
        this.grupos.set(pagina.items);
        this.total.set(pagina.total);
      } else if (this.aba() === 'planos') {
        const pagina = await this.servico.listar<Plano>('/planos', this.pagina());
        if (consulta !== this.consultaAtual || !this.contextoAtual()) return;
        this.planos.set(pagina.items);
        this.total.set(pagina.total);
      } else {
        const pagina = await this.servico.listar<Veiculo>('/veiculos', this.pagina(), 20,
          { grupoId: this.filtroGrupo() || undefined });
        if (consulta !== this.consultaAtual || !this.contextoAtual()) return;
        this.veiculos.set(pagina.items);
        this.total.set(pagina.total);
      }
      if (this.total() > 0 && this.pagina() > Math.ceil(this.total() / 20)) {
        this.pagina.set(Math.ceil(this.total() / 20));
        await this.carregar();
        return;
      }
      if (this.total() === 0) this.pagina.set(1);
      const opcoes = await this.servico.listarOpcoes<Grupo>('/grupos');
      if (consulta === this.consultaAtual && this.contextoAtual()) this.gruposOpcoes.set(opcoes);
    } catch (erro: unknown) {
      if (consulta !== this.consultaAtual || !this.contextoAtual()) return;
      this.erroConsulta.set('Não foi possível consultar os cadastros. Verifique a conexão e tente novamente.');
    } finally {
      if (consulta === this.consultaAtual) this.carregando.set(false);
    }
  }

  paginar(delta: number) {
    this.pagina.update(x => Math.max(1, x + delta));
    void this.carregar();
  }

  filtrarGrupo(evento: Event) {
    this.filtroGrupo.set((evento.target as HTMLSelectElement).value);
    this.pagina.set(1);
    void this.carregar();
  }

  alternarAgrupamento(evento: Event) {
    this.agrupar.set((evento.target as HTMLInputElement).checked);
  }

  novo() {
    if (this.bloquearNavegacaoFoto()) return;
    this.limparConsultaEFoto();
    this.editando.set(true);
    this.idGrupoOuPlano.set(null);
    this.etagGrupoOuPlano.set('');
    this.erros.set({});
    this.aviso.set('');
    if (this.aba() === 'grupos') this.grupoModelo.set({ nome: '' });
    if (this.aba() === 'planos') this.planoModelo.set({
      grupoId: '', modalidade: 'Diario', precoDiario: '', precoKm: '', franquiaDiariaKm: '',
    });
    if (this.aba() === 'veiculos') this.editorVeiculo.novo(this.filtroGrupo());
    this.prepararEditor();
  }

  editarGrupo = async (id: string) => {
    if (this.bloquearNavegacaoFoto()) return;
    const consulta = ++this.consultaEditor;
    try {
      const resposta = await this.servico.obter<Grupo>(`/grupos/${id}`);
      if (!this.abrirEdicao(consulta)) return;
      this.grupoModelo.set({ nome: resposta.dados.nome });
      this.etagGrupoOuPlano.set(resposta.etag);
      this.idGrupoOuPlano.set(id);
      this.erros.set({});
      this.prepararEditor();
    } catch (erro: unknown) { if (consulta === this.consultaEditor && this.contextoAtual()) this.falhar(erro); }
  };

  editarPlano = async (id: string) => {
    if (this.bloquearNavegacaoFoto()) return;
    const consulta = ++this.consultaEditor;
    try {
      const resposta = await this.servico.obter<Plano>(`/planos/${id}`);
      if (!this.abrirEdicao(consulta)) return;
      this.planoModelo.set({
        grupoId: resposta.dados.grupoId,
        modalidade: resposta.dados.modalidade,
        precoDiario: resposta.dados.precoDiario,
        precoKm: resposta.dados.precoKm ?? '',
        franquiaDiariaKm: resposta.dados.franquiaDiariaKm?.toString() ?? '',
      });
      this.etagGrupoOuPlano.set(resposta.etag);
      this.idGrupoOuPlano.set(id);
      this.erros.set({});
      this.prepararEditor();
    } catch (erro: unknown) { if (consulta === this.consultaEditor && this.contextoAtual()) this.falhar(erro); }
  };

  editarVeiculo = async (id: string) => {
    if (this.bloquearNavegacaoFoto()) return;
    this.limparConsultaEFoto();
    const consulta = this.consultaEditor;
    try {
      const resposta = await this.servico.obter<Veiculo>(`/veiculos/${id}?paraEdicao=true`);
      if (!this.abrirEdicao(consulta)) return;
      this.editorVeiculo.editar(resposta.dados, id, resposta.etag);
      this.erros.set({});
      this.aviso.set('');
      this.prepararEditor();
      void this.editorVeiculo.carregarFoto(id);
    } catch (erro: unknown) { if (consulta === this.consultaEditor && this.contextoAtual()) this.falhar(erro); }
  };

  private limparConsultaEFoto() {
    ++this.consultaEditor;
    this.editorVeiculo.limparFoto();
  }

  private abrirEdicao(consulta: number) {
    if (consulta !== this.consultaEditor || !this.contextoAtual() || this.bloquearNavegacaoFoto() || this.exclusao()) return false;
    this.aviso.set('');
    return true;
  }

  private prepararEditor() {
    this.referenciaEditor.set(this.snapshotEditor());
    this.editando.set(true);
    afterNextRender(() => this.tituloEditorElemento()?.nativeElement.focus(), { injector: this.injector });
  }

  cancelar(restaurarFoco = false) {
    const id = this.editandoId();
    ++this.consultaEditor;
    this.editorVeiculo.cancelar();
    this.editando.set(false);
    this.idGrupoOuPlano.set(null);
    this.erros.set({});
    if (restaurarFoco) afterNextRender(() => {
      const origem = id ? this.host.nativeElement.querySelector<HTMLElement>(`#${CSS.escape(`frota-editar-${id}`)}`) : null;
      (origem ?? this.cadastrar()?.nativeElement)?.focus();
    }, { injector: this.injector });
  }

  async salvarGrupo() {
    if (this.bloquearNavegacaoFoto()) return;
    const nome = this.grupoModelo().nome.trim();
    if (!nome) { this.falharCampos({ nome: 'Informe o nome do grupo.' }); return; }
    if (nome.length > 200) { this.falharCampos({ nome: 'Use no máximo 200 caracteres.' }); return; }
    await this.executarSalvar(async () => {
      if (this.editandoId()) {
        await this.servico.editar(`/grupos/${this.editandoId()}`, { nome }, this.etagGrupoOuPlano());
      } else {
        await this.servico.criar('/grupos', { nome });
      }
    }, nome);
  }

  async salvarPlano() {
    if (this.bloquearNavegacaoFoto()) return;
    const modelo = this.planoModelo();
    const erros: Record<string, string> = {};
    if (!modelo.grupoId) erros['grupoId'] = 'Selecione o grupo.';
    const precoDiario = decimalDoFormulario(modelo.precoDiario);
    if (!precoDiario) erros['precoDiario'] = 'Informe o preço diário.';
    else if (!/^\d{1,13}(\.\d{1,6})?$/.test(precoDiario)) erros['precoDiario'] = 'Informe um valor não negativo com até 6 casas.';
    const precoKm = decimalDoFormulario(modelo.precoKm);
    if (modelo.modalidade !== 'Livre') {
      if (!precoKm) erros['precoKm'] = 'Informe o preço por quilômetro.';
      else if (!/^\d{1,13}(\.\d{1,6})?$/.test(precoKm)) erros['precoKm'] = 'Informe um valor não negativo com até 6 casas.';
    }
    let franquia: number | null = null;
    if (modelo.modalidade === 'Controlado') {
      if (!/^\d+$/.test(modelo.franquiaDiariaKm)) erros['franquiaDiariaKm'] = 'Informe a franquia inteira não negativa.';
      else if (Number(modelo.franquiaDiariaKm) > 2147483647)
        erros['franquiaDiariaKm'] = 'Informe um inteiro até 2147483647.';
      else franquia = Number(modelo.franquiaDiariaKm);
    }
    if (Object.keys(erros).length > 0) { this.falharCampos(erros); return; }
    await this.executarSalvar(async () => {
      const parametros = {
        precoDiario,
        precoKm: modelo.modalidade === 'Livre' ? null : precoKm,
        franquiaDiariaKm: franquia,
      };
      if (this.editandoId()) {
        await this.servico.editar(`/planos/${this.editandoId()}`, parametros, this.etagGrupoOuPlano());
      } else {
        await this.servico.criar('/planos', {
          grupoId: modelo.grupoId, modalidade: modelo.modalidade, ...parametros,
        });
      }
    }, `${this.nomeGrupo(modelo.grupoId)} — ${this.rotuloModalidade(modelo.modalidade)}`);
  }

  voltarVeiculos() {
    if (this.bloquearNavegacaoFoto()) return;
    if (this.editorVeiculo.cadastroConfirmado()) void this.encerrarEditor(`Veículo cadastrado. ${this.editorVeiculo.modelo().placa}`);
    else this.cancelar(true);
  }

  private async encerrarEditor(mensagem: string) {
    this.cancelar();
    this.aviso.set(mensagem);
    afterNextRender(() => this.avisoElemento()?.nativeElement.focus(), { injector: this.injector });
    await this.carregar();
  }

  pedirExclusao(exclusao: Exclusao, evento: Event) {
    if (this.bloquearNavegacaoFoto() || this.exclusao()) return;
    this.origemExclusao = evento.currentTarget as HTMLElement;
    this.exclusao.set(exclusao);
    afterNextRender(() => {
      if (this.exclusao() !== exclusao) return;
      this.dialogoExclusao()?.nativeElement.showModal();
    }, { injector: this.injector });
  }

  async fecharExclusao(confirmada: boolean) {
    const exclusao = this.exclusao();
    const origem = this.origemExclusao;
    this.dialogoExclusao()?.nativeElement.close();
    this.exclusao.set(null);
    this.origemExclusao = undefined;
    if (confirmada && exclusao) await this.executarExclusao(exclusao);
    else origem?.focus();
  }

  conterFoco(evento: KeyboardEvent, cancelar: HTMLButtonElement, confirmar: HTMLButtonElement) {
    if (evento.key !== 'Tab') return;
    if (evento.shiftKey ? evento.target === cancelar : evento.target === confirmar) {
      evento.preventDefault();
      (evento.shiftKey ? confirmar : cancelar).focus();
    }
  }

  dispensarAviso() {
    this.aviso.set('');
    (this.host.nativeElement.querySelector<HTMLElement>('.regiao-tabela') ??
      this.host.nativeElement.querySelector<HTMLElement>('.abas [aria-current="page"]'))?.focus();
  }

  private iniciarMutacao() {
    return this.contextoAtual() ? this.saida.iniciarMutacao() : undefined;
  }

  private async executarExclusao({ caminho, nome }: Exclusao) {
    const liberar = this.iniciarMutacao();
    if (!liberar) return;
    this.excluindo.set(true);
    this.aviso.set('');
    this.erros.set({});
    try {
      const resposta = await this.servico.obter<unknown>(caminho);
      if (!this.contextoAtual()) return;
      await this.servico.excluir(caminho, resposta.etag);
      if (!this.contextoAtual()) return;
      this.aviso.set(`${nome}: cadastro excluído.`);
      afterNextRender(() => this.avisoElemento()?.nativeElement.focus(), { injector: this.injector });
      await this.carregar();
    } catch (erro: unknown) {
      if (this.contextoAtual()) this.falhar(erro);
    } finally {
      this.excluindo.set(false);
      liberar();
    }
  }

  private async executarSalvar(operacao: () => Promise<unknown>, nome: string) {
    const liberar = this.iniciarMutacao();
    if (!liberar) return;
    this.salvandoGrupoOuPlano.set(true);
    this.erros.set({});
    this.aviso.set('');
    try {
      await operacao();
      if (this.contextoAtual()) await this.encerrarEditor(`Cadastro salvo. ${nome}`);
    } catch (erro: unknown) {
      if (this.contextoAtual()) this.falhar(erro);
    } finally {
      this.salvandoGrupoOuPlano.set(false);
      liberar();
    }
  }

  private falhar(erro: unknown) {
    this.falharCampos(CadastrosService.errosDe(erro));
  }

  private falharCampos(erros: Record<string, string>) {
    this.erros.set(erros);
    afterNextRender(() => this.resumo()?.nativeElement.focus(), { injector: this.injector });
  }

  resumoPlanos(grupo: Grupo): string {
    if (grupo.planos.length === 0) return 'Sem planos';
    return grupo.planos.map(plano => this.parametrosPlano(plano)).join('; ');
  }

  parametrosPlano(plano: Plano): string {
    const diaria = `${formatarMoeda(plano.precoDiario)}/dia`;
    if (plano.modalidade === 'Diario') return `${this.rotuloModalidade(plano.modalidade)}: ${diaria} · ${formatarMoeda(plano.precoKm)}/km`;
    if (plano.modalidade === 'Controlado') {
      return `${this.rotuloModalidade(plano.modalidade)}: ${diaria} · ${plano.franquiaDiariaKm} km/dia · ${formatarMoeda(plano.precoKm)}/km excedente`;
    }
    return `${this.rotuloModalidade(plano.modalidade)}: ${diaria}`;
  }

  limparErroCampo(...campos: string[]) {
    if (!campos.some(campo => !!this.erros()[campo])) return;
    this.erros.update(atuais => {
      const restantes = { ...atuais };
      for (const campo of campos) delete restantes[campo];
      return restantes;
    });
  }

  identificarPlano(plano: Plano): string {
    return `${plano.grupoNome} — ${this.rotuloModalidade(plano.modalidade)}`;
  }

  nomeGrupo(grupoId: string): string {
    return this.gruposOpcoes().find(grupo => grupo.id === grupoId)?.nome ?? '—';
  }

  rotuloModalidade(modalidade: Modalidade): string {
    return modalidade === 'Diario' ? 'Diário' : modalidade === 'Controlado' ? 'Controlado' : 'Livre';
  }

  rotuloCombustivel(combustivel: Veiculo['combustivel']): string {
    return combustivel === 'Gas' ? 'Gás' : combustivel === 'Alcool' ? 'Álcool' : combustivel;
  }
}
