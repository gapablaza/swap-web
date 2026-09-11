import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { Collection, DEFAULT_COLLECTION_IMG } from 'src/app/core';
import { UIService } from 'src/app/shared';
import { AdLoaderComponent } from 'src/app/shared/components/ad-loader/ad-loader.component';

@Component({
    selector: 'app-collection-summary',
    templateUrl: './collection-summary.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        RouterLink,
        MatButtonModule,
        MatIconModule,
        AdLoaderComponent,
    ]
})
export class CollectionSummaryComponent {
  private uiSrv = inject(UIService);

  readonly collection = input.required<Collection>();
  readonly showBackButton = input<boolean>(false);

  readonly defaultCollectionImage = DEFAULT_COLLECTION_IMG;

  readonly publisher = computed(() => this.collection().publisher?.data);

  onShare() {
    this.uiSrv.shareUrl();
  }

  // goBack(): void {
  //   const navigationId = this.router.lastSuccessfulNavigation?.id ?? 1;

  //   if (navigationId > 1) {
  //     this.location.back();
  //   } else {
  //     this.router.navigate(['../'], { relativeTo: this.route });
  //   }
  // }
}
