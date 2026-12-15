import { HttpErrorResponse } from '@angular/common/http';
import { inject, signal, type WritableSignal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { CadastrosService, decimalDoFormulario, validarLimites } from '../../compartilhado/http/cadastros.service';
import { SessaoService } from '../../sessao/sessao.service';

type Combustivel = 'Gasolina' | 'Gas' | 'Diesel' | 'Alcool';

export interface Veiculo {
  id: string;
  numeroExibicao: string;
  grupoId: string;
  grupoNome: string;
  placa: string;
  marca: string;
  modelo: string;
  cor: string;
  ano: number;
  combustivel: Combustivel;
  capacidadeLitros: string;
}

interface VeiculoModelo {
  grupoId: string; placa: string; marca: string; modelo: string; cor: string;
  ano: string; combustivel: Combustivel; capacidadeLitros: string;
}

interface TelaEditorVeiculo {
  readonly aviso: WritableSignal<string>;
  readonly erros: WritableSignal<Record<string, string>>;
  contextoAtual(): boolean;
  bloqueada(): boolean;
  iniciarMutacao(): (() => void) | undefined;
  falharCampos(erros: Record<string, string>): void;
  concluir(mensagem: string): Promise<void>;
  focarFoto(alvo: 'titulo' | 'erro'): void;
  limparEntradaFoto(): void;
}

export class EditorVeiculo {
  private readonly servico = inject(CadastrosService);
  private readonly sessao = inject(SessaoService);
  private geracaoFoto = 0;
  private leituraFoto = 0;
  private readonly versao = signal('');
  private readonly identificador = signal<string | null>(null);
  readonly etag = this.versao.asReadonly();
  readonly id = this.identificador.asReadonly();
  readonly salvando = signal(false);
  readonly arquivoFoto = signal<File | null>(null);
  readonly fotoUrl = signal('');
  readonly estadoFoto = signal<'ausente' | 'carregando' | 'ativa' | 'indisponivel'>('ausente');
  readonly fotoConhecida = signal(false);
  readonly avisoFoto = signal('');
  readonly erroFoto = signal('');
  readonly erroArquivoFoto = signal(false);
  readonly versaoFotoVencida = signal(false);
  readonly operacaoFoto = signal('');
  readonly cadastroConfirmado = signal(false);
  readonly descricaoFoto = signal('Foto do veículo');

  readonly modelo = signal<VeiculoModelo>({
    grupoId: '', placa: '', marca: '', modelo: '', cor: '', ano: '',
    combustivel: 'Gasolina', capacidadeLitros: '',
  });
  readonly formulario = form(this.modelo, caminho => {
    required(caminho.grupoId, { message: 'Selecione o grupo.' });
    required(caminho.placa, { message: 'Informe a placa.' });
    required(caminho.marca, { message: 'Informe a marca.' });
    required(caminho.modelo, { message: 'Informe o modelo.' });
    required(caminho.cor, { message: 'Informe a cor.' });
    required(caminho.ano, { message: 'Informe o ano.' });
    required(caminho.capacidadeLitros, { message: 'Informe a capacidade.' });
  });

  constructor(private readonly tela: TelaEditorVeiculo) {}

  novo(grupoId: string) {
    this.identificador.set(null);
    this.versao.set('');
    this.modelo.set({
      grupoId, placa: '', marca: '', modelo: '', cor: '', ano: '',
      combustivel: 'Gasolina', capacidadeLitros: '',
    });
  }

  editar(veiculo: Veiculo, id: string, etag: string) {
    this.modelo.set({
      grupoId: veiculo.grupoId,
      placa: veiculo.placa,
      marca: veiculo.marca,
      modelo: veiculo.modelo,
      cor: veiculo.cor,
      ano: veiculo.ano.toString(),
      combustivel: veiculo.combustivel,
      capacidadeLitros: veiculo.capacidadeLitros,
    });
    this.versao.set(etag);
    this.identificador.set(id);
    this.descricaoFoto.set(`Foto do veículo ${veiculo.placa}`);
  }

  cancelar() {
    this.limparFoto();
    this.identificador.set(null);
  }

  async salvar() {
    if (this.tela.bloqueada() || this.cadastroConfirmado()) return;
    const modelo = this.modelo();
    const erros = validarLimites({ ...modelo, placa: modelo.placa.replace(/[^\p{L}\p{Nd}]/gu, '') },
      { placa: 16, marca: 200, modelo: 200, cor: 100 });
    if (!modelo.grupoId) erros['grupoId'] = 'Selecione o grupo.';
    if (!modelo.placa.trim()) erros['placa'] = 'Informe a placa.';
    if (!modelo.marca.trim()) erros['marca'] = 'Informe a marca.';
    if (!modelo.modelo.trim()) erros['modelo'] = 'Informe o modelo.';
    if (!modelo.cor.trim()) erros['cor'] = 'Informe a cor.';
    if (!/^\d+$/.test(modelo.ano)) erros['ano'] = 'Informe o ano como inteiro não negativo.';
    else if (Number(modelo.ano) > 2147483647) erros['ano'] = 'Informe um inteiro até 2147483647.';
    const capacidade = decimalDoFormulario(modelo.capacidadeLitros);
    if (!capacidade) erros['capacidadeLitros'] = 'Informe a capacidade.';
    else if (!/^\d{1,9}(\.\d{1,3})?$/.test(capacidade) || Number(capacidade) <= 0)
      erros['capacidadeLitros'] = 'Informe capacidade positiva com até 3 casas.';
    if (Object.keys(erros).length > 0) { this.tela.falharCampos(erros); return; }
    const corpo = {
      grupoId: modelo.grupoId,
      placa: modelo.placa,
      marca: modelo.marca,
      modelo: modelo.modelo,
      cor: modelo.cor,
      ano: Number(modelo.ano),
      combustivel: modelo.combustivel,
      capacidadeLitros: capacidade,
    };
    const id = this.id();
    const liberar = this.tela.iniciarMutacao();
    if (!liberar) return;
    const foto = this.arquivoFoto();
    const operacao = this.geracaoFoto;
    this.salvando.set(true);
    this.tela.erros.set({});
    this.tela.aviso.set('');
    try {
      if (id) {
        await this.servico.editar(`/veiculos/${id}`, corpo, this.etag());
        if (this.tela.contextoAtual()) await this.tela.concluir(`Cadastro salvo. ${modelo.placa}`);
        return;
      }
      const resposta = await this.servico.criar<Veiculo>('/veiculos', corpo);
      if (operacao !== this.geracaoFoto || !this.tela.contextoAtual()) return;
      if (foto && resposta.status !== 201) {
        this.tela.falharCampos({ geral: 'Não foi possível confirmar o cadastro. A foto não foi enviada. Consulte a lista antes de tentar novamente.' });
        return;
      }
      if (!foto) {
        await this.tela.concluir(`Veículo cadastrado sem foto. ${resposta.dados?.placa || modelo.placa}`);
        return;
      }
      this.cadastroConfirmado.set(true);
      this.identificador.set(resposta.dados?.id || null);
      this.versao.set(resposta.etag);
      this.descricaoFoto.set(`Foto do veículo ${resposta.dados?.placa || modelo.placa}`);
      this.tela.aviso.set('Veículo cadastrado.');
      if (!this.id() || !this.etag()) {
        this.falharFoto('O veículo foi cadastrado, mas faltam dados para enviar a foto. Consulte o mesmo veículo na lista antes de tentar novamente.');
        return;
      }
      await this.mutarFoto(false, foto);
    } catch (erro: unknown) {
      if ((id || operacao === this.geracaoFoto) && this.tela.contextoAtual()) {
        const errosCadastro = CadastrosService.errosDe(erro);
        if (!id && foto) errosCadastro['foto'] = 'A foto não foi enviada. Consulte a lista se o cadastro não puder ser confirmado.';
        this.tela.falharCampos(errosCadastro);
      }
    } finally {
      this.salvando.set(false);
      liberar();
    }
  }

  selecionarFoto(evento: Event) {
    this.arquivoFoto.set((evento.target as HTMLInputElement).files?.[0] ?? null);
    this.erroFoto.set('');
    this.erroArquivoFoto.set(false);
    this.avisoFoto.set('');
  }

  async carregarFoto(id: string) {
    const geracao = this.geracaoFoto;
    const leitura = ++this.leituraFoto;
    const atual = () => geracao === this.geracaoFoto && leitura === this.leituraFoto && this.tela.contextoAtual() && this.sessao.autenticada();
    this.estadoFoto.set('carregando');
    try {
      const blob = await this.servico.lerFoto(id);
      if (!atual()) return;
      this.trocarUrlFoto(URL.createObjectURL(blob));
      this.fotoConhecida.set(true);
      this.estadoFoto.set('ativa');
    } catch (erro) {
      if (!atual()) return;
      if (erro instanceof HttpErrorResponse && erro.status === 404) {
        this.trocarUrlFoto('');
        this.fotoConhecida.set(false);
        this.estadoFoto.set('ausente');
      } else {
        if (!this.fotoUrl()) this.estadoFoto.set('indisponivel');
        if (erro instanceof HttpErrorResponse && erro.status === 503 && erro.error instanceof Blob) {
          try {
            const problema = JSON.parse(await erro.error.text());
            if (atual() && problema.code === 'foto_indisponivel') this.fotoConhecida.set(true);
          } catch { /* Indisponibilidade não é ausência de foto. */ }
        }
      }
    }
  }

  enviarFoto() { return this.executarFoto(false); }
  removerFoto() { return this.executarFoto(true); }

  private async executarFoto(remover: boolean) {
    if (this.tela.bloqueada() || (!remover && this.estadoFoto() === 'carregando')) return;
    const liberar = this.tela.iniciarMutacao();
    if (!liberar) return;
    try {
      await this.mutarFoto(remover, remover ? null : this.arquivoFoto());
    } finally { liberar(); }
  }

  private async mutarFoto(remover: boolean, arquivo: File | null) {
    const id = this.id(), versao = this.etag();
    const geracao = this.geracaoFoto;
    if (!id || !versao || this.versaoFotoVencida() || this.operacaoFoto() || (!remover && !arquivo)) return;
    this.erroFoto.set('');
    this.erroArquivoFoto.set(false);
    this.avisoFoto.set('');
    const parcial = this.cadastroConfirmado() ? 'O veículo foi cadastrado. ' : '';
    if (arquivo && (!arquivo.size || arquivo.size >= 5 * 1024 * 1024)) {
      this.falharFoto(`${parcial}Selecione um JPEG ou PNG estático dentro dos limites informados.`, true);
      return;
    }
    this.operacaoFoto.set(remover ? 'Removendo foto…' : 'Enviando foto…');
    try {
      const resposta = remover ? await this.servico.removerFoto(id, versao) : await this.servico.enviarFoto(id, versao, arquivo!);
      if (geracao !== this.geracaoFoto || !this.tela.contextoAtual()) return;
      this.versao.set(resposta.etag);
      this.arquivoFoto.set(null);
      this.tela.limparEntradaFoto();
      if (this.cadastroConfirmado()) {
        await this.tela.concluir(`Veículo cadastrado e foto salva. ${this.modelo().placa}`);
      } else {
        const substituiu = this.fotoConhecida();
        this.leituraFoto++;
        this.trocarUrlFoto('');
        this.fotoConhecida.set(!remover);
        this.estadoFoto.set('ausente');
        this.avisoFoto.set(remover ? 'Foto removida.' : substituiu ? 'Foto substituída.' : 'Foto adicionada.');
        this.tela.focarFoto('titulo');
        if (!remover) void this.carregarFoto(id);
      }
    } catch (erro) {
      if (geracao !== this.geracaoFoto || !this.tela.contextoAtual()) return;
      const http = erro instanceof HttpErrorResponse ? erro : null;
      if (http?.status === 412 || http?.status === 428) {
        this.versaoFotoVencida.set(true);
        this.falharFoto(`${parcial}O veículo mudou. Consulte o cadastro na lista antes de tentar novamente.`);
      } else if (!http || http.status === 0 || (http.status >= 500 &&
          !['foto_nao_gravada', 'foto_processamento_indisponivel'].includes(http.error?.code))) {
        this.falharFoto(`${parcial}Não foi possível confirmar ${remover ? 'a remoção' : 'o envio'} da foto. Confira a foto atual antes de tentar novamente.`);
        await this.carregarFoto(id);
      } else {
        const mensagens = CadastrosService.errosDe(erro);
        const campo = mensagens['arquivo'] || (http.status === 413 ? 'O envio completo da foto deve ter até 5 MiB.' : '');
        const mensagem = campo || http.error?.detail || Object.values(mensagens)[0];
        this.falharFoto(`${parcial}${mensagem}${parcial && !remover ? ' Tente novamente apenas o envio da foto.' : ''}`, !!campo);
      }
    } finally { if (geracao === this.geracaoFoto) this.operacaoFoto.set(''); }
  }

  private falharFoto(mensagem: string, arquivo = false) {
    this.erroFoto.set(mensagem);
    this.erroArquivoFoto.set(arquivo);
    this.tela.focarFoto('erro');
  }

  private trocarUrlFoto(url: string) {
    const anterior = this.fotoUrl();
    if (anterior) URL.revokeObjectURL(anterior);
    this.fotoUrl.set(url);
  }

  limparFoto() {
    this.geracaoFoto++;
    this.leituraFoto++;
    this.trocarUrlFoto('');
    this.arquivoFoto.set(null);
    this.estadoFoto.set('ausente');
    this.fotoConhecida.set(false);
    this.avisoFoto.set('');
    this.erroFoto.set('');
    this.erroArquivoFoto.set(false);
    this.versaoFotoVencida.set(false);
    this.operacaoFoto.set('');
    this.cadastroConfirmado.set(false);
  }
}
