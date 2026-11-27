import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AdminService } from '../services/admin.service';
import { ToastService } from '../services/toast.service';

/** Converte erros HTTP em toasts sakura, com mensagens humanas. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const admin = inject(AdminService);

  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        if (err.status === 401) {
          admin.clear(); // chave errada: esquece para pedir de novo
          toast.error('Chave não reconhecida', 'Essa porta só abre com a chave certa. Tente outra vez.');
        } else if (err.status === 0) {
          toast.error(
            'A API está despertando',
            'O servidor gratuito dorme quando ninguém visita. Espere alguns segundos e recarregue — ele acorda devagar, como manhã de domingo.',
          );
        } else if (err.status === 422) {
          toast.error('Algo não ficou certinho', 'Confira os campos e tente de novo.');
        } else if (err.status === 404) {
          toast.info('Não encontrado', 'Essa pétala já voou daqui.');
        } else {
          toast.error('Um vento forte passou', `Erro ${err.status}. Tente novamente em instantes.`);
        }
      }
      return throwError(() => err);
    }),
  );
};
