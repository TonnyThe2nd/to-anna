import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminService } from '../services/admin.service';

/** Protege /admin: pede a chave no diálogo; se cancelar, volta para a home. */
export const adminGuard: CanActivateFn = async () => {
  const admin = inject(AdminService);
  const router = inject(Router);
  return (await admin.ensureKey()) ? true : router.parseUrl('/');
};
