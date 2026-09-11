import {
  ApplicationConfig,
  // Injectable,
  importProvidersFrom,
  inject,
  isDevMode,
} from '@angular/core';
import { ServiceWorkerModule } from '@angular/service-worker';
// import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, Router, withViewTransitions } from '@angular/router';

// import {
//   HAMMER_GESTURE_CONFIG,
//   HammerGestureConfig,
//   HammerModule,
//   // provideClientHydration,
//   // withNoHttpTransferCache,
// } from '@angular/platform-browser';

import { getApp, initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { provideDatabase, getDatabase } from '@angular/fire/database';
import {
  provideAuth,
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  getAuth,
} from '@angular/fire/auth';
import { getMessaging, provideMessaging } from '@angular/fire/messaging';

import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { provideState, provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { progressInterceptor } from 'ngx-progressbar/http';

import APP_ROUTES from './app.routes';
import { environment } from 'src/environments/environment';
import { CoreModule, errorInterceptor, tokenInterceptor } from './core';
import { SocialModule } from './shared';
import { authFeature } from './modules/auth/store/auth.state';
import { offlineFeature } from './modules/offline/store/offline.state';
import { AuthEffects } from './modules/auth/store/auth.effects';
import { OfflineEffects } from './modules/offline/store/offline.effects';

// @Injectable()
// export class MyHammerConfig extends HammerGestureConfig {
//   override overrides = <any>{
//     tap: { time: 500 },
//     press: { time: 501 },
//   };
// }

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([
        tokenInterceptor,
        errorInterceptor,
        progressInterceptor,
      ])
    ),
    // provideClientHydration(withNoHttpTransferCache()),
    provideRouter(
      APP_ROUTES,
      withViewTransitions({
        // Opcional: omite transiciones si el usuario prefiere reducir movimiento
        skipInitialTransition: true,
        onViewTransitionCreated: ({ transition, from, to }) => {
          // Extrae los segmentos de ruta ignorando queryParams y fragment
          const fromSegments = getPathSegments(from);
          const toSegments = getPathSegments(to);

          // Si el camino de la URL es idéntico (solo cambiaron queryParams por el modal), omitir animación
          if (fromSegments === toSegments) {
            transition.skipTransition();
          }
        },
      }),
    ),
    // provideAnimations(),

    provideStore(),
    provideState(authFeature),
    provideState(offlineFeature),
    provideEffects([AuthEffects, OfflineEffects]),
    ...(isDevMode()
      ? [
          provideStoreDevtools({
            maxAge: 25, // Retains last 25 states
            // trace: false, // If set to true, will include stack trace for every dispatched action
          }),
        ]
      : []),
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideMessaging(() => getMessaging()),
    provideAuth(() =>
      typeof document === 'undefined'
        ? getAuth(getApp())
        : initializeAuth(getApp(), {
            persistence: [
              indexedDBLocalPersistence,
              browserLocalPersistence,
              browserSessionPersistence,
            ],
          })
    ),
    provideDatabase(() => getDatabase()),
    importProvidersFrom(
      CoreModule,
      // HammerModule,
      SocialModule,

      ServiceWorkerModule.register('ngsw-worker.js', {
        enabled: environment.production,
        // Register the ServiceWorker as soon as the application is stable
        // or after 30 seconds (whichever comes first).
        registrationStrategy: 'registerWhenStable:30000',
      })
    ),
    // { provide: HAMMER_GESTURE_CONFIG, useClass: MyHammerConfig },
    {
      // https://stackoverflow.com/a/75107066
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: {
        subscriptSizing: 'dynamic',
      },
    },
  ],
};

/**
 * Función auxiliar para obtener la ruta completa como string plano sin queryParams
 */
function getPathSegments(snapshot: any): string {
  let segments: string[] = [];
  let current = snapshot.root;

  while (current) {
    if (current.url && current.url.length > 0) {
      segments.push(...current.url.map((segment: any) => segment.path));
    }
    // Navegamos al primer hijo primario
    current = current.children.find((child: any) => child.outlet === 'primary') || current.children[0];
  }

  return '/' + segments.join('/');
}
