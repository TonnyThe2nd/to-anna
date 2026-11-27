import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

/** Converte falhas ao carregar os arquivos de data/ em toasts sakura. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        if (err.status === 0) {
          toast.error('Sem conexão', 'Parece que a internet deu uma pausa. Recarregue a página quando ela voltar.');
        } else if (err.status === 404) {
          toast.error('Arquivo não encontrado', `Não achei ${req.url.split('/').pop()} — confira a pasta public/data/.`);
        } else {
          toast.error('Um vento forte passou', `Erro ${err.status} ao carregar os dados. Tente recarregar.`);
        }
      }
      return throwError(() => err);
    }),
  );
};
