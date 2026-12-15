import { Routes } from '@angular/router';
import { authGuard } from './sessao/auth.guard';
import type { AlugueisComponent } from './modulos/locacoes/alugueis.component';
import type { FrotaComponent } from './modulos/frota/frota.component';
import type { PessoasComponent } from './modulos/pessoas/pessoas.component';
import type { PrecosComponent } from './modulos/precos/precos.component';
import { inject } from '@angular/core';
import { SessaoService } from './sessao/sessao.service';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./modulos/acesso/login.component').then(m => m.LoginComponent) },
  { path: 'registro', loadComponent: () => import('./modulos/acesso/registro.component').then(m => m.RegistroComponent) },
  {
    path: '',
    canActivateChild: [authGuard],
    loadComponent: () => import('./layout/layout-autenticado.component').then(m => m.LayoutAutenticadoComponent),
    children: [
      {
        path: '', pathMatch: 'full', data: { saidaIntegrada: true },
        // Impede alcançar editores legados enquanto a revogação puder produzir efeitos.
        canDeactivate: [() => inject(SessaoService).faseSaida() === 'livre'],
        loadComponent: () => import('./modulos/painel/painel.component').then(m => m.PainelComponent),
      },
      {
        path: 'frota', data: { saidaIntegrada: true },
        canDeactivate: [(componente: FrotaComponent) => componente.podeNavegar()],
        loadComponent: () => import('./modulos/frota/frota.component').then(m => m.FrotaComponent),
      },
      {
        path: 'pessoas', data: { saidaIntegrada: true },
        canDeactivate: [(componente: PessoasComponent) => componente.podeNavegar()],
        loadComponent: () => import('./modulos/pessoas/pessoas.component').then(m => m.PessoasComponent),
      },
      {
        path: 'precos', data: { saidaIntegrada: true },
        canDeactivate: [(componente: PrecosComponent) => componente.podeNavegar()],
        loadComponent: () => import('./modulos/precos/precos.component').then(m => m.PrecosComponent),
      },
      {
        path: 'alugueis', data: { saidaIntegrada: true },
        canDeactivate: [(componente: AlugueisComponent) => componente.podeSair()],
        loadComponent: () => import('./modulos/locacoes/alugueis.component').then(m => m.AlugueisComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
