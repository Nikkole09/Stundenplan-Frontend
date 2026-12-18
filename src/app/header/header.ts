import { Component, effect, HostListener, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../core/theme.service';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, distinctUntilChanged, filter, map, merge, of, startWith, switchMap } from 'rxjs';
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
  readonly router = inject(Router);
  readonly bildUrl = signal<string | null>(null);
  readonly profil = toSignal(


    merge(
      //ladet das Profil nach der Anmeldung
      inject(Router).events.pipe(
        filter((event) => event instanceof NavigationEnd),
        startWith(null),
        map(() => this.auth.getToken()),
        distinctUntilChanged()
      ),

      //ladet das Profil neu , nachdem das Profilbild geändert wurde
      this.profilApi.bildGeaendert$.pipe(
        map(() => this.auth.getToken())
      )
    ).pipe(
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
  constructor() {
    effect((onCleanup) => {
      const daten = this.profil();
      this.bildUrl.set(null);

      if (!daten?.profilbildUrl) {
        return;
      }

      let url: string | null = null;

      //Ladet das Profilbild für den Header
      const anfrage = this.profilApi.ladeProfilbild().subscribe({
        next: (bild) => {
          url = URL.createObjectURL(bild);
          this.bildUrl.set(url);
        },
        error: () => {
          this.bildUrl.set(null);
        }
      });

      //Beendet die Anfrage und gibt die Bild-URL frei
      onCleanup(() => {
        anfrage.unsubscribe();

        if (url) {
          URL.revokeObjectURL(url);
        }
      });
    });
  }
  profileMenuOpen = false;

  // Öffnet oder schließt das Profilmenü.
  toggleProfileMenu(): void {
    this.profileMenuOpen = !this.profileMenuOpen;
  }

  closeProfileMenu(): void {
    this.profileMenuOpen = false;
  }

  // Schließt das Menü beim Klick außerhalb.
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target;

    if (target instanceof Element &&
      !target.closest('.profile-container')) {
      this.closeProfileMenu();
    }
  }

  // Schließt das Menü mit Escape.
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeProfileMenu();
  }
  // Meldet die Person ab.
  abmelden(): void {
    this.closeProfileMenu();
    this.auth.clearToken();
    this.router.navigateByUrl('/anmeldung');
  }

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