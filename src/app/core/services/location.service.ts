import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { ApiService } from './api.service';
import { City, Country } from '../models';

@Injectable()
export class LocationService {
  readonly defaultCountryId = 46;

  constructor(private apiSrv: ApiService) {}

  getCountries(): Observable<Country[]> {
    return this.apiSrv.get('/v3/countries').pipe(
      map((response: any) => {
        const list = Array.isArray(response) ? response : response?.data ?? [];
        return list as Country[];
      })
    );
  }

  getCitiesByCountry(countryId: number): Observable<City[]> {
    return this.apiSrv.get(`/v3/countries/${countryId}/cities`).pipe(
      map((response: any) => {
        const list = Array.isArray(response) ? response : response?.data ?? [];
        return list as City[];
      })
    );
  }

  searchCities(countryId: number, query: string): Observable<City[]> {
    const params = new HttpParams().set('q', query.trim());

    return this.apiSrv.get(`/v3/countries/${countryId}/searchCities`, params).pipe(
      map((response: any) => {
        const list = Array.isArray(response) ? response : response?.data ?? [];
        return list as City[];
      })
    );
  }
}
