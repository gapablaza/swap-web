import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  OnInit,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';

import { Collection, SEOService } from 'src/app/core';
import { UserSummaryComponent } from '../user-summary/user-summary.component';
import {
  UserCollectionDetailsComponent,
  UserCollectionDetailsResult,
} from '../user-collection-details/user-collection-details.component';
import { UserCollectionsListComponent } from './user-collections-list.component';
import { userFeature } from '../store/user.state';
import { authFeature } from '../../auth/store/auth.state';
import { userActions } from '../store/user.actions';

@Component({
    selector: 'app-user-collections',
    templateUrl: './user-collections.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        MatProgressSpinnerModule,
        UserSummaryComponent,
        UserCollectionsListComponent,
    ]
})
export class UserCollectionsComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private dialog = inject(MatDialog);
  private SEOSrv = inject(SEOService);
  private destroyRef = inject(DestroyRef);

  private activeDialogRef: MatDialogRef<UserCollectionDetailsComponent> | null = null;

  authUser = this.store.selectSignal(authFeature.selectUser);
  user = this.store.selectSignal(userFeature.selectUser);
  collections = this.store.selectSignal(userFeature.selectCollections);
  isLoaded = this.store.selectSignal(userFeature.selectIsCollectionsLoaded);

  // Query Params como Signal
  queryParams = toSignal(this.route.queryParams);

  showEditButton = computed(() => {
    const auth = this.authUser();
    const current = this.user();
    return Boolean(auth && current && auth.id === current.id);
  });

  constructor() {
    // Sincronización SEO reactiva
    effect(() => {
      const current = this.user();
      if (current) {
        this.SEOSrv.set({
          title: `Colecciones agregadas por ${current.displayName} (ID ${current.id}) - Intercambia Láminas`,
          description: `Revisa el detalle de las colecciones agregadas por ${current.displayName} (ID ${current.id}).`,
          isCanonical: true,
        });
      }
    });

    // Deep Linking: Abre o cierra el modal según cambie ?viewCollection en la URL
    effect(() => {
      const loaded = this.isLoaded();
      const collectionList = this.collections();
      const params = this.queryParams();
      const targetId = params?.['viewCollection'] ? Number(params['viewCollection']) : null;

      if (!loaded || !collectionList.length) return;

      if (targetId) {
        const found = collectionList.find((c) => c.id === targetId);
        if (found && !this.activeDialogRef) {
          this.openDetailsModal(found);
        }
      } else if (!targetId && this.activeDialogRef) {
        this.activeDialogRef.close();
        this.activeDialogRef = null;
      }
    });
  }

  ngOnInit(): void {
    this.store.dispatch(userActions.loadUserCollections());
  }

  onOpenDetails(col: Collection) {
    // Actualiza la URL preservando los filtros existentes
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { viewCollection: col.id },
      queryParamsHandling: 'merge',
    });
  }

  private openDetailsModal(col: Collection): void {
    const dialogConfig: MatDialogConfig = {
      disableClose: false,
      autoFocus: true,
      panelClass: ['user-collection'],
      width: '80%',
      maxWidth: '1280px',
      data: { collection: col },
    };

    this.activeDialogRef = this.dialog.open(UserCollectionDetailsComponent, dialogConfig);

    this.activeDialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result: UserCollectionDetailsResult | undefined) => {
        this.activeDialogRef = null;

        if (result?.navigateTo) {
          this.router.navigate(result.navigateTo);
          return;
        }

        // Limpia el parámetro del modal al cerrarse manteniendo los filtros
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { viewCollection: null },
          queryParamsHandling: 'merge',
        });
      });
  }
}
