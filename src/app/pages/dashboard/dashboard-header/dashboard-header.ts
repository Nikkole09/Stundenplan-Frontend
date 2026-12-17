import { Component, HostListener, Input,inject  } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { DashboardUser } from '../../../models/dashboard.model';
import { ThemeService } from '../../../core/theme.service';
import { NotenspiegelImportDialog } from '../../../notenspiegel-import-dialog/notenspiegel-import-dialog';

/**
 * Darstellung und Interaktion der Seite.
 * Zeigt die Navigation, den Avatar und das Profilmenü.
 * Die eigentlichen Werte kommen aus den vorhandenen Services bzw. der API.
 */
@Component({
    selector: 'app-dashboard-header',
    standalone: true,
    imports: [RouterLink, RouterLinkActive, NotenspiegelImportDialog],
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

  notenspiegelDialogGeoeffnet = false;
  notenspiegelImportErfolgreich = false;

    constructor(private authService: AuthService, private router: Router) { }
    toggleProfileMenu(): void {
        this.profileMenuOpen = !this.profileMenuOpen;
    }
    closeProfileMenu(): void {
        this.profileMenuOpen = false;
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

  notenspiegelImportOeffnen(): void {
    this.notenspiegelImportErfolgreich = false;
    this.notenspiegelDialogGeoeffnet = true;
  }

  // Schließt den Dialog, ohne etwas zu speichern
  notenspiegelImportSchliessen(): void {
    this.notenspiegelDialogGeoeffnet = false;

    // Nach erfolgreichem Import Seite neu laden, damit neue Noten sichtbar sind
    if (this.notenspiegelImportErfolgreich) {
      window.location.reload();
    }
  }

  // Wird aufgerufen, wenn der Import erfolgreich war
  notenspiegelImportiert(): void {
    this.notenspiegelImportErfolgreich = true;
  }


    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent): void {
        const target = event.target as HTMLElement;
        if (!target.closest('.profile-container')) {
            this.closeProfileMenu();
        }
    }
}
