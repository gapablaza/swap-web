import { Component, ViewEncapsulation } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
    selector: 'app-new-collection',
    templateUrl: './new-collection.component.html',
    styleUrls: ['./new-collection.component.scss'],
    encapsulation: ViewEncapsulation.None,
    imports: [RouterOutlet]
})
export class NewCollectionComponent {}
