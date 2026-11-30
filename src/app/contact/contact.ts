import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CenterPsyService, ContatoPayload } from '../services/clinica.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {

  private readonly centerPsyService = inject(CenterPsyService);
  private readonly cdr = inject(ChangeDetectorRef);

  form: ContatoPayload = {
    nome: '',
    email: '',
    whatsapp: '',
    mensagem: ''
  };

  enviando = false;
  sucesso = false;
  erroMensagem = '';

  onSubmit(): void {
    if (!this.form.nome?.trim() || (!this.form.whatsapp?.trim() && !this.form.email?.trim())) {
      this.erroMensagem = 'Preencha seu nome e um telefone/WhatsApp ou e-mail para contato.';
      this.cdr.detectChanges();
      return;
    }
    
    this.enviando = true;
    this.sucesso = false;
    this.erroMensagem = '';
    this.cdr.detectChanges();
    console.log(this.form)

    this.centerPsyService.criarContato({
      nome: this.form.nome.trim(),
      email: this.form.email?.trim(),
      telefone: this.form.whatsapp?.trim(),
      whatsapp: this.form.whatsapp?.trim(),
      mensagem: this.form.mensagem?.trim()
    }).subscribe({
      next: () => {
        this.enviando = false;
        this.sucesso = true;
        this.form = { nome: '', email: '', whatsapp: '', mensagem: '' };
        this.cdr.detectChanges();
      },
      error: () => {
        this.enviando = false;
        this.erroMensagem = 'Não foi possível registrar seu contato agora. Tente novamente em instantes.';
        this.cdr.detectChanges();
      }
    });
  }
}