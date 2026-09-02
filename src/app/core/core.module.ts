import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  ApiService,
  AuthenticationService,
  CollectionService,
  ConnectionService,
  ItemService,
  JwtService,
  LocationService,
  MediaService,
  MessageService,
  NewCollectionService,
  OfflineService,
  PublisherService,
  ReportService,
  SearchService,
  SEOService,
  TrustScoreService,
  UserPersistenceService,
  UserService,
} from './services';
import { UIService } from '../shared';

@NgModule({
  declarations: [],
  imports: [CommonModule],
  providers: [
    ApiService,
    AuthenticationService,
    ConnectionService,
    JwtService,
    LocationService,
    OfflineService,
    SEOService,
    UIService,

    CollectionService,
    ItemService,
    MediaService,
    MessageService,
    NewCollectionService,
    PublisherService,
    ReportService,
    SearchService,
    TrustScoreService,
    UserPersistenceService,
    UserService,
  ],
})
export class CoreModule {}
