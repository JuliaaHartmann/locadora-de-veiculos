import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { CadastrosService } from '../../compartilhado/http/cadastros.service';
import { FrotaComponent } from './frota.component';
import { signal } from '@angular/core';
import { SessaoService } from '../../sessao/sessao.service';
import { SaidaCoordenador } from '../../sessao/saida-coordenador.service';

describe('Frota F2', () => {
  const listar = vi.fn();
  const obter = vi.fn();
  const criar = vi.fn();
  const editar = vi.fn();
  const excluir = vi.fn();
  const revogar = vi.fn();
  const faseSaida = signal<'livre' | 'incerta'>('livre');
  const contexto = Symbol();
  const grupo = { id: 'g1', nome: 'Grupo', planos: [] };
  beforeEach(() => {
    listar.mockReset().mockResolvedValue({ items: [], page: 1, pageSize: 20, total: 0 });
    obter.mockReset();
    criar.mockReset().mockResolvedValue({});
    editar.mockReset().mockResolvedValue({});
    excluir.mockReset().mockResolvedValue(undefined);
    revogar.mockReset().mockResolvedValue(undefined);
    faseSaida.set('livre');
    TestBed.configureTestingModule({
      providers: [{ provide: CadastrosService, useValue: {
        listar, obter, criar, editar, excluir, lerFoto: async () => { throw new HttpErrorResponse({ status: 404 }); },
        listarOpcoes: async () => [grupo],
      } }, { provide: SessaoService, useValue: { autenticada: signal(true), contexto: () => contexto, faseSaida, revogar } }],
    });
  });

  it('mostra vazio, falha com tentar novamente e recupera a consulta', async () => {
    const fixture = TestBed.createComponent(FrotaComponent);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Nenhum registro encontrado.');
    listar.mockRejectedValueOnce(new Error('Indisponível'));
    await fixture.componentInstance.carregar();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Tentar novamente');
    expect(fixture.nativeElement.textContent).not.toContain('Nenhum registro encontrado.');
    await fixture.componentInstance.carregar();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nenhum registro encontrado.');
  });

  it.each(['Diario', 'Controlado', 'Livre'] as const)('solicita somente parâmetros de %s', async modalidade => {
    const fixture = TestBed.createComponent(FrotaComponent);
    await fixture.whenStable();
    fixture.componentInstance.aba.set('planos');
    fixture.componentInstance.novo();
    fixture.componentInstance.planoModelo.update(x => ({ ...x, modalidade }));
    fixture.detectChanges();
    expect(!!fixture.nativeElement.querySelector('#plano-km')).toBe(modalidade !== 'Livre');
    expect(!!fixture.nativeElement.querySelector('#plano-franquia')).toBe(modalidade === 'Controlado');
    expect(fixture.nativeElement.querySelector('#plano-diario')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('input[type=file]')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Relógio sintético');
  });

  it('preenche edição de plano e mantém grupo/modalidade', async () => {
    const fixture = TestBed.createComponent(FrotaComponent);
    await fixture.whenStable();
    fixture.componentInstance.aba.set('planos');
    obter.mockResolvedValueOnce({ dados: {
      id: 'p1', grupoId: 'g1', grupoNome: 'Grupo', modalidade: 'Controlado',
      precoDiario: '100', precoKm: '2.5', franquiaDiariaKm: 200,
    }, etag: 'versao' });
    await fixture.componentInstance.editarPlano('p1');
    fixture.detectChanges();
    expect(fixture.componentInstance.planoModelo().franquiaDiariaKm).toBe('200');
    expect(fixture.nativeElement.querySelector('#plano-km').value).toBe('2.5');
    expect(fixture.nativeElement.querySelector('select#plano-grupo')).toBeNull();
    expect(fixture.nativeElement.querySelector('select#plano-modalidade')).toBeNull();
    await fixture.componentInstance.salvarPlano();
    expect(editar).toHaveBeenCalledWith('/planos/p1',
      { precoDiario: '100', precoKm: '2.5', franquiaDiariaKm: 200 }, 'versao');
  });

  it('associa erro obrigatório, preserva dados e foca resumo', async () => {
    const fixture = TestBed.createComponent(FrotaComponent);
    await fixture.whenStable();
    fixture.componentInstance.novo();
    fixture.detectChanges();
    await fixture.componentInstance.salvarGrupo();
    fixture.detectChanges();
    expect(criar).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('#grupo-nome').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('#resumo-frota'));
  });

  it('preenche todos os campos de veículo, aplica filtro e agrupa apenas a página', async () => {
    const fixture = TestBed.createComponent(FrotaComponent);
    await fixture.whenStable();
    fixture.componentInstance.aba.set('veiculos');
    const veiculo = { id: 'v1', grupoId: 'g1', grupoNome: 'Grupo', placa: 'FIC1A23', marca: 'Marca',
      modelo: 'Modelo', cor: 'Azul', ano: 2020, combustivel: 'Gasolina', capacidadeLitros: '50.5' };
    obter.mockResolvedValueOnce({ dados: veiculo, etag: 'v' });
    await fixture.componentInstance.editarVeiculo('v1');
    fixture.detectChanges();
    for (const [id, valor] of Object.entries({ placa: 'FIC1A23', marca: 'Marca', modelo: 'Modelo',
      cor: 'Azul', ano: '2020', capacidade: '50.5' }))
      expect(fixture.nativeElement.querySelector(`#veiculo-${id}`).value).toBe(valor);
    fixture.componentInstance.cancelar();
    fixture.componentInstance.filtroGrupo.set('g1');
    listar.mockResolvedValueOnce({ items: [veiculo], page: 1, pageSize: 20, total: 30 });
    await fixture.componentInstance.carregar();
    fixture.componentInstance.agrupar.set(true);
    fixture.detectChanges();
    expect(listar).toHaveBeenLastCalledWith('/veiculos', 1, 20, { grupoId: 'g1' });
    expect(fixture.componentInstance.veiculosAgrupados()[0].itens.length).toBe(1);
    expect(fixture.nativeElement.querySelector('th[scope=rowgroup]').textContent).toContain('Grupo');
    expect(fixture.nativeElement.textContent).toContain('30 registros');
  });

  it('exclui somente após confirmação, com a versão lida, e atualiza a listagem', async () => {
    const fixture = TestBed.createComponent(FrotaComponent);
    await fixture.whenStable();
    const sut = fixture.componentInstance;
    const dialogo: HTMLDialogElement = fixture.nativeElement.querySelector('dialog');
    Object.assign(dialogo, { showModal: vi.fn(), close: vi.fn() });
    const confirmar = () => sut.pedirExclusao({ caminho: '/grupos/g1', entidade: 'grupo', nome: grupo.nome },
      { currentTarget: fixture.nativeElement.querySelector('main button') } as Event);
    confirmar();
    fixture.detectChanges();
    expect(dialogo.textContent).toContain('O histórico será preservado.');
    sut.fecharExclusao(false);
    expect(obter).not.toHaveBeenCalled();
    expect(excluir).not.toHaveBeenCalled();
    obter.mockResolvedValueOnce({ dados: grupo, etag: 'v1' });
    confirmar();
    await sut.fecharExclusao(true);
    expect(excluir).toHaveBeenCalledWith('/grupos/g1', 'v1');
    expect(sut.aviso()).toContain('Grupo: cadastro excluído.');
  });

  it('o coordenador preserva o grupo alterado ao cancelar e impede Sair durante o envio', async () => {
    const fixture = TestBed.createComponent(FrotaComponent);
    await fixture.whenStable();
    const sut = fixture.componentInstance;
    const saida = TestBed.inject(SaidaCoordenador);
    sut.novo();
    sut.grupoModelo.set({ nome: 'Alteração de teste' });
    const confirmar = vi.fn().mockResolvedValue(false);
    await saida.solicitar(() => true, confirmar);
    expect(confirmar).toHaveBeenCalledWith(expect.stringContaining('alterações não salvas'));
    expect(sut.grupoModelo().nome).toBe('Alteração de teste');
    expect(revogar).not.toHaveBeenCalled();

    let concluir!: () => void;
    criar.mockImplementationOnce(() => new Promise<void>(resolve => concluir = resolve));
    const gravacao = sut.salvarGrupo();
    expect(saida.ocupada()).toBe(true);
    await saida.solicitar(() => true, confirmar);
    expect(confirmar).toHaveBeenCalledTimes(1);
    expect(revogar).not.toHaveBeenCalled();
    concluir();
    await gravacao;
    expect(saida.ocupada()).toBe(false);

    sut.novo();
    sut.grupoModelo.set({ nome: 'Outra alteração' });
    faseSaida.set('incerta');
    await sut.salvarGrupo();
    expect(criar).toHaveBeenCalledTimes(1);
    expect(sut.grupoModelo().nome).toBe('Outra alteração');
  });

  it('informa o vínculo impeditivo antes de abrir a edição do veículo', async () => {
    const fixture = TestBed.createComponent(FrotaComponent);
    await fixture.whenStable();
    const mensagem = 'Este veículo está vinculado a um aluguel em aberto e não pode ser editado.';
    obter.mockRejectedValueOnce(new HttpErrorResponse({ status: 409, error: { detail: mensagem } }));
    await fixture.componentInstance.editarVeiculo('v1');
    fixture.detectChanges();
    expect(obter).toHaveBeenCalledWith('/veiculos/v1?paraEdicao=true');
    expect(fixture.componentInstance.editando()).toBe(false);
    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('#resumo-frota'));
    expect(document.activeElement?.textContent).toContain(mensagem);
  });

  it('ignora resposta de aba anterior que chega depois da consulta atual', async () => {
    const fixture = TestBed.createComponent(FrotaComponent);
    await fixture.whenStable();
    let resolver!: (valor: unknown) => void;
    listar.mockImplementationOnce(() => new Promise(resolve => { resolver = resolve; }));
    const antiga = fixture.componentInstance.carregar();
    fixture.componentInstance.aba.set('veiculos');
    listar.mockResolvedValueOnce({ items: [], page: 1, pageSize: 20, total: 2 });
    await fixture.componentInstance.carregar();
    resolver({ items: [grupo], page: 1, pageSize: 20, total: 999 });
    await antiga;
    expect(fixture.componentInstance.total()).toBe(2);
    expect(fixture.componentInstance.carregando()).toBe(false);
  });
});
