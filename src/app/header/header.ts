import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../core/theme.service';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, distinctUntilChanged, filter, map, of, startWith, switchMap } from 'rxjs';
import { AuthService } from '../core/auth/auth.service';
import { ProfilApiService } from '../core/services/profil-api.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {

  private themeService = inject(ThemeService);
  private readonly auth = inject(AuthService);
private readonly profilApi = inject(ProfilApiService);

readonly profil = toSignal(
  inject(Router).events.pipe(
    filter((event) => event instanceof NavigationEnd),
    startWith(null),
    map(() => this.auth.getToken()),
    distinctUntilChanged(),
    switchMap((token) => {
      if (!token) {
        return of(null);
      }

      return this.profilApi.ladeProfil().pipe(
        catchError(() => of(null)),
      );
    }),
  ),
  { initialValue: null },
);

initialen(name: string): string {
  return name.trim().split(/\s+/)
    .slice(0, 2)
    .map((teil) => teil.charAt(0))
    .join('')
    .toUpperCase();
}

  get darstellungsModus(): 'light' | 'dark' {
    return this.themeService.modus();
  }

  darstellungAendern(modus: 'light' | 'dark'): void {
    this.themeService.setzeModus(modus);
  }
}