import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CenterPsyService, ContatoItem } from '../services/clinica.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin implements OnInit {
  private readonly centerPsyService = inject(CenterPsyService);
  private readonly cdr = inject(ChangeDetectorRef);

  autenticado = false;
  carregandoLogin = false;
  carregandoContatos = false;
  erroLogin = '';
  erroContatos = '';

  credenciais = {
    email: '',
    senha: ''
  };

  contatos: ContatoItem[] = [];
  filtroTexto = '';

  mostrarSenha = false;

  ngOnInit(): void {
    this.autenticado = this.centerPsyService.estaAutenticado();
    if (this.autenticado) {
      this.carregarContatos();
    }
  }

  alternarVisibilidadeSenha(): void {
    this.mostrarSenha = !this.mostrarSenha;
  }

  fazerLogin(): void {
    if (!this.credenciais.email.trim() || !this.credenciais.senha.trim()) {
      this.erroLogin = 'Informe e-mail e senha para acessar o painel.';
      this.cdr.detectChanges();
      return;
    }

    this.carregandoLogin = true;
    this.erroLogin = '';
    this.cdr.detectChanges();

    this.centerPsyService.login({
      email: this.credenciais.email.trim(),
      senha: this.credenciais.senha
    }).subscribe({
      next: (res) => {
        const token = res?.token || res?.accessToken;
        this.carregandoLogin = false;

        if (!token) {
          this.erroLogin = 'Resposta de autenticação inválida.';
          this.cdr.detectChanges();
          return;
        }

        this.centerPsyService.salvarToken(token);
        this.autenticado = true;
        this.credenciais.senha = '';
        this.cdr.detectChanges();
        this.carregarContatos();
      },
      error: (err) => {
        this.carregandoLogin = false;
        this.erroLogin = err?.status === 401
          ? 'E-mail ou senha inválidos.'
          : 'Erro ao conectar com o servidor de login.';
        this.cdr.detectChanges();
      }
    });
  }

  sair(): void {
    this.centerPsyService.removerToken();
    this.autenticado = false;
    this.contatos = [];
    this.cdr.detectChanges();
  }

  carregarContatos(): void {
    this.carregandoContatos = true;
    this.erroContatos = '';
    this.cdr.detectChanges();

    this.centerPsyService.listarContatos().subscribe({
      next: (lista) => {
        this.contatos = Array.isArray(lista) ? lista : [];
        this.carregandoContatos = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.carregandoContatos = false;
        if (err?.status === 401) {
          this.sair();
          return;
        }
        this.erroContatos = 'Não foi possível carregar as tentativas de contato.';
        this.cdr.detectChanges();
      }
    });
  }

  get contatosFiltrados(): ContatoItem[] {
    const termo = this.filtroTexto.trim().toLowerCase();
    if (!termo) return this.contatos;

    return this.contatos.filter((c) =>
      (c.nome || '').toLowerCase().includes(termo) ||
      (c.email || '').toLowerCase().includes(termo) ||
      (c.whatsapp || c.telefone || '').toLowerCase().includes(termo) ||
      (c.mensagem || '').toLowerCase().includes(termo)
    );
  }

  obterLinkWhatsapp(contato: ContatoItem): string | null {
    const bruto = contato.whatsapp || contato.telefone || '';
    let digitos = bruto.replace(/\D/g, '');
    if (!digitos) return null;

    // Adiciona código do Brasil (55) caso venha apenas DDD + número
    if (digitos.length === 10 || digitos.length === 11) {
      digitos = `55${digitos}`;
    }

    const texto = encodeURIComponent(
      `Olá ${contato.nome}, tudo bem? Recebemos seu contato pelo CenterPsy e gostaria de conversar com você.`
    );
    return `https://wa.me/${digitos}?text=${texto}`;
  }
}
