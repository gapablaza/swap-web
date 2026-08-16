import { NgClass } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, inject, input, TemplateRef, ViewChild } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import { MatDialog, MatDialogModule } from "@angular/material/dialog";
import { MatIconModule } from "@angular/material/icon";

import { TRUST_CATEGORY_METADATA } from "src/app/core";
import { TrustScoreService } from "src/app/core/services/trust-score.service";

@Component({
    selector: 'app-trust-badge',
    templateUrl: './trust-badge.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        NgClass,
        MatButtonModule,
        MatDialogModule,
        MatIconModule
    ]
})
export class TrustBadgeComponent {
  readonly trustScore = input<number | null | undefined>(null);
  readonly extended = input<boolean>(false);
  private readonly trustScoreService = inject(TrustScoreService);
  private readonly dialog = inject(MatDialog);

  @ViewChild('showInfoDialog') showInfoDialog!: TemplateRef<any>;

  readonly category = computed(() =>
    this.trustScoreService.getCategory(this.trustScore())
  );

  readonly metadata = computed(() => {
    const category = this.category();

    return category === 'none'
      ? null
      : TRUST_CATEGORY_METADATA[category];
  });

  openInfo(): void {
    const category = this.category();

    if (category === 'none') {
      return;
    }

    this.dialog.open(this.showInfoDialog, {
      data: category,
      width: '520px',
      maxWidth: 'calc(100vw - 32px)',
    });
  }
}
