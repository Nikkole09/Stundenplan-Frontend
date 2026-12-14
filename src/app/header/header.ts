import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../core/theme.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {

  private themeService = inject(ThemeService);

  get darstellungsModus(): 'light' | 'dark' {
    return this.themeService.modus();
  }

  darstellungAendern(modus: 'light' | 'dark'): void {
    this.themeService.setzeModus(modus);
  }
}