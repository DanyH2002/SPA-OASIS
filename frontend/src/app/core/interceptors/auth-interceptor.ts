import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Buscamos el token en el localStorage
  const token = localStorage.getItem('token');

  // Si existe el token, clonamos la petición y le agregamos el header
  if (token) {
    const clonedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(clonedReq);
  }

  // Si no hay token, la petición pasa normal (para el login o register)
  return next(req);
};
