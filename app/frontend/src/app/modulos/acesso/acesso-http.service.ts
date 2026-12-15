import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';
import { CONFIGURACAO_API } from '../../compartilhado/http/configuracao-api';
import type { Tokens } from '../../sessao/sessao.service';

@Injectable({ providedIn: 'root' })
export class AcessoHttp {
  private readonly http = inject(HttpClient);

  entrar(usuario: string, senha: string): Promise<Tokens> {
    return firstValueFrom(this.http.post<Tokens>(`${CONFIGURACAO_API.url}/session/login`, {
      username: usuario, password: senha,
    }));
  }

  registrar(usuario: string, email: string, senha: string): Promise<void> {
    return firstValueFrom(this.http.post<unknown>(`${CONFIGURACAO_API.url}/registro`, {
      username: usuario, email, password: senha,
    }).pipe(map(() => undefined)));
  }
}
