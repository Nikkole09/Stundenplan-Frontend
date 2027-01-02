// Legt die Navigationswege der Angular-Anwendung fest.
import { Routes } from '@angular/router';
import { Startseite } from './startseite/startseite';
import { Dashboard } from './pages/dashboard/dashboard';
import { Login } from './user/login/login';
import { Registrierung } from './registrierung/registrierung';
import { PasswortZuruecksetzen } from './user/passwort-zuruecksetzen/passwort-zuruecksetzen';
import { Admin } from './admin/admin';
import { Statistik } from './statistik/statistik';
import { PasswortReset } from './passwort-reset/passwort-reset';
import { Semesterplan } from './pages/dashboard/semesterplan/semesterplan';
import { adminGuard } from './core/guards/admin-guard';
import { professorGuard } from './core/guards/professor-guard';
import { ProfilSeite } from './profil/profil';
import { DokumenteSeite } from './dokumente/dokumente';

//werden beide noch später benötigt, dann hier importieren
//import { Profile } from './pages/dashboard/profile/profile';


/**
 * Legt fest, welche Angular-Komponente unter welcher URL erreichbar ist.
 * Die eigentlichen Werte kommen aus den vorhandenen Services bzw. der API.
 */

export const routes: Routes = [
  { path: '', component: Startseite },
  { path: 'anmeldung', component: Login },
  { path: 'registrierung', component: Registrierung },
  { path: 'passwort-zuruecksetzen', component: PasswortZuruecksetzen },
  { path: 'admin', component: Admin, canActivate: [adminGuard] },
  { path: 'statistik', component: Statistik, canActivate: [professorGuard] },
  { path: 'uebersicht', component: Dashboard },
  { path: 'passwort-reset', component: PasswortReset },
  { path: 'passwort-neu-setzen', component: PasswortReset },
  { path: 'semesterplan', component: Semesterplan },
  { path: 'profil', component: ProfilSeite },
  { path: 'dokumente', component: DokumenteSeite },

  // Hier später die Team-Komponenten eintragen:
  // { path: 'profil', component: Profil },

  { path: '**', redirectTo: 'uebersicht' }
];
