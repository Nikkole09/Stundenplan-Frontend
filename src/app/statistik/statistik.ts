import { Component, inject, signal} from '@angular/core';
import { StatistikApiService } from '../core/services/statistik-api.service';
import { StatistikResponse } from '../models/statistik.model';


@Component({
  selector: 'app-statistik',
  imports: [],
  templateUrl: './statistik.html',
  styleUrl: './statistik.css',
  
})
export class Statistik {
  private readonly statistikApi = inject(StatistikApiService);

  readonly statistik = signal<StatistikResponse | null>(null);
  readonly fehlermeldung = signal('');

  ngOnInit(): void {
    this.statistikApi.getStatistik('WiSe20').subscribe({
      next: (daten) => {
        this.statistik.set(daten);
      },
      error: () => {
        this.fehlermeldung.set('Die Statistik konnte nicht geladen werden.');
      },
    });
  }

}
