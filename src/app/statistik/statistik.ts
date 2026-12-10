import { Component, inject, signal} from '@angular/core';
import { Subscription } from 'rxjs';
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
  private statistikAnfrage?: Subscription;

  readonly statistik = signal<StatistikResponse | null>(null);
  readonly fehlermeldung = signal('');

  ngOnInit(): void {
    this.ladeStatistik('WiSe 2025/26');
  }

  ladeStatistik(kohorte: string): void {
    this.statistikAnfrage?.unsubscribe();
    this.statistik.set(null);
    this.fehlermeldung.set('');

    this.statistikAnfrage = this.statistikApi.getStatistik(kohorte).subscribe({
      next: (daten) => {
        this.statistik.set(daten);
      },
      error: () => {
        this.fehlermeldung.set('Die Statistik konnte nicht geladen werden.');
      },
    });
  }

  ngOnDestroy(): void {
    this.statistikAnfrage?.unsubscribe();
  }
}
    