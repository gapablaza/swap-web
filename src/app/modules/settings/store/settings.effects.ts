import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of, switchMap, tap, withLatestFrom } from 'rxjs';

import {
  AuthenticationService,
  LocationService,
  UserService,
} from 'src/app/core';
import { UIService } from 'src/app/shared';
import { settingsActions } from './settings.actions';
import { settingsFeature } from './settings.state';
import { Store } from '@ngrx/store';

@Injectable()
export class SettingsEffects {
  loadCountries$ = createEffect(() =>
    this.actions$.pipe(
      ofType(settingsActions.loadCountries),
      withLatestFrom(this.store.select(settingsFeature.selectCountries)),
      exhaustMap(([action, countries]) => {
        // si los países ya están en el Store, no se hace la petición
        if (countries.length > 0) {
          return of(
            settingsActions.loadCountriesSuccess({ countries })
          );
        }

        return this.locationSrv.getCountries().pipe(
          map((countries) => settingsActions.loadCountriesSuccess({ countries })),
          catchError((error) => {
            let errorMsg = 'No se pudo cargar la lista de países';
            if (error?.error?.message) {
              errorMsg += ' - ' + error.error.message;
            }

            return of(settingsActions.loadCountriesFailure({ error: errorMsg }));
          })
        )
      }
      )
    )
  );

  searchCities$ = createEffect(() =>
    this.actions$.pipe(
      ofType(settingsActions.searchCities),
      switchMap(({ countryId, query }) =>
        this.locationSrv.searchCities(countryId, query).pipe(
          map((cities) =>
            settingsActions.searchCitiesSuccess({ cities })
          ),
          catchError((error) =>
            of(
              settingsActions.searchCitiesFailure({
                error: error?.error?.message ?? 'No se pudieron buscar las ciudades',
              })
            )
          )
        )
      )
    )
  );

  // update email
  updateEmail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(settingsActions.updateEmail),
      map((action) => action.email),
      exhaustMap((email) =>
        this.authSrv.changeEmail(email).pipe(
          map((message) => settingsActions.updateEmailSuccess({ message })),
          catchError((error) => {
            let errorMsg = 'No se pudo llevar a cabo tu solicitud';
            if (error.error && error.error.message && error.error.fields) {
              errorMsg = `${error.error.message}: `;
              for (const prop in error.error.fields) {
                if (
                  Object.prototype.hasOwnProperty.call(error.error.fields, prop)
                ) {
                  errorMsg +=
                    '- ' + (error.error.fields[prop] as []).join(' -') + '. ';
                }
              }
            }

            return of(
              settingsActions.updateEmailFailure({
                error: errorMsg,
              })
            );
          })
        )
      )
    )
  );

  // load blacklist
  loadBlacklist$ = createEffect(() =>
    this.actions$.pipe(
      ofType(settingsActions.loadBlacklist),
      exhaustMap(() =>
        this.userSrv.getBlacklist().pipe(
          map((blacklist) => settingsActions.loadBlacklistSuccess({ blacklist })),
          catchError((error) => {
            let errorMsg = 'No se pudo llevar a cabo tu solicitud';
            if (error.error && error.error.message) {
              errorMsg += ' - ' + error.error.message;
            }
            return of(
              settingsActions.loadBlacklistFailure({ error: errorMsg })
            );
          })
        )
      )
    )
  );

  // remove blacklist
  removeBlacklist$ = createEffect(() =>
    this.actions$.pipe(
      ofType(settingsActions.removeBlacklist),
      map((action) => action.userId),
      exhaustMap((userId) =>
        this.userSrv.removeFromBlacklist(userId).pipe(
          map((message) => settingsActions.removeBlacklistSuccess({ message, userId })),
          catchError((error) =>
            of(settingsActions.removeBlacklistFailure({ error }))
          )
        )
      )
    )
  );

  showSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          settingsActions.updateEmailSuccess,
          settingsActions.removeBlacklistSuccess
        ),
        map((action) => action.message),
        tap((message) => {
          this.uiSrv.showSuccess(message);
        })
      ),
    { dispatch: false }
  );

  showError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          settingsActions.updateEmailFailure,
          settingsActions.removeBlacklistFailure,
          settingsActions.loadCountriesFailure
        ),
        map((action) => action.error),
        tap((error) => {
          this.uiSrv.showError(error);
        })
      ),
    { dispatch: false }
  );

  constructor(
    private actions$: Actions,
    private store: Store,
    private authSrv: AuthenticationService,
    private locationSrv: LocationService,
    private userSrv: UserService,
    private uiSrv: UIService
  ) {}
}
