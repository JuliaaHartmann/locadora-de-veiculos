import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CONFIGURACAO_API } from '../../compartilhado/http/configuracao-api';
import { SessaoService } from '../../sessao/sessao.service';
import { FrotaComponent } from './frota.component';

describe('Atualização HTTP de veículo', () => {
  const api = CONFIGURACAO_API.url;
  const grupo = { id: 'grupo', nome: 'Compactos', planos: [] };
  const cadastro = {
    grupoId: grupo.id, placa: 'FIC1A23', marca: 'Aurora', modelo: 'Lume',
    cor: 'Cinza', ano: 2026, combustivel: 'Gasolina', capacidadeLitros: '50',
  };
  const veiculo = { ...cadastro, id: 'veiculo', numeroExibicao: '0001', grupoNome: grupo.nome };
  const recurso = `${api}/veiculos/${veiculo.id}`;
  const lista = `${api}/veiculos?page=1&pageSize=20`;
  const pagina = (item: object, pageSize: number) => ({ items: [item], page: 1, pageSize, total: 1 });
  let http: HttpTestingController;
  let frota: FrotaComponent;

  function responderOpcoesDeGrupo() {
    return vi.waitFor(() => {
      http.expectOne({ method: 'GET', url: `${api}/grupos?page=1&pageSize=100` }).flush(pagina(grupo, 100));
    });
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    TestBed.inject(SessaoService).definir({
      sessaoId: 'teste', accessToken: 'teste', refreshToken: 'teste', accessExpiraEm: '2099-01-01T00:00:00Z',
    });
    http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(FrotaComponent);
    frota = fixture.componentInstance;
    http.expectOne({ method: 'GET', url: `${api}/grupos?page=1&pageSize=20` }).flush(pagina(grupo, 20));
    await responderOpcoesDeGrupo();
    frota.trocarAba('veiculos');
    http.expectOne({ method: 'GET', url: lista }).flush(pagina(veiculo, 20));
    await responderOpcoesDeGrupo();
    await fixture.whenStable();

    const editar = frota.editarVeiculo(veiculo.id);
    http.expectOne({ method: 'GET', url: `${recurso}?paraEdicao=true` })
      .flush(veiculo, { headers: { ETag: '"v1"' } });
    await editar;
    http.expectOne({ method: 'GET', url: `${recurso}/foto` })
      .flush(null, { status: 404, statusText: 'Not Found' });
  });

  afterEach(() => http.verify());

  it('envia os dados normalizados com o ETag lido e atualiza a lista após o sucesso', async () => {
    frota.editorVeiculo.modelo.update(modelo => ({ ...modelo, cor: 'Azul', capacidadeLitros: '50,125' }));
    const salvar = frota.editorVeiculo.salvar();
    const pedido = http.expectOne({ method: 'PUT', url: recurso });
    expect(pedido.request.headers.get('If-Match')).toBe('"v1"');
    expect(pedido.request.body).toEqual({ ...cadastro, cor: 'Azul', capacidadeLitros: '50.125' });
    http.expectNone({ method: 'GET', url: lista });

    const atualizado = { ...veiculo, cor: 'Azul', capacidadeLitros: '50.125' };
    pedido.flush(atualizado, { headers: { ETag: '"v2"' } });
    await vi.waitFor(() => http.expectOne({ method: 'GET', url: lista }).flush(pagina(atualizado, 20)));
    await responderOpcoesDeGrupo();
    await salvar;
    expect(frota.veiculos()).toEqual([atualizado]);
    expect(frota.editando()).toBe(false);
    expect(frota.aviso()).toContain('Cadastro salvo');
  });

  it('preserva o rascunho após 412 sem repetir a gravação nem recarregar a lista', async () => {
    frota.editorVeiculo.modelo.update(modelo => ({ ...modelo, cor: 'Azul' }));
    const salvar = frota.editorVeiculo.salvar();
    http.expectOne({ method: 'PUT', url: recurso }).flush(
      { status: 412, title: 'Versão desatualizada' },
      { status: 412, statusText: 'Precondition Failed' },
    );
    await salvar;

    expect(frota.editando()).toBe(true);
    expect(frota.editorVeiculo.modelo().cor).toBe('Azul');
    expect(frota.erros()['geral']).toContain('Recarregue e tente novamente');
    expect(frota.aviso()).toBe('');
    http.expectNone({ method: 'PUT', url: recurso });
    http.expectNone({ method: 'GET', url: lista });
  });
});
