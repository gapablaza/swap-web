import { Component, DestroyRef, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ErrorStateMatcher } from '@angular/material/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
  ReactiveFormsModule,
  FormControl,
  AbstractControl,
  FormGroupDirective,
  NgForm,
} from '@angular/forms';
import {
  MatDialog,
  MatDialogConfig,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { Store } from '@ngrx/store';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  DEFAULT_USER_PROFILE_IMG,
  City,
  User,
} from 'src/app/core';
import { SettingsProfileImageComponent } from '../settings-profile-image/settings-profile-image.component';
import { authFeature } from '../../auth/store/auth.state';
import { settingsFeature } from '../store/settings.state';
import { settingsActions } from '../store/settings.actions';
import { authActions } from '../../auth/store/auth.actions';

export class CityErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(
    control: AbstractControl | null,
    form: FormGroupDirective | NgForm | null
  ): boolean {
    const cityId = form?.form.get('cityId');

    return !!cityId &&
      cityId.invalid &&
      (cityId.touched || !!form?.submitted);
  }
}

@Component({
  selector: 'app-settings-profile',
  templateUrl: './settings-profile.component.html',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatSlideToggleModule,
  ],
})
export class SettingsProfileComponent implements OnInit {
  authUser = this.store.selectSignal(authFeature.selectUser);
  countries = this.store.selectSignal(settingsFeature.selectCountries);
  cityOptions = this.store.selectSignal(settingsFeature.selectCitySearchResults);
  isCitySearchLoading = this.store.selectSignal(settingsFeature.selectIsCitySearchLoading);

  isLoaded = this.store.selectSignal(settingsFeature.selectIsProfileLoaded);
  isProcessing = this.store.selectSignal(authFeature.selectIsProcessing);

  defaultUserImage = DEFAULT_USER_PROFILE_IMG;

  @ViewChild('confirmDeleteDialog') deleteDialog!: TemplateRef<any>;

  cityErrorStateMatcher = new CityErrorStateMatcher();
  updateForm!: FormGroup;
  citySearchControl = new FormControl('');

  constructor(
    private store: Store,
    private dialog: MatDialog,
    private formBuilder: FormBuilder,
    private destroyRef: DestroyRef
  ) {}

  private initForm(user: User): void {
    this.updateForm = this.formBuilder.group({
      active: [user.active, Validators.required],
      name: [
        user.displayName,
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(40),
        ],
      ],
      countryId: [user.countryId, Validators.required],
      cityId: [user.cityId, Validators.required],
      bio: [user.bio, Validators.maxLength(400)],
    });

    this.citySearchControl.setValue(user.location_city ?? '', {
      emitEvent: false
    });
  }

  onCountryChange(countryId: number | null): void {
    this.updateForm.get('cityId')?.reset();
    this.updateForm.get('cityId')?.markAsUntouched();

    this.citySearchControl.reset('', { emitEvent: false });

    this.store.dispatch(
      settingsActions.clearCitySearchResults()
    );
  }

  onCitySelected(city: City): void {
    this.updateForm.get('cityId')?.setValue(city.id);
    this.citySearchControl.setValue(city.name, {
      emitEvent: false,
    });
  }

  ngOnInit(): void {
    this.store.dispatch(settingsActions.loadProfile());
    this.store.dispatch(settingsActions.loadCountries());

    this.initForm(this.authUser())

    this.citySearchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((value) => {
        const countryId = this.updateForm.get('countryId')?.value;

        // Al seleccionar una opción de mat-autocomplete,
        // temporalmente el control puede recibir un objeto City.
        if (typeof value !== 'string') {
          return;
        }

        // Cualquier modificación manual del texto invalida
        // la ciudad actualmente seleccionada.
        this.updateForm.get('cityId')?.setValue(null);
        this.updateForm.get('cityId')?.markAsTouched();

        const query = value.trim();

        if (!countryId || !query || query.length < 2) {
          this.store.dispatch(
            settingsActions.clearCitySearchResults()
          );
          return;
        }

        this.store.dispatch(
          settingsActions.searchCities({
            countryId,
            query,
          })
        );
      });
  }

  get form() {
    return this.updateForm.controls;
  }

  onSubmit() {
    if (this.updateForm.invalid) {
      this.updateForm.markAllAsTouched();
      return;
    }

    this.store.dispatch(
      authActions.updateProfile({
        active: this.updateForm.get('active')?.value,
        name: this.updateForm.get('name')?.value,
        bio: this.updateForm.get('bio')?.value,
        cityId: this.updateForm.get('cityId')?.value,
        countryId: this.updateForm.get('countryId')?.value,
      })
    );
  }

  onNewImage() {
    const dialogConfig = new MatDialogConfig();

    dialogConfig.disableClose = true;
    dialogConfig.autoFocus = true;
    dialogConfig.panelClass = ['profile-image'];
    dialogConfig.width = '375px';

    this.dialog.open(SettingsProfileImageComponent, dialogConfig);
  }

  onDeleteImage() {
    this.dialog.open(this.deleteDialog, { disableClose: true });
  }

  onConfirmDelete() {
    this.store.dispatch(authActions.removeAvatar());
  }
}
