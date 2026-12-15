import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CONFIGURACAO_API } from '../../compartilhado/http/configuracao-api';
import { AlugueisService } from './alugueis.service';

describe('Contratos HTTP de Aluguéis e Devolução', () => {
  const api = CONFIGURACAO_API.url;
  const rota = `${api}/alugueis`;
  const id = '85670aeb-9713-4b8c-9672-97f39860556b';
  const recurso = `${rota}/${id}`;
  const comando = {
    clienteId: 'cliente', condutorId: 'condutor', veiculoId: 'veiculo', planoId: 'plano',
    retornoPrevisto: '2026-12-16T15:00:00Z', hodometroInicial: 100, taxaIds: ['taxa'], seguros: ['Cliente' as const],
  };
  const plano = { id: 'plano', modalidade: 'Diario', precoDiario: '100', precoKm: null, franquiaDiariaKm: null };
  const estimativa = {
    diarias: 1, plano, valorPlano: '100.00', franquiaTotalKm: null, quilometragemPendente: false,
    adicionais: [], parcelasConhecidas: '100.00', caucao: '1000.00', incompleta: false,
  };
  let servico: AlugueisService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servico = TestBed.inject(AlugueisService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('envia filtros, paginação e UUID de leitura/ocultação sem usar o código como chave', async () => {
    const resumo = { id, numeroExibicao: '0042', estado: 'Concluido', totalFinal: '105.00' };
    const pagina = { items: [resumo], page: 2, pageSize: 20, total: 21 };
    const listar = servico.listar(2, { estado: 'Concluido', veiculoId: 'veiculo', incluirOcultos: 'true', de: undefined });
    const consulta = http.expectOne(req => req.method === 'GET' && req.url === rota);
    expect(Object.fromEntries(consulta.request.params.keys().map(chave => [chave, consulta.request.params.get(chave)])))
      .toEqual({ page: '2', pageSize: '20', estado: 'Concluido', veiculoId: 'veiculo', incluirOcultos: 'true' });
    consulta.flush(pagina);
    expect(await listar).toEqual(pagina);

    const obter = servico.obter(id, true);
    const oculto = { ...resumo, oculto: true };
    http.expectOne({ url: `${recurso}?incluirOcultos=true`, method: 'GET' })
      .flush(oculto, { headers: { ETag: '"rev-7"' } });
    expect(await obter).toEqual({ dados: oculto, etag: 'rev-7' });

    const ocultar = servico.ocultar(id, 'rev-7');
    const excluir = http.expectOne({ url: recurso, method: 'DELETE' });
    expect(excluir.request.headers.get('If-Match')).toBe('"rev-7"');
    excluir.flush(null, { status: 204, statusText: 'No Content' });
    expect(await ocultar).toBeUndefined();
  });

  it('consulta condutores, veículos e planos com os vínculos e filtros do editor', async () => {
    const condutores = servico.condutores('cliente');
    const veiculos = servico.veiculos(true, id);
    const planos = servico.planos('grupo');

    http.expectOne({ url: `${api}/condutores?page=1&pageSize=100&clienteId=cliente`, method: 'GET' })
      .flush({ items: [], page: 1, pageSize: 100, total: 0 });
    http.expectOne({ url: `${api}/veiculos?page=1&pageSize=100&disponiveis=true&aluguelAtualId=${id}`, method: 'GET' })
      .flush({ items: [], page: 1, pageSize: 100, total: 0 });
    http.expectOne({ url: `${api}/planos?page=1&pageSize=100&grupoId=grupo`, method: 'GET' })
      .flush({ items: [plano], page: 1, pageSize: 100, total: 1 });

    expect(await condutores).toEqual([]);
    expect(await veiculos).toEqual([]);
    expect(await planos).toEqual([plano]);
  });

  it('distingue a estimativa da contratação e preserva os cabeçalhos de criação e edição', async () => {
    const previa = servico.estimar(comando);
    const postPrevia = http.expectOne({ url: `${rota}/estimativas`, method: 'POST' });
    expect(postPrevia.request.body).toEqual(comando);
    expect(postPrevia.request.headers.has('Idempotency-Key')).toBe(false);
    expect(postPrevia.request.headers.has('If-Match')).toBe(false);
    postPrevia.flush({ estimativa });
    expect(await previa).toEqual(estimativa);
    http.expectNone(req => req.method !== 'GET');

    const contrato = { id, numeroExibicao: '0042', estado: 'EmAberto', estimativa };
    const criar = servico.criar(comando, 'chave-contratacao');
    const post = http.expectOne({ url: rota, method: 'POST' });
    expect(post.request.body).toEqual(comando);
    expect(post.request.headers.get('Idempotency-Key')).toBe('chave-contratacao');
    expect(post.request.headers.has('If-Match')).toBe(false);
    post.flush(contrato, { status: 201, statusText: 'Created', headers: { ETag: '"rev-1"' } });
    const criado = await criar;
    expect(criado).toEqual({ dados: contrato, etag: 'rev-1' });

    const revisao = { ...comando, hodometroInicial: 101 };
    const editar = servico.editar(id, revisao, criado.etag);
    const put = http.expectOne({ url: recurso, method: 'PUT' });
    expect(put.request.body).toEqual(revisao);
    expect(put.request.headers.get('If-Match')).toBe('"rev-1"');
    expect(put.request.headers.has('Idempotency-Key')).toBe(false);
    put.flush({ ...contrato, hodometroInicial: 101 }, { headers: { ETag: '"rev-2"' } });
    expect(await editar).toEqual({ dados: { ...contrato, hodometroInicial: 101 }, etag: 'rev-2' });
  });

  it('mantém versão aceita no corpo e revisão no If-Match, inclusive no reenvio após perda da resposta', async () => {
    const medicao = { retornoReal: '2026-12-16T15:00:00Z', hodometroFinal: 105, litrosRestantes: '40.5', taxaIds: ['taxa'] };
    const demonstrativo = {
      plano: { parametros: plano, subtotal: { bruto: '100.000000', valor: '100.00' } },
      combustivel: { versaoId: 'preco', inicioVigenciaUtc: '2026-12-14T15:00:00Z' },
      total: '105.00',
    };
    const previa = servico.preverDevolucao(id, medicao);
    const postPrevia = http.expectOne({ url: `${recurso}/devolucao/previa`, method: 'POST' });
    expect(postPrevia.request.body).toEqual(medicao);
    expect(postPrevia.request.headers.has('If-Match')).toBe(false);
    expect(postPrevia.request.headers.has('Idempotency-Key')).toBe(false);
    const respostaPrevia = { versaoAceita: 'versao-do-calculo', demonstrativo };
    postPrevia.flush(respostaPrevia, { headers: { ETag: '"rev-3"' } });
    const lida = await previa;
    expect(lida).toEqual({ dados: respostaPrevia, etag: 'rev-3' });
    http.expectNone(req => req.method !== 'GET');

    const confirmacao = { ...medicao, versaoAceita: lida.dados.versaoAceita };
    const enviar = () => servico.confirmarDevolucao(id, confirmacao, lida.etag, 'chave-original');
    const pedido = () => http.expectOne({ url: `${recurso}/devolucao`, method: 'POST' });
    const tentativa = enviar();
    const rejeicao = expect(tentativa).rejects.toMatchObject({ status: 0 });
    const primeiro = pedido();
    expect(primeiro.request.body).toEqual(confirmacao);
    expect(primeiro.request.headers.get('If-Match')).toBe('"rev-3"');
    expect(primeiro.request.headers.get('Idempotency-Key')).toBe('chave-original');
    primeiro.error(new ProgressEvent('error'));
    await rejeicao;
    http.expectNone(req => req.method !== 'GET');

    const repetir = enviar();
    const segundo = pedido();
    expect(segundo.request.body).toEqual(primeiro.request.body);
    expect(segundo.request.headers.get('If-Match')).toBe('"rev-3"');
    expect(segundo.request.headers.get('Idempotency-Key')).toBe('chave-original');
    const final = { id, numeroExibicao: '0042', estado: 'Concluido', final: demonstrativo };
    segundo.flush(final, { headers: { ETag: '"rev-4"' } });
    expect(await repetir).toEqual({ dados: final, etag: 'rev-4' });
  });
});
