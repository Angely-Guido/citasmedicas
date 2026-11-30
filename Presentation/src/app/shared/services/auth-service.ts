import { inject, Service, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { TokenService } from './token-service';
import { Router } from '@angular/router';
import { User } from '../models/User';
import { IToken, LoginForm } from '../models/interfaces';
import { tap, map, catchError, of } from 'rxjs';

const API_URL = environment.servidor + '/auth';

@Service()
export class AuthService {
    private http = inject(HttpClient);
    private readonly srvTokens = inject(TokenService);
    private readonly router = inject(Router);
    private refreshing: boolean = false;
    private readonly LIMITE_REFRESH = 300; 

    public userActualS = signal(new User);
    public login(datos : LoginForm) {
        //console.log(datos);
        return this.http.post<IToken>(`${API_URL}/login` , datos)
        .pipe(
            tap((tokens) => {
                //console.log(tokens);
                this.doLogin(tokens);
            }),
            map(() => true),
            catchError((error) => {
                console.log(error);
                return of (error.status);
            })
        )
    }

    public loggout() {
        if (this.isLoggedIn()) {
            this.http.delete(`${API_URL}/loggout/${this.userActual.id}`,{})
                .subscribe();
            this.doLogOut();   //Esto fuera del if
        }
    }

    doLogin(tokens : any) {
        //guardar los tokens
        this.srvTokens.setTokens(tokens);
        //actualizar datos globales para usuario y rol
        this.userActualS.set(this.userActual);
    }

    doLogOut() {
        //Eliminar los tokens
        if (this.srvTokens.token) {
            this.srvTokens.eliminarTokens();
        }

        //limpiar datos globales para usuario y rol
        this.userActualS.set(this.userActual);

        //navegar a la página de login
        this.router.navigate(['/login']);
    }

    public isLoggedIn() : boolean {
        return !!this.srvTokens.token && !this.srvTokens.jwtTokenExp();
    }

    private get userActual() : User {
        if(!this.srvTokens.token) {
            return new User();
        } else {
            const tokenD = this.srvTokens.decodeToken();
            return new User({id: tokenD.sub, username: tokenD.username, rol_id: tokenD.rol_id })
        }
    }

    public refreshSession() {
        if (!this.refreshing) {
        this.refreshing = true;
        const idUsuario =  (this.srvTokens.decodeToken().sub);
        return this.http.post<IToken>(`${environment.servidor}/api/auth/refresh-session/${idUsuario}`,
        {       
            tkRef : this.srvTokens.refreshToken
        })
        .subscribe(
            tokens => {
            this.srvTokens.setTokens(tokens);
            this.refreshing = false;
            }
        )
        }
        return false;
    }
    public verifySession() : boolean {
        if (this.isLoggedIn()) {
        const tiempo = this.srvTokens.tokenTimeToExp();
        if (tiempo <= 0) {
            this.loggout();
            return false;
        }
        if (tiempo > 0 && tiempo <= this.LIMITE_REFRESH) {
            this.refreshSession();
        }
        return true;
        } else {
        this.loggout();
        return false;
        }
    }
}