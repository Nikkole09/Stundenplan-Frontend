import {  Component, DestroyRef, HostListener, Input, OnChanges, OnInit, SimpleChanges, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { DashboardUser } from '../../../models/dashboard.model';
import { ThemeService } from '../../../core/theme.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ProfilApiService } from '../../../core/services/profil-api.service';

/**
 * Darstellung und Interaktion der Seite.
 * Zeigt die Navigation, den Avatar und das Profilmenü.
 * Die eigentlichen Werte kommen aus den vorhandenen Services bzw. der API.
 */
@Component({
    selector: 'app-dashboard-header',
    standalone: true,
    imports: [RouterLink, RouterLinkActive],
    templateUrl: './dashboard-header.html',
    styleUrl: './dashboard-header.css'
})
export class DashboardHeader {
        // Dark-/Light-Modus
    private readonly themeService = inject(ThemeService);

    get darstellungsModus(): 'light' | 'dark' {
        return this.themeService.modus();
    }

    darstellungAendern(modus: 'light' | 'dark'): void {
        this.themeService.setzeModus(modus);
    }
    @Input()
    user: DashboardUser | null = null;
    profileMenuOpen = false;

  private readonly profilApi = inject(ProfilApiService);
  private readonly destroyRef = inject(DestroyRef);

// Hier steht die Adresse vom geladenen Bild, sonst null
  bildUrl: string | null = null;

  ngOnInit(): void {
    // Wenn das Bild auf der Profilseite geändert wird, hier neu laden
    this.profilApi.bildGeaendert$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.ladeBild());
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Sobald die User-Daten da sind, Bild laden
    if (changes['user']) {
      this.ladeBild();
    }
  }

  private ladeBild(): void {
    if (this.bildUrl) {
      URL.revokeObjectURL(this.bildUrl);
      this.bildUrl = null;
    }

    // Kein Bild vorhanden, dann bleiben die Initialen
    if (!this.user?.profilbildUrl) {
      return;
    }

    // Bild richtig laden, mit Anmeldung, wie auf der Profilseite
    this.profilApi.ladeProfilbild()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (bild) => {
          this.bildUrl = URL.createObjectURL(bild);
        },
        error: () => {
          this.bildUrl = null;
        }
      });
  }



    constructor(private authService: AuthService, private router: Router) { }
    toggleProfileMenu(): void {
        this.profileMenuOpen = !this.profileMenuOpen;
    }
    closeProfileMenu(): void {
        this.profileMenuOpen = false;
    }

  // Dokumente gibt es nur für Studenten
  get istStudent(): boolean {
    return this.authService.hasRole('ROLE_STUDENT');
  }

    get initials(): string {
        if (!this.user?.name) {
            return 'ST';
        }
        return this.user.name
            .split(' ')
            .map(part => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    }
    logout(): void {
        this.authService.clearToken();
        this.router.navigate(['/']);
    }



    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent): void {
        const target = event.target as HTMLElement;
        if (!target.closest('.profile-container')) {
            this.closeProfileMenu();
        }
    }
}
