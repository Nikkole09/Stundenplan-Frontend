import { Component, computed, inject, signal } from '@angular/core';
import { ProfilApiService, type Profil } from '../core/services/profil-api.service';
import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

@Component({
    selector: 'app-profil',
    templateUrl: './profil.html',
    styleUrl: './profil.css',
})
export class ProfilSeite {
    private readonly profilApi = inject(ProfilApiService);
    private readonly destroyRef = inject(DestroyRef);


    readonly profil = signal<Profil | null>(null);
    readonly fehlermeldung = signal('');
    readonly bildWirdGespeichert = signal(false);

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

}