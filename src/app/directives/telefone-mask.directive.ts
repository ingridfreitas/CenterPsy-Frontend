import { Directive, ElementRef, HostListener, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appTelefoneMask]',
  standalone: true
})
export class TelefoneMaskDirective {
  private readonly el = inject(ElementRef<HTMLInputElement>);
  private readonly ngControl = inject(NgControl, { optional: true });

  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    const valorAtual = input?.value ?? this.el.nativeElement.value;
    this.aplicarMascara(valorAtual);
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const textoColado = event.clipboardData?.getData('text') ?? '';
    this.aplicarMascara(textoColado);
  }

  private aplicarMascara(valorBruto: string): void {
    let digitos = valorBruto.replace(/\D/g, '').slice(0, 11);

    let formatado = '';
    if (digitos.length === 0) {
      formatado = '';
    } else if (digitos.length <= 2) {
      formatado = `(${digitos}`;
    } else if (digitos.length <= 6) {
      formatado = `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
    } else if (digitos.length <= 10) {
      formatado = `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
    } else {
      formatado = `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
    }

    this.el.nativeElement.value = formatado;

    if (this.ngControl?.control) {
      this.ngControl.control.setValue(formatado, { emitEvent: false });
    }
  }
}