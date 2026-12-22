import { Component, computed, inject, signal } from '@angular/core';
import { ProfilApiService, type Profil } from '../core/services/profil-api.service';
import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-profil',
    templateUrl: './profil.html',
    styleUrl: './profil.css',
    imports: [FormsModule],
})
export class ProfilSeite {
    private readonly profilApi = inject(ProfilApiService);
    private readonly destroyRef = inject(DestroyRef);


    readonly profil = signal<Profil | null>(null);
    readonly fehlermeldung = signal('');
    readonly bildWirdGespeichert = signal(false);

    aktuellesPasswort = '';
    neuesPasswort = '';
    passwortBestaetigung = '';

    readonly passwortFehler = signal('');
    readonly passwortErfolg = signal('');
    readonly passwortWirdGespeichert = signal(false);

    //hier wird  URL vom Profilbild gespeichert
    readonly bildUrl = signal<string | null>(null);

    //merkt sich das gewählte Bild für später
    ausgewaehltesBild: File | null = null;

    // wenn man kein Profilbild , werden die Initialien angezeigt
    readonly initialen = computed(() => {
        const name = this.profil()?.name.trim() ?? '';

        return name.split(/\s+/)
            .slice(0, 2)
            .map((teil) => teil.charAt(0))
            .join('')
            .toUpperCase();
    });

    ngOnInit(): void {
        this.profilApi.ladeProfil().subscribe({
            next: (profil) => {
                this.profil.set(profil);

                // Schaut, ob ein Profilbild da ist.
                if (profil.profilbildUrl) {
                    this.ladeProfilbild();
                }
            },

            error: () => this.fehlermeldung.set('Das Profil konnte nicht geladen werden.'),
        });
    }

    // Profilbild wird aus dem Backend gealden
    ladeProfilbild(): void {
        this.profilApi.ladeProfilbild()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (bild) => {
                    this.bildUrl.set(URL.createObjectURL(bild));
                },
                error: () => {
                    this.fehlermeldung.set('Das Profilbild konnte nicht geladen werden.');
                }
            });
    }

    //auswahl eines Bildes
    bildAuswaehlen(event: Event): void {
        const input = event.target as HTMLInputElement;
        this.ausgewaehltesBild = input.files?.[0] ?? null;
        this.fehlermeldung.set('');
    }

    //hier wird das ausgewählte Profilbild gespeichert
    bildSpeichern(): void {
        if (this.bildWirdGespeichert()) {
            return;
        }
        if (!this.ausgewaehltesBild) {
            this.fehlermeldung.set('Bitte ein Bild auswählen.');
            return;
        }
        this.bildWirdGespeichert.set(true);
        this.fehlermeldung.set('');

        // ausgewähltes Bild wird and Backend geschickt , damit speichern kann
        this.profilApi.speichereProfilbild(this.ausgewaehltesBild)
            .pipe(
                takeUntilDestroyed(this.destroyRef),
                finalize(() => this.bildWirdGespeichert.set(false))
            )

            .subscribe({
                next: () => {
                    this.ausgewaehltesBild = null;
                    this.ladeProfilbild();
                },

                error: () => {
                    // hier wird eine Fehlermeldung angezeigt , wenn speichern nicht giing
                    this.fehlermeldung.set('Das Profilbild konnte nicht gespeichert werden.');
                }
            });

    }
    //hier wird das Profilbild entfernt
    bildEntfernen(): void {
        this.profilApi.entferneProfilbild().subscribe({
            next: () => {
                const url = this.bildUrl();

                // entfernt altes bild aus dem Speicher
                if (url) {
                    URL.revokeObjectURL(url);
                }

                // wenn Profilbild gelöscht wird , dann sieht man die Initialen wieder
                this.bildUrl.set(null);
                this.ausgewaehltesBild = null;
                this.fehlermeldung.set('');
            },
            error: () => {
                this.fehlermeldung.set('Das Profilbild konnte nicht entfernt werden.');
            }
        });

    }
    // Ändert das eigene Passwort.
    passwortAendern(): void {
        if (this.passwortWirdGespeichert()) {
            return;
        }

        this.passwortFehler.set('');
        this.passwortErfolg.set('');

        if (!this.aktuellesPasswort ||
            !this.neuesPasswort ||
            !this.passwortBestaetigung) {
            this.passwortFehler.set('Bitte alle Passwortfelder ausfüllen.');
            return;
        }

        if (this.neuesPasswort.length < 8 ||
            new TextEncoder().encode(this.neuesPasswort).length > 72) {
            this.passwortFehler.set(
                'Das neue Passwort muss mindestens 8 Zeichen haben '
                + 'und darf höchstens 72 UTF-8-Bytes lang sein.'
            );
            return;
        }

        if (this.neuesPasswort !== this.passwortBestaetigung) {
            this.passwortFehler.set(
                'Die neuen Passwörter stimmen nicht überein.'
            );
            return;
        }

        this.passwortWirdGespeichert.set(true);

        this.profilApi.passwortAendern(
            this.aktuellesPasswort,
            this.neuesPasswort,
            this.passwortBestaetigung
        ).pipe(
            takeUntilDestroyed(this.destroyRef),
            finalize(() => this.passwortWirdGespeichert.set(false))
        ).subscribe({
            next: () => {
                this.aktuellesPasswort = '';
                this.neuesPasswort = '';
                this.passwortBestaetigung = '';
                this.passwortErfolg.set('Dein Passwort wurde geändert.');
            },
            error: (fehler) => {
                if (fehler.status === 401) {
                    this.passwortFehler.set('Bitte melde dich erneut an.');
                } else if (fehler.status === 403) {
                    this.passwortFehler.set(
                        'Diese Funktion ist nur für Professor:innen verfügbar.'
                    );
                } else {
                    const meldung = fehler.error?.message;

                    this.passwortFehler.set(
                        typeof meldung === 'string'
                            ? meldung
                            : 'Das Passwort konnte nicht geändert werden.'
                    );
                }
            }
        });
    }

}