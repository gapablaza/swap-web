import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

import { Collection, DEFAULT_COLLECTION_IMG } from 'src/app/core';
import { UIService } from 'src/app/shared';
import { AdLoaderComponent } from 'src/app/shared/components/ad-loader/ad-loader.component';
import { Location } from '@angular/common';

@Component({
    selector: 'app-collection-summary',
    templateUrl: './collection-summary.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        MatButtonModule,
        MatIconModule,
        AdLoaderComponent,
    ]
})
export class CollectionSummaryComponent {
  @Input() collection!: Collection;
  @Input() showBackButton = false;
  defaultCollectionImage = DEFAULT_COLLECTION_IMG;

  private uiSrv = inject(UIService);
  private location = inject(Location);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  onShare() {
    this.uiSrv.shareUrl();
  }

  get publisher() {
    return this.collection?.publisher?.data;
  }

  goBack(): void {
    const navigationId = this.router.lastSuccessfulNavigation?.id ?? 1;

    if (navigationId > 1) {
      this.location.back();
    } else {
      this.router.navigate(['../'], { relativeTo: this.route });
    }
  }
}
