import { AsyncPipe, DecimalPipe, NgClass } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

import {
  DEFAULT_COLLECTION_IMG,
  DEFAULT_USER_PROFILE_IMG,
  TradesUser,
} from 'src/app/core';
import { DaysSinceLoginDirective, SlugifyPipe } from 'src/app/shared';
import { TrustBadgeComponent } from 'src/app/shared/components/trust-badge/trust-badge.component';

@Component({
    selector: 'app-trades-item',
    templateUrl: './trades-item.component.html',
    imports: [
        RouterLink,
        NgClass,
        AsyncPipe,
        DecimalPipe,
        MatButtonModule,
        MatIconModule,
        DaysSinceLoginDirective,
        TrustBadgeComponent,
        SlugifyPipe,
    ]
})
export class TradesItemComponent {
  user = input.required<TradesUser>();
  authUserPro = input<boolean>(false);

  defaultUserImage = DEFAULT_USER_PROFILE_IMG;
  defaultCollectionImage = DEFAULT_COLLECTION_IMG;

  get userData() {
    return this.user().userData;
  }
}
