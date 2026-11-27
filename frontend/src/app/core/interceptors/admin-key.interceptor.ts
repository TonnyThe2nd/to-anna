import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { isProtectedRoute } from '../api';
import { AdminService } from '../services/admin.service';

/** Injeta X-Admin-Key SOMENTE nas rotas protegidas da API. */
export const adminKeyInterceptor: HttpInterceptorFn = (req, next) => {
  const admin = inject(AdminService);
  if (admin.hasKey() && isProtectedRoute(req.method, req.url)) {
    req = req.clone({ setHeaders: { 'X-Admin-Key': admin.key() } });
  }
  return next(req);
};
