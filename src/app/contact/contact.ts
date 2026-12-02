import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CenterPsyService, ContatoPayload } from '../services/clinica.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TelefoneMaskDirective } from '../directives/telefone-mask.directive';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, TelefoneMaskDirective],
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

  async onSubmit(): Promise<void> {
    if (!this.form.nome?.trim() || (!this.form.whatsapp?.trim() && !this.form.email?.trim())) {
      this.erroMensagem = 'Preencha seu nome e um telefone/WhatsApp ou e-mail para contato.';
      this.sucesso = false;
      this.cdr.detectChanges();
      return;
    }

    this.enviando = true;
    this.sucesso = false;
    this.erroMensagem = '';
    this.cdr.detectChanges();
    console.log(this.form)

    const payload = {
      nome: this.form.nome.trim(),
      email: this.form.email?.trim() || '',
      telefone: this.form.whatsapp?.trim() || '',
      whatsapp: this.form.whatsapp?.trim() || '',
      mensagem: this.form.mensagem?.trim() || ''
    };

    try {
      await firstValueFrom(this.centerPsyService.criarContato(payload));

      this.sucesso = true;
      this.erroMensagem = '';
      this.form = { nome: '', email: '', whatsapp: '', mensagem: '' };
    } catch (err) {
      console.error('Erro ao enviar contato:', err);
      this.sucesso = false;
      this.erroMensagem = 'Não foi possível registrar seu contato agora. Tente novamente em instantes.';
    } finally {
      this.enviando = false;
      this.cdr.detectChanges();
    }
  }
}