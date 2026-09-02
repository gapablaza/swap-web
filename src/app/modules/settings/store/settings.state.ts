import { createFeature, createReducer, on } from '@ngrx/store';

import { City, Country, User } from 'src/app/core';
import { settingsActions } from './settings.actions';

interface State {
  title: string;
  subtitle: string;

  countries: Country[];
  citySearchResults: City[];
  isCountriesLoading: boolean;
  isCitySearchLoading: boolean;

  updateEmailRequested: boolean;
  blacklist: User[];

  isLoaded: boolean;
  isProfileLoaded: boolean;
  isNotificationsLoaded: boolean;
  isDeleteLoaded: boolean;
  isConnectedLoaded: boolean;
  isBlacklistLoaded: boolean;

  isProcessing: boolean;
  error: string | null;
}

const initialState: State = {
  title: 'Editar perfil',
  subtitle: 'Define tus datos de acceso público',

  countries: [],
  citySearchResults: [],
  isCountriesLoading: false,
  isCitySearchLoading: false,

  updateEmailRequested: false,
  blacklist: [],

  isLoaded: false,
  isProfileLoaded: false,
  isNotificationsLoaded: false,
  isDeleteLoaded: false,
  isConnectedLoaded: false,
  isBlacklistLoaded: false,

  isProcessing: false,
  error: null,
};

export const settingsFeature = createFeature({
  name: 'settings',
  reducer: createReducer(
    initialState,

    // load sections
    on(settingsActions.loadSettings, (state) => ({
      ...state,
      isLoaded: true,
    })),
    on(settingsActions.loadProfile, (state) => ({
      ...state,
      title: 'Editar perfil',
      subtitle: 'Define tus datos de acceso público',
      isProfileLoaded: true,
    })),
    on(settingsActions.loadConnect, (state) => ({
      ...state,
      title: 'Conéctate',
      subtitle: 'Métodos adicionales de inicio',
      isConnectedLoaded: true,
    })),
    on(settingsActions.loadNotifications, (state) => ({
      ...state,
      title: 'Notificaciones',
      subtitle: 'Recibe información directo a tu email',
      isNotificationsLoaded: true,
    })),
    on(settingsActions.loadBlacklist, (state) => ({
      ...state,
      title: 'Bloqueados',
      subtitle: 'Lista de usuarios bloqueados',
      isBlacklistLoaded: true,
    })),
    on(settingsActions.loadDelete, (state) => ({
      ...state,
      title: 'Eliminar cuenta',
      subtitle: 'Eliminina de manera definitiva tus datos',
      isDeleteLoaded: true,
    })),

    // load countries
    on(settingsActions.loadCountries, (state) => ({
      ...state,
      isCountriesLoading: true,
      error: null,
    })),
    on(settingsActions.loadCountriesSuccess, (state, { countries }) => ({
      ...state,
      countries,
      isCountriesLoading: false,
    })),
    on(settingsActions.loadCountriesFailure, (state, { error }) => ({
      ...state,
      isCountriesLoading: false,
      error,
    })),

    // search cities
    on(settingsActions.searchCities, (state) => ({
      ...state,
      isCitySearchLoading: true,
      error: null,
    })),
    on(settingsActions.searchCitiesSuccess, (state, { cities }) => ({
      ...state,
      citySearchResults: cities,
      isCitySearchLoading: false,
    })),
    on(settingsActions.searchCitiesFailure, (state, { error }) => ({
      ...state,
      citySearchResults: [],
      isCitySearchLoading: false,
      error,
    })),
    on(settingsActions.clearCitySearchResults, (state) => ({
      ...state,
      citySearchResults: [],
      isCitySearchLoading: false,
    })),

    // update email
    on(settingsActions.updateEmail, (state) => ({
      ...state,
      isProcessing: true,
    })),
    on(settingsActions.updateEmailSuccess, (state) => ({
      ...state,
      updateEmailRequested: true,
      isProcessing: false,
    })),
    on(settingsActions.updateEmailFailure, (state) => ({
      ...state,
      isProcessing: false,
    })),

    // load blacklist
    on(settingsActions.loadBlacklist, (state) => ({
      ...state,
      isBlacklistLoaded: false,
    })),
    on(settingsActions.loadBlacklistSuccess, (state, { blacklist }) => ({
      ...state,
      blacklist,
      isBlacklistLoaded: true,
    })),
    on(settingsActions.loadBlacklistFailure, (state) => ({
      ...state,
      isBlacklistLoaded: true,
    })),

    // remove blacklist
    on(settingsActions.removeBlacklist, (state) => ({
      ...state,
      isProcessing: true,
    })),
    on(settingsActions.removeBlacklistSuccess, (state, { userId }) => ({
      ...state,
      blacklist: state.blacklist.filter((user) => user.id !== userId),
      isProcessing: false,
    })),
    on(settingsActions.removeBlacklistFailure, (state) => ({
      ...state,
      isProcessing: false,
    }))
  ),
});
