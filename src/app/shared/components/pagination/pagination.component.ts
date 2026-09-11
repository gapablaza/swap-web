import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  inject,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-pagination',
    templateUrl: './pagination.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [MatButtonModule, MatIconModule]
})
export class PaginationComponent {
  private readonly document = inject(DOCUMENT);

  pageSelected = input(1);
  lastPage = input.required<number>();
  scrollToTop = input(true);

  pageChange = output<number>();

  pageNumbers = computed(() => {
    return [...Array(this.lastPage()).keys()].map((i) => i + 1);
  });

  onPageChange(page: string | number) {
    const pageNumber = typeof page === 'number' ? page : parseInt(page, 10);

    if (!isNaN(pageNumber) && pageNumber !== this.pageSelected()) {
      this.pageChange.emit(pageNumber);

      if (this.scrollToTop()) {
        this.performScrollToTop();
      }
    }
  }

  private performScrollToTop() {
    // Timeout/microtask para asegurar que la vista actualizó o empezó la transición
    setTimeout(() => {
      const sidenavContent = this.document.querySelector('mat-sidenav-content');

      if (sidenavContent) {
        sidenavContent.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      } else {
        this.document.defaultView?.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      }
    }, 0);
  }
}
