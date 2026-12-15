import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CONFIGURACAO_API } from '../../compartilhado/http/configuracao-api';
import { PrecosHttp, type DadosTaxa } from './precos-http.service';

describe('Contrato HTTP de Preços', () => {
  const api = CONFIGURACAO_API.url;
  const taxas = `${api}/taxas-servicos`;
  const seguro = `${api}/configuracoes/seguros/Cliente`;
  const combustivel = `${api}/configuracoes/combustiveis/Gasolina`;
  let cliente: PrecosHttp;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    cliente = TestBed.inject(PrecosHttp);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('preserva paginação, edição condicional e exclusão de taxas', async () => {
    const dados: DadosTaxa = { nome: 'Limpeza', preco: '0', modalidade: 'Fixa' };
    const taxa = { ...dados, id: 'taxa', numeroExibicao: '0001' };
    const recurso = `${taxas}/${taxa.id}`;
    const pagina = { items: [taxa], page: 2, pageSize: 20, total: 21 };

    const listar = cliente.listarTaxas(2);
    http.expectOne({ method: 'GET', url: `${taxas}?page=2&pageSize=20` }).flush(pagina);
    expect(await listar).toEqual(pagina);

    const criar = cliente.criarTaxa(dados);
    const post = http.expectOne({ method: 'POST', url: taxas });
    expect(post.request.body).toEqual(dados);
    expect(post.request.headers.has('If-Match')).toBe(false);
    post.flush(taxa, { status: 201, statusText: 'Created', headers: { ETag: '"v1"' } });
    expect(await criar).toEqual({ dados: taxa, etag: 'v1', status: 201 });

    const obterParaEdicao = cliente.obterTaxa(taxa.id, true);
    http.expectOne({ method: 'GET', url: `${recurso}?paraEdicao=true` })
      .flush(taxa, { headers: { ETag: '"v1"' } });
    const lida = await obterParaEdicao;
    expect(lida).toEqual({ dados: taxa, etag: 'v1' });

    const novosDados = { ...dados, preco: '12.5' };
    const atualizada = { ...taxa, ...novosDados };
    const editar = cliente.editarTaxa(taxa.id, novosDados, lida.etag);
    const put = http.expectOne({ method: 'PUT', url: recurso });
    expect(put.request.body).toEqual(novosDados);
    expect(put.request.headers.get('If-Match')).toBe('"v1"');
    put.flush(atualizada, { headers: { ETag: '"v2"' } });
    expect(await editar).toEqual({ dados: atualizada, etag: 'v2' });

    const obterParaExclusao = cliente.obterTaxa(taxa.id);
    http.expectOne({ method: 'GET', url: recurso })
      .flush(atualizada, { headers: { ETag: '"v2"' } });
    const excluir = cliente.excluirTaxa(taxa.id, (await obterParaExclusao).etag);
    const del = http.expectOne({ method: 'DELETE', url: recurso });
    expect(del.request.headers.get('If-Match')).toBe('"v2"');
    del.flush(null, { status: 204, statusText: 'No Content' });
    expect(await excluir).toBeUndefined();
  });

  it('mantém ausência e zero configurado distintos no contrato de seguro', async () => {
    const ausente = { tipo: 'Cliente', configurado: false, precoDiario: null };
    const obter = cliente.obterSeguro('Cliente');
    http.expectOne({ method: 'GET', url: seguro }).flush(ausente, { headers: { ETag: '"v1"' } });
    const lido = await obter;
    expect(lido).toEqual({ dados: ausente, etag: 'v1' });

    const zero = { ...ausente, configurado: true, precoDiario: '0' };
    const configurar = cliente.configurarSeguro('Cliente', '0', lido.etag);
    const put = http.expectOne({ method: 'PUT', url: seguro });
    expect(put.request.body).toEqual({ precoDiario: '0' });
    expect(put.request.headers.get('If-Match')).toBe('"v1"');
    put.flush(zero, { headers: { ETag: '"v2"' } });
    expect(await configurar).toEqual({ dados: zero, etag: 'v2' });
  });

  it('preserva ausência, vigência do servidor e histórico paginado de combustível', async () => {
    const ausente = {
      tipo: 'Gasolina', configurado: false, id: null, preco: null, inicioVigenciaUtc: null, ordem: null,
    };
    const obter = cliente.obterCombustivel('Gasolina');
    http.expectOne({ method: 'GET', url: combustivel }).flush(ausente, { headers: { ETag: '"v1"' } });
    const lido = await obter;
    expect(lido).toEqual({ dados: ausente, etag: 'v1' });

    const vigente = {
      ...ausente, configurado: true, id: 'vigente', preco: '0', inicioVigenciaUtc: '2026-12-14T12:00:00Z', ordem: 21,
    };
    const adicionar = cliente.adicionarPrecoCombustivel('Gasolina', '0', lido.etag);
    const put = http.expectOne({ method: 'PUT', url: combustivel });
    expect(put.request.body).toEqual({ preco: '0' });
    expect(put.request.headers.get('If-Match')).toBe('"v1"');
    put.flush(vigente, { headers: { ETag: '"v2"' } });
    expect(await adicionar).toEqual({ dados: vigente, etag: 'v2' });

    const historico = {
      items: [{
        tipo: 'Gasolina', id: 'anterior', numeroExibicao: '0001', preco: '5',
        inicioVigenciaUtc: '2026-12-13T12:00:00Z', ordem: 1,
      }],
      page: 2, pageSize: 20, total: 21,
    };
    const listar = cliente.listarHistoricoCombustivel('Gasolina', 2);
    http.expectOne({ method: 'GET', url: `${combustivel}/historico?page=2&pageSize=20` }).flush(historico);
    expect(await listar).toEqual(historico);
  });

  it('propaga ProblemDetails de bloqueio e conflito sem repetir a operação', async () => {
    const recurso = `${taxas}/taxa`;
    const bloqueio = { title: 'Conflito', status: 409, detail: 'Taxa vinculada a um aluguel em aberto.' };
    const obter = cliente.obterTaxa('taxa', true);
    const rejeicaoBloqueio = expect(obter).rejects.toMatchObject({ status: 409, error: bloqueio });
    http.expectOne({ method: 'GET', url: `${recurso}?paraEdicao=true` }).flush(bloqueio, {
      status: 409, statusText: 'Conflict', headers: { 'Content-Type': 'application/problem+json' },
    });
    await rejeicaoBloqueio;

    const conflito = { title: 'Versão desatualizada', status: 412, detail: 'Consulte a versão atual.' };
    const editar = cliente.adicionarPrecoCombustivel('Gasolina', '6', 'v1');
    const rejeicaoConflito = expect(editar).rejects.toMatchObject({ status: 412, error: conflito });
    http.expectOne({ method: 'PUT', url: combustivel }).flush(conflito, {
      status: 412, statusText: 'Precondition Failed', headers: { 'Content-Type': 'application/problem+json' },
    });
    await rejeicaoConflito;
  });
});
