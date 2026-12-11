import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

/**
 * Centraliza os diálogos do SweetAlert. Assim os componentes ficam fáceis de testar
 * (basta trocar este serviço) e as mensagens seguem o mesmo padrão.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  async confirm(title: string, text: string, confirmButtonText: string): Promise<boolean> {
    const result = await Swal.fire({
      icon: 'question',
      title,
      text,
      confirmButtonText,
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      focusCancel: true,
      reverseButtons: true,
    });
    return result.isConfirmed;
  }

  success(title: string, text: string): void {
    void Swal.fire({ icon: 'success', title, text });
  }

  error(text: string): void {
    void Swal.fire({ icon: 'error', title: 'Ops', text });
  }
}
