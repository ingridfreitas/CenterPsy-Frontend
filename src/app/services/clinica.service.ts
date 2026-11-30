import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

export interface ContatoPayload {
    nome: string;
    email?: string;
    telefone?: string;
    whatsapp?: string;
    mensagem?: string;
}

export interface ContatoItem extends ContatoPayload {
    id: number | string;
    dataCriacao?: string;
    respondido?: boolean;
}

export interface LoginPayload {
    email?: string;
    usuario?: string;
    senha: string;
}

export interface LoginResponse {
    token?: string;
    accessToken?: string;
}

@Injectable({
    providedIn: 'root'
})
export class CenterPsyService {
    private readonly http = inject(HttpClient);

    // Ajuste a porta/URL conforme seu launchSettings.json ou ambiente de produção
    private readonly apiUrl = 'http://localhost:5122/api';
    private readonly tokenKey = 'centerpsy_admin_token';
    private readonly platformId = inject(PLATFORM_ID);

    private get isBrowser(): boolean {
        return isPlatformBrowser(this.platformId);
    }

    criarContato(payload: ContatoPayload): Observable<ContatoItem> {
        return this.http.post<ContatoItem>(`${this.apiUrl}/contatos`, payload);
    }

    login(payload: LoginPayload): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/login`, payload);
    }

    listarContatos(): Observable<ContatoItem[]> {
        return this.http.get<ContatoItem[]>(`${this.apiUrl}/contatos`, {
            headers: this.getAuthHeaders()
        });
    }

    marcarRespondido(id: number | string): Observable<ContatoItem> {
        return this.http.patch<ContatoItem>(
            `${this.apiUrl}/contatos/${id}/respondido`,
            { respondido: true },
            { headers: this.getAuthHeaders() }
        );
    }

    salvarToken(token: string): void {
        if (this.isBrowser) {
            localStorage.setItem(this.tokenKey, token);
        }
    }

    obterToken(): string | null {
        if (!this.isBrowser) {
            return null;
        }
        return localStorage.getItem(this.tokenKey);
    }

    removerToken(): void {
        if (this.isBrowser) {
            localStorage.removeItem(this.tokenKey);
        }
    }

    estaAutenticado(): boolean {
        return !!this.obterToken();
    }

    private getAuthHeaders(): HttpHeaders {
        const token = this.obterToken();
        return new HttpHeaders({
            Authorization: token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json'
        });
    }
}