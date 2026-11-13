import { registerLocaleData } from '@angular/common';
import es from '@angular/common/locales/es';
import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    imports: [RouterLink, MatIconModule]
})
export class FooterComponent implements OnInit {
  version = environment.appVersion;

  ngOnInit(): void {
    registerLocaleData(es);
  }
}
