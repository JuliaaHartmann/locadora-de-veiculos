import { Component, DestroyRef, ElementRef, Injector, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { LucideCheck, LucidePencil, LucideTrash2, LucideX } from '@lucide/angular';
import { CadastrosService, validarLimites } from '../../compartilhado/http/cadastros.service';
import { SaidaCoordenador } from '../../sessao/saida-coordenador.service';
import { SessaoService } from '../../sessao/sessao.service';
import { EditorVinculos } from './editor-vinculos';

type Aba = 'clientes' | 'condutores';
type TipoCliente = 'PF' | 'PJ';
type Modo = 'lista' | 'cliente' | 'condutor' | 'vinculos';

interface Cliente {
  id: string;
  numeroExibicao: string;
  tipo: TipoCliente;
  nome: string;
  telefone: string;
  email: string | null;
  cpf: string | null;
  rg: string | null;
  cnh: string | null;
  cnpj: string | null;
}

interface Exclusao { caminho: string; entidade: 'cliente' | 'condutor'; nome: string; }

interface Condutor {
  id: string;
  numeroExibicao: string;
  clienteId: string;
  clienteNome: string;
  nome: string;
  email: string | null;
  cpf: string;
  cnh: string;
  validadeCnh: string;
  telefone: string;
}

interface ClienteModelo {
  tipo: TipoCliente; nome: string; cpf: string; rg: string; cnh: string; cnpj: string;
  telefone: string; email: string; estado: string; cidade: string; bairro: string; rua: string; numero: string;
}

interface CondutorModelo {
  clienteId: string; nome: string; email: string; cpf: string; cnh: string; validadeCnh: string; telefone: string;
}

@Component({
  standalone: true,
  imports: [FormField, LucideCheck, LucidePencil, LucideTrash2, LucideX],
  styleUrls: ['../../compartilhado/quadro-operacional.css', './pessoas.component.css'],
  templateUrl: './pessoas.component.html',
})
export class PessoasComponent {
  private consultaAtual = 0;
  private consultaEditor = 0;
  private referenciaEditor = '';
  private retornoEditor = 'pessoas-cadastrar';
  private origemExclusao?: HTMLElement;
  private readonly servico = inject(CadastrosService);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destruicao = inject(DestroyRef);
  private readonly sessao = inject(SessaoService);
  private readonly saida = inject(SaidaCoordenador);
  private readonly contexto = this.sessao.contexto();
  private readonly resumo = viewChild<ElementRef<HTMLElement>>('resumo');
  private readonly avisoElemento = viewChild<ElementRef<HTMLElement>>('avisoElemento');
  private readonly dialogo = viewChild<ElementRef<HTMLDialogElement>>('dialogo');
  readonly exclusao = signal<Exclusao | null>(null);
  readonly faseSaida = this.saida.fase;

  readonly abas: { valor: Aba; rotulo: string }[] = [
    { valor: 'clientes', rotulo: 'Clientes' },
    { valor: 'condutores', rotulo: 'Condutores' },
  ];
  readonly aba = signal<Aba>('clientes');
  readonly modo = signal<Modo>('lista');
  readonly carregando = signal(false);
  readonly salvando = signal(false);
  readonly bloqueado = computed(() => this.salvando() || this.faseSaida() !== 'livre');
  readonly erroConsulta = signal('');
  readonly aviso = signal('');
  readonly erros = signal<Record<string, string>>({});
  readonly pagina = signal(1);
  readonly total = signal(0);
  readonly editandoId = signal<string | null>(null);
  readonly etag = signal('');
  readonly clientes = signal<Cliente[]>([]);
  readonly condutores = signal<Condutor[]>([]);
  readonly clientesOpcoes = signal<Cliente[]>([]);
  readonly clienteOriginal = signal<{ id: string; nome: string } | null>(null);
  readonly clienteOriginalAtivo = computed(() =>
    this.clientesOpcoes().some(x => x.id === this.clienteOriginal()?.id));
  readonly editorVinculos = new EditorVinculos();

  readonly temErros = computed(() => Object.keys(this.erros()).length > 0);
  readonly mensagensErro = computed(() => Object.values(this.erros()));

  readonly clienteModelo = signal<ClienteModelo>({
    tipo: 'PF', nome: '', cpf: '', rg: '', cnh: '', cnpj: '', telefone: '', email: '',
    estado: '', cidade: '', bairro: '', rua: '', numero: '',
  });
  readonly clienteForm = form(this.clienteModelo, caminho => {
    required(caminho.nome, { message: 'Informe o nome.' });
    required(caminho.telefone, { message: 'Informe o telefone.' });
    required(caminho.estado, { message: 'Informe o estado.' });
    required(caminho.cidade, { message: 'Informe a cidade.' });
    required(caminho.bairro, { message: 'Informe o bairro.' });
    required(caminho.rua, { message: 'Informe a rua.' });
    required(caminho.numero, { message: 'Informe o número.' });
  });

  readonly condutorModelo = signal<CondutorModelo>({
    clienteId: '', nome: '', email: '', cpf: '', cnh: '', validadeCnh: '', telefone: '',
  });
  readonly condutorForm = form(this.condutorModelo, caminho => {
    required(caminho.clienteId, { message: 'Selecione o cliente.' });
    required(caminho.nome, { message: 'Informe o nome.' });
    required(caminho.cpf, { message: 'Informe o CPF.' });
    required(caminho.cnh, { message: 'Informe a CNH.' });
    required(caminho.validadeCnh, { message: 'Informe a validade.' });
    required(caminho.telefone, { message: 'Informe o telefone.' });
  });

  constructor() {
    this.destruicao.onDestroy(this.saida.registrar({ estado: () => ({
      rascunhoAlterado: (this.modo() === 'cliente' || this.modo() === 'condutor') &&
        this.snapshotEditor() !== this.referenciaEditor,
      selecaoPendente: this.modo() === 'vinculos' && this.editorVinculos.pendente(),
      operacaoEmCurso: this.salvando(),
    }) }));
    void this.carregar();
  }

  private contextoAtual() {
    return !this.destruicao.destroyed && this.contexto === this.sessao.contexto();
  }

  podeNavegar() {
    return this.faseSaida() === 'livre' && !this.saida.ocupada();
  }

  reautenticar() {
    if (this.contexto !== undefined && this.contextoAtual()) this.sessao.reautenticar(this.contexto);
  }

  private snapshotEditor() {
    const { cpf, cnh, rg, cnpj, ...cliente } = this.clienteModelo();
    const modelo = this.modo() === 'condutor' ? this.condutorModelo() :
      { ...cliente, ...(cliente.tipo === 'PF' ? { cpf, cnh, rg } : { cnpj }) };
    return JSON.stringify(Object.values(modelo).map(valor => valor.trim()));
  }

  private focar(id: string, alternativa = '.regiao-tabela') {
    afterNextRender(() => {
      if (!this.contextoAtual()) return;
      const host = this.host.nativeElement;
      (host.querySelector<HTMLElement>(`#${CSS.escape(id)}:not(:disabled)`) ??
        host.querySelector<HTMLElement>(alternativa))?.focus();
    }, { injector: this.injector });
  }

  private abrirEditor(modo: Exclude<Modo, 'lista'>, retorno: string) {
    ++this.consultaEditor;
    this.aviso.set('');
    this.erros.set({});
    this.retornoEditor = retorno;
    this.modo.set(modo);
    this.referenciaEditor = this.snapshotEditor();
    this.focar('titulo-editor');
  }

  navegarAbas(evento: KeyboardEvent) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(evento.key)) return;
    evento.preventDefault();
    if (this.bloqueado()) return;
    const destino = evento.key === 'Home' ? 'clientes' : evento.key === 'End' ? 'condutores' :
      this.aba() === 'clientes' ? 'condutores' : 'clientes';
    this.trocarAba(destino);
    this.focar('aba-' + destino);
  }

  trocarAba(aba: Aba) {
    if (this.bloqueado() || this.aba() === aba) return;
    this.fecharEditor();
    this.aba.set(aba);
    this.pagina.set(1);
    this.aviso.set('');
    void this.carregar();
  }

  async carregar() {
    ++this.consultaEditor;
    const consulta = ++this.consultaAtual;
    this.carregando.set(true);
    this.erroConsulta.set('');
    try {
      if (this.aba() === 'clientes') {
        const pagina = await this.servico.listar<Cliente>('/clientes', this.pagina());
        if (consulta !== this.consultaAtual || !this.contextoAtual()) return;
        this.clientes.set(pagina.items);
        this.total.set(pagina.total);
      } else {
        const pagina = await this.servico.listar<Condutor>('/condutores', this.pagina());
        if (consulta !== this.consultaAtual || !this.contextoAtual()) return;
        this.condutores.set(pagina.items);
        this.total.set(pagina.total);
      }
      const ultima = Math.max(1, Math.ceil(this.total() / 20));
      if (this.pagina() > ultima) {
        this.pagina.set(ultima);
        await this.carregar();
      }
    } catch {
      if (consulta !== this.consultaAtual || !this.contextoAtual()) return;
      this.erroConsulta.set('Não foi possível consultar os cadastros. Verifique a conexão e tente novamente.');
    } finally {
      if (consulta === this.consultaAtual) this.carregando.set(false);
    }
  }

  async paginar(delta: number) {
    if (this.bloqueado() || this.carregando() || (delta < 0 ? this.pagina() <= 1 : this.pagina() * 20 >= this.total())) return;
    this.pagina.update(x => Math.max(1, x + delta));
    const consulta = this.consultaAtual + 1;
    await this.carregar();
    if (consulta === this.consultaAtual && this.modo() === 'lista')
      this.focar(this.erroConsulta() ? 'pessoas-tentar-consulta' : delta > 0 ? 'pagina-proxima' : 'pagina-anterior');
  }

  async tentarConsulta() {
    if (this.bloqueado() || this.carregando()) return;
    const consulta = this.consultaAtual + 1;
    await this.carregar();
    if (consulta === this.consultaAtual && this.modo() === 'lista')
      this.focar(this.erroConsulta() ? 'pessoas-tentar-consulta' : 'pessoas-cadastrar');
  }

  novoCliente() {
    if (this.bloqueado()) return;
    this.editandoId.set(null);
    this.etag.set('');
    this.erros.set({});
    this.clienteModelo.set({
      tipo: 'PF', nome: '', cpf: '', rg: '', cnh: '', cnpj: '', telefone: '', email: '',
      estado: '', cidade: '', bairro: '', rua: '', numero: '',
    });
    this.abrirEditor('cliente', 'pessoas-cadastrar');
  }

  async editarCliente(id: string) {
    if (this.bloqueado()) return;
    const consulta = ++this.consultaEditor;
    try {
      const resposta = await this.servico.obter<Cliente & { endereco: Record<string, string> }>(`/clientes/${id}`);
      if (!this.editorAtual(consulta)) return;
      const cliente = resposta.dados;
      this.clienteModelo.set({
        tipo: cliente.tipo, nome: cliente.nome, cpf: cliente.cpf ?? '', rg: cliente.rg ?? '',
        cnh: cliente.cnh ?? '', cnpj: cliente.cnpj ?? '', telefone: cliente.telefone,
        email: cliente.email ?? '', estado: cliente.endereco['estado'] ?? '',
        cidade: cliente.endereco['cidade'] ?? '', bairro: cliente.endereco['bairro'] ?? '',
        rua: cliente.endereco['rua'] ?? '', numero: cliente.endereco['numero'] ?? '',
      });
      this.etag.set(resposta.etag);
      this.editandoId.set(id);
      this.erros.set({});
      this.abrirEditor('cliente', 'editar-' + id);
    } catch (erro: unknown) { if (this.editorAtual(consulta)) this.falhar(erro); }
  }

  async novoCondutor(cliente?: Cliente) {
    if (this.bloqueado()) return;
    const consulta = ++this.consultaEditor;
    try {
      const opcoes = await this.servico.listarOpcoes<Cliente>('/clientes');
      if (!this.editorAtual(consulta)) return;
      this.clientesOpcoes.set(opcoes);
    } catch (erro: unknown) {
      if (this.editorAtual(consulta)) this.falhar(erro);
      return;
    }
    this.clienteOriginal.set(null);
    this.editandoId.set(null);
    this.etag.set('');
    this.erros.set({});
    this.condutorModelo.set({
      clienteId: cliente?.id ?? '', nome: cliente?.nome ?? '', email: cliente?.email ?? '',
      cpf: cliente?.cpf ?? '', cnh: cliente?.cnh ?? '', validadeCnh: '', telefone: cliente?.telefone ?? '',
    });
    this.abrirEditor('condutor', cliente ? 'usar-' + cliente.id : 'pessoas-cadastrar');
  }

  async editarCondutor(id: string) {
    if (this.bloqueado()) return;
    const consulta = ++this.consultaEditor;
    try {
      const [resposta, opcoes] = await Promise.all([
        this.servico.obter<Condutor>(`/condutores/${id}`),
        this.servico.listarOpcoes<Cliente>('/clientes'),
      ]);
      if (!this.editorAtual(consulta)) return;
      this.clientesOpcoes.set(opcoes);
      const condutor = resposta.dados;
      this.clienteOriginal.set({ id: condutor.clienteId, nome: condutor.clienteNome });
      this.condutorModelo.set({
        clienteId: condutor.clienteId, nome: condutor.nome, email: condutor.email ?? '',
        cpf: condutor.cpf, cnh: condutor.cnh, validadeCnh: condutor.validadeCnh,
        telefone: condutor.telefone,
      });
      this.etag.set(resposta.etag);
      this.editandoId.set(id);
      this.erros.set({});
      this.abrirEditor('condutor', 'editar-' + id);
    } catch (erro: unknown) { if (this.editorAtual(consulta)) this.falhar(erro); }
  }

  usarComoCondutor(cliente: Cliente) {
    return this.novoCondutor(cliente);
  }

  async abrirVinculos(cliente: Cliente) {
    if (this.bloqueado()) return;
    const consulta = ++this.consultaEditor;
    const atual = () => this.editorAtual(consulta);
    try {
      await this.editorVinculos.carregar(cliente, atual);
      if (atual()) this.abrirEditor('vinculos', 'vinculos-' + cliente.id);
    } catch (erro: unknown) { if (atual()) this.falhar(erro); }
  }

  private editorAtual(consulta: number) {
    return consulta === this.consultaEditor && this.contextoAtual() && !this.bloqueado() && !this.exclusao();
  }

  alternarVinculo(id: string, evento: Event) {
    if (this.bloqueado()) return;
    this.editorVinculos.alternar(id, (evento.target as HTMLInputElement).checked);
  }

  private validarCliente(modelo: ClienteModelo) {
    const erros = validarLimites({ nome: modelo.nome, telefone: modelo.telefone, email: modelo.email,
      'endereco.estado': modelo.estado, 'endereco.cidade': modelo.cidade,
      'endereco.bairro': modelo.bairro, 'endereco.rua': modelo.rua, 'endereco.numero': modelo.numero,
      ...(modelo.tipo === 'PF' ? { rg: modelo.rg, cnh: modelo.cnh, cpf: modelo.cpf.replace(/\D/g, '') }
        : { cnpj: modelo.cnpj.replace(/\D/g, '') }) },
    { nome: 200, telefone: 32, email: 254, rg: 32, cnh: 32, cpf: 11, cnpj: 14,
      'endereco.estado': 100, 'endereco.cidade': 200, 'endereco.bairro': 200, 'endereco.rua': 200, 'endereco.numero': 40 });
    if (!modelo.nome.trim()) erros['nome'] = 'Informe o nome.';
    if (!modelo.telefone.trim()) erros['telefone'] = 'Informe o telefone.';
    if (!modelo.estado.trim()) erros['endereco.estado'] = 'Informe o estado.';
    if (!modelo.cidade.trim()) erros['endereco.cidade'] = 'Informe a cidade.';
    if (!modelo.bairro.trim()) erros['endereco.bairro'] = 'Informe o bairro.';
    if (!modelo.rua.trim()) erros['endereco.rua'] = 'Informe a rua.';
    if (!modelo.numero.trim()) erros['endereco.numero'] = 'Informe o número.';
    if (modelo.tipo === 'PF') {
      if (!modelo.cpf.trim()) erros['cpf'] = 'Informe o CPF.';
      if (!modelo.rg.trim()) erros['rg'] = 'Informe o RG.';
      if (!modelo.cnh.trim()) erros['cnh'] = 'Informe a CNH.';
    } else if (!modelo.cnpj.trim()) {
      erros['cnpj'] = 'Informe o CNPJ.';
    }
    if (modelo.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(modelo.email.trim()))
      erros['email'] = 'Informe um e-mail válido.';
    return erros;
  }

  async salvarCliente() {
    if (this.bloqueado() || this.modo() !== 'cliente') return;
    const modelo = this.clienteModelo();
    const erros = this.validarCliente(modelo);
    if (Object.keys(erros).length > 0) { this.falharCampos(erros); return; }
    const corpo = {
      tipo: modelo.tipo,
      nome: modelo.nome,
      cpf: modelo.tipo === 'PF' ? modelo.cpf : null,
      rg: modelo.tipo === 'PF' ? modelo.rg : null,
      cnh: modelo.tipo === 'PF' ? modelo.cnh : null,
      cnpj: modelo.tipo === 'PJ' ? modelo.cnpj : null,
      telefone: modelo.telefone,
      email: modelo.email.trim() || null,
      endereco: {
        estado: modelo.estado, cidade: modelo.cidade, bairro: modelo.bairro,
        rua: modelo.rua, numero: modelo.numero,
      },
    };
    await this.executarSalvar(async () => {
      if (this.editandoId()) {
        await this.servico.editar(`/clientes/${this.editandoId()}`, corpo, this.etag());
      } else {
        await this.servico.criar('/clientes', corpo);
      }
    }, modelo.nome);
  }

  private validarCondutor(modelo: CondutorModelo) {
    const erros = validarLimites({ ...modelo, cpf: modelo.cpf.replace(/\D/g, '') },
      { nome: 200, email: 254, cpf: 11, cnh: 32, telefone: 32 });
    if (!modelo.clienteId) erros['clienteId'] = 'Selecione o cliente.';
    if (!modelo.nome.trim()) erros['nome'] = 'Informe o nome.';
    if (modelo.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(modelo.email.trim()))
      erros['email'] = 'Informe um e-mail válido.';
    if (!modelo.cpf.trim()) erros['cpf'] = 'Informe o CPF.';
    if (!modelo.cnh.trim()) erros['cnh'] = 'Informe a CNH.';
    if (!modelo.validadeCnh) erros['validadeCnh'] = 'Informe a validade.';
    if (!modelo.telefone.trim()) erros['telefone'] = 'Informe o telefone.';
    return erros;
  }

  async salvarCondutor() {
    if (this.bloqueado() || this.modo() !== 'condutor') return;
    const modelo = this.condutorModelo();
    const erros = this.validarCondutor(modelo);
    if (Object.keys(erros).length > 0) { this.falharCampos(erros); return; }
    const corpo = { ...modelo, email: modelo.email.trim() || null };
    await this.executarSalvar(async () => {
      if (this.editandoId()) {
        await this.servico.editar(`/condutores/${this.editandoId()}`, corpo, this.etag());
      } else {
        await this.servico.criar('/condutores', corpo);
      }
    }, modelo.nome);
  }

  async salvarVinculos() {
    if (this.bloqueado() || this.modo() !== 'vinculos') return;
    const liberar = this.iniciarMutacao();
    if (!liberar) return;
    this.salvando.set(true);
    this.erros.set({});
    this.aviso.set('');
    try {
      const resultado = await this.editorVinculos.salvar(() => this.contextoAtual());
      if (!resultado || !this.contextoAtual()) return;
      if ('erros' in resultado) {
        this.falharCampos(resultado.erros);
      } else {
        this.fecharEditor();
        this.anunciar(resultado.aviso);
      }
    } finally {
      this.salvando.set(false);
      liberar();
    }
  }

  pedirExclusao(entidade: Exclusao['entidade'], registro: Cliente | Condutor, evento: Event) {
    if (this.bloqueado() || this.exclusao()) return;
    ++this.consultaEditor;
    this.origemExclusao = evento.currentTarget as HTMLElement;
    const exclusao = { entidade, nome: registro.nome,
      caminho: `/${entidade === 'cliente' ? 'clientes' : 'condutores'}/${registro.id}` };
    this.exclusao.set(exclusao);
    afterNextRender(() => {
      if (this.contextoAtual() && this.exclusao() === exclusao) this.dialogo()?.nativeElement.showModal();
    }, { injector: this.injector });
  }

  async fecharExclusao(confirmada: boolean) {
    const exclusao = this.exclusao();
    const origem = this.origemExclusao;
    this.dialogo()?.nativeElement.close();
    this.exclusao.set(null);
    this.origemExclusao = undefined;
    if (confirmada && exclusao) await this.executarExclusao(exclusao);
    else origem?.focus();
  }

  conterFoco(evento: KeyboardEvent, cancelar: HTMLButtonElement, excluir: HTMLButtonElement) {
    if (evento.key === 'Tab' && (evento.shiftKey ? evento.target === cancelar : evento.target === excluir)) {
      evento.preventDefault();
      (evento.shiftKey ? excluir : cancelar).focus();
    }
  }

  cancelar() {
    if (this.bloqueado()) return;
    this.fecharEditor();
    this.focar(this.retornoEditor);
  }

  private fecharEditor() {
    ++this.consultaEditor;
    this.modo.set('lista');
    this.editandoId.set(null);
    this.erros.set({});
  }

  documentos(cliente: Cliente): string[] {
    if (cliente.tipo === 'PF') return [`CPF ${this.formatarDocumento(cliente.cpf)}`, `RG ${cliente.rg ?? '—'}`, `CNH ${cliente.cnh ?? '—'}`];
    return [`CNPJ ${this.formatarDocumento(cliente.cnpj)}`];
  }

  formatarDocumento(valor: string | null) {
    return (valor ?? '—')
      .replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4')
      .replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
  }

  formatarTelefone(valor: string) {
    if (!/^[\d().\s-]+$/.test(valor)) return valor;
    const digitos = valor.replace(/\D/g, '');
    if (digitos.length < 8 || digitos.length > 11) return valor;
    const ddd = digitos.length >= 10 ? `(${digitos.slice(0, 2)}) ` : '';
    const numero = ddd ? digitos.slice(2) : digitos;
    return `${ddd}${numero.slice(0, -4)}-${numero.slice(-4)}`;
  }

  private iniciarMutacao() {
    return this.contextoAtual() ? this.saida.iniciarMutacao() : undefined;
  }

  limparErro(...campos: string[]) {
    const erros = { ...this.erros() };
    for (const campo of campos) delete erros[campo];
    this.erros.set(erros);
  }

  descricaoErro(campo: string, id: string) {
    return this.erros()[campo] ? `${id}-erro resumo-pessoas` : null;
  }

  corrigirCampo(evento: Event) {
    const controle = evento.target as HTMLInputElement | HTMLSelectElement;
    const campo = controle.id.split('-')[1];
    if (!campo || campo === 'tipo') return;
    const chave = ['estado', 'cidade', 'bairro', 'rua', 'numero'].includes(campo) ? `endereco.${campo}` :
      campo === 'cliente' ? 'clienteId' : campo === 'validade' ? 'validadeCnh' : campo;
    if (!this.erros()[chave]) return;
    const condutor = this.modo() === 'condutor';
    const propriedade = chave.replace('endereco.', '');
    const errosLocais = condutor ?
      this.validarCondutor({ ...this.condutorModelo(), [propriedade]: controle.value }) :
      this.validarCliente({ ...this.clienteModelo(), [propriedade]: controle.value });
    if (errosLocais[chave]) this.erros.update(erros => ({ ...erros, [chave]: errosLocais[chave] }));
    else this.limparErro(chave);
  }

  dispensarAviso() {
    this.aviso.set('');
    this.focar('pessoas-cadastrar');
  }

  private anunciar(texto: string) {
    this.aviso.set(texto);
    afterNextRender(() => {
      if (this.contextoAtual()) this.avisoElemento()?.nativeElement.focus();
    }, { injector: this.injector });
  }

  private async executarExclusao({ caminho, nome }: Exclusao) {
    const liberar = this.iniciarMutacao();
    if (!liberar) return;
    this.salvando.set(true);
    this.aviso.set('');
    this.erros.set({});
    try {
      const resposta = await this.servico.obter<unknown>(caminho);
      if (!this.contextoAtual()) return;
      await this.servico.excluir(caminho, resposta.etag);
      if (!this.contextoAtual()) return;
      this.anunciar(`${nome}: cadastro excluído.`);
      await this.carregar();
    } catch (erro: unknown) {
      if (this.contextoAtual()) this.falhar(erro);
    } finally {
      this.salvando.set(false);
      liberar();
    }
  }

  private async executarSalvar(operacao: () => Promise<unknown>, nome: string) {
    const liberar = this.iniciarMutacao();
    if (!liberar) return;
    this.salvando.set(true);
    this.erros.set({});
    this.aviso.set('');
    try {
      await operacao();
      if (!this.contextoAtual()) return;
      this.fecharEditor();
      this.anunciar(`Cadastro salvo: ${nome}.`);
      await this.carregar();
    } catch (erro: unknown) {
      if (this.contextoAtual()) this.falhar(erro);
    } finally {
      this.salvando.set(false);
      liberar();
    }
  }

  private falhar(erro: unknown) {
    this.falharCampos(CadastrosService.errosDe(erro));
  }

  private falharCampos(erros: Record<string, string>) {
    this.erros.set(erros);
    afterNextRender(() => {
      if (this.contextoAtual()) this.resumo()?.nativeElement.focus();
    }, { injector: this.injector });
  }
}
