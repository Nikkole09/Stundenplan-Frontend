import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-passwort-reset',
  imports: [FormsModule, RouterLink],
  templateUrl: './passwort-reset.html',
  styleUrl: './passwort-reset.css'
})
export class PasswortReset implements OnInit {

  token: string = '';

  neuesPasswort: string = '';
  passwortBestaetigung: string = '';

  passwortSichtbar: boolean = false;
  bestaetigungSichtbar: boolean = false;

  fehlermeldung: string = '';
  hinweis: string = '';

  constructor(private route: ActivatedRoute) {}

  // Reset-Token automatisch aus der URL übernehmen
  ngOnInit(): void {
    this.token =
      this.route.snapshot.queryParamMap.get('token') ?? '';
  }

  // Sichtbarkeit des neuen Passworts ändern
  passwortSichtbarkeitUmschalten(): void {
    this.passwortSichtbar = !this.passwortSichtbar;
  }

  // Sichtbarkeit der Passwortbestätigung ändern
  bestaetigungSichtbarkeitUmschalten(): void {
    this.bestaetigungSichtbar = !this.bestaetigungSichtbar;
  }

  // Eingaben des Formulars überprüfen
  passwortAendern(): void {

    this.fehlermeldung = '';
    this.hinweis = '';

    if (!this.token) {
      this.fehlermeldung = 'Der Reset-Token fehlt.';
      return;
    }

    if (!this.neuesPasswort || !this.passwortBestaetigung) {
      this.fehlermeldung = 'Bitte fülle beide Felder aus.';
      return;
    }

    if (this.neuesPasswort.length < 8) {
      this.fehlermeldung =
        'Das Passwort muss mindestens 8 Zeichen enthalten.';
      return;
    }

    if (this.neuesPasswort !== this.passwortBestaetigung) {
      this.fehlermeldung =
        'Die Passwörter stimmen nicht überein.';
      return;
    }

    // Die Backend-Anbindung erfolgt in Task #301.
    this.hinweis =
      'Die Eingaben sind gültig. Das Passwort wurde noch nicht geändert.';
  }
}