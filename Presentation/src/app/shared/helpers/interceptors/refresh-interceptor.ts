import { HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { inject } from '@angular/core';
import {finalize} from 'rxjs';

export const refreshInterceptor: HttpInterceptorFn = (req, next) => {
  const srvAuth = inject(AuthService);
  const router = inject(Router);
  return next(req)
    .pipe(
      finalize(
        () => {
          if (srvAuth.isLoggedIn()){
            srvAuth.verifySession();
          } else {
            srvAuth.loggout();
            //router.navigate(['/login']);
          }
        }
      )
    );
};
