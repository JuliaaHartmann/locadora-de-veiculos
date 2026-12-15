import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CONFIGURACAO_API } from '../../compartilhado/http/configuracao-api';
import { EditorVinculos } from './editor-vinculos';

describe('Contrato HTTP do editor de vínculos PF–PJ', () => {
  it('usa a versão da raiz PF no POST e aguarda o novo ETag antes do DELETE', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const editor = TestBed.runInInjectionContext(() => new EditorVinculos());
    const http = TestBed.inject(HttpTestingController);
    const api = CONFIGURACAO_API.url;
    const pf = { id: 'pf', nome: 'Pessoa' };
    const anterior = { id: 'pj-anterior', nome: 'Empresa anterior' };
    const nova = { id: 'pj-nova', nome: 'Empresa nova' };
    const recurso = `${api}/clientes/${pf.id}/vinculos-pj`;
    const vinculoAnterior = `${recurso}/${anterior.id}`;

    const carregar = editor.carregar(pf, () => true);
    http.expectOne({ method: 'GET', url: recurso }).flush([anterior], { headers: { ETag: '"v1"' } });
    http.expectOne({ method: 'GET', url: `${api}/clientes?page=1&pageSize=100` }).flush({
      items: [{ ...anterior, tipo: 'PJ' }, { ...nova, tipo: 'PJ' }], page: 1, pageSize: 100, total: 2,
    });
    await carregar;

    editor.alternar(anterior.id, false);
    editor.alternar(nova.id, true);
    const salvar = editor.salvar(() => true);
    const inclusao = http.expectOne({ method: 'POST', url: recurso });
    expect(inclusao.request.body).toEqual({ clientePjId: nova.id });
    expect(inclusao.request.headers.get('If-Match')).toBe('"v1"');
    http.expectNone({ method: 'DELETE', url: vinculoAnterior });

    inclusao.flush([anterior, nova], { headers: { ETag: '"v2"' } });
    const remocao = await vi.waitFor(() => http.expectOne({ method: 'DELETE', url: vinculoAnterior }));
    expect(remocao.request.body).toBeNull();
    expect(remocao.request.headers.get('If-Match')).toBe('"v2"');
    remocao.flush([nova], { headers: { ETag: '"v3"' } });
    expect(await salvar).toEqual({ aviso: 'Vínculos atualizados: Pessoa.' });
    expect(editor.pendente()).toBe(false);
    http.verify();
  });
});
