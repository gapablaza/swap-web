import {
  ChangeDetectionStrategy,
  Component,
  computed,
  EventEmitter,
  input,
  Input,
  Output,
  signal,
} from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { Item } from 'src/app/core';
import { CollectionManageListControlsComponent } from './collection-manage-list-controls';
import { LongPressDirective } from 'src/app/shared';

export interface GroupedItems {
  section: string;
  items: Item[];
}

@Component({
    selector: 'app-collection-manage-list-buttons',
    templateUrl: './collection-manage-list-buttons.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        MatBadgeModule,
        MatButtonModule,
        MatIconModule,
        LongPressDirective,
        CollectionManageListControlsComponent,
    ]
})
export class CollectionManageListButtonsComponent {
  @Output() onSave = new EventEmitter<string>();
  @Output() onChangeMode = new EventEmitter<string>();
  @Output() onChangeShowInSections = new EventEmitter<boolean>();
  @Output() onChangeSectionsSortMode = new EventEmitter<'position' | 'alphabetical'>();

  listType = input.required<'wishlist' | 'tradelist'>();
  isSaving = input.required<boolean>();
  hasSections = signal(false);
  showGrouped = input<boolean>(false);
  sectionsSortMode = input<'position' | 'alphabetical'>('position');

  managedItems = signal<Item[]>([]);
  private groupedItems = signal<GroupedItems[]>([]);

  @Input({ alias: 'hasSections' })
  set hasSectionsInput(value: boolean) {
    this.hasSections.set(!!value);
  }

  @Input({ required: true })
  set items(items: Item[]) {
    const managedItems = items.map((item) => ({ ...item }));
    this.managedItems.set(managedItems);
    this.groupedItems.set(this.createGroups(managedItems));
  }

  private createGroups(items: Item[]): GroupedItems[] {
    const groups = new Map<string, Item[]>();

    for (const item of items) {
      const section = item.section?.trim() || '(Sin Sección)';
      const groupItems = groups.get(section) ?? [];
      groupItems.push(item);
      groups.set(section, groupItems);
    }

    return Array.from(groups, ([section, groupItems]) => ({
      section,
      items: groupItems.sort((a, b) => {
        const posA = a.position ?? Infinity;
        const posB = b.position ?? Infinity;
        return posA !== posB ? posA - posB : a.name.localeCompare(b.name);
      }),
    }));
  }

  readonly managedGroupedItems = computed(() => {
    const grouped = this.groupedItems();

    if (this.sectionsSortMode() !== 'alphabetical') {
      return grouped;
    }

    return [...grouped].sort((a, b) => a.section.localeCompare(b.section));
  });

  private refreshItems(): void {
    this.managedItems.update((items) => [...items]);
    this.groupedItems.update((groups) => [...groups]);
  }

  // private longPressTimeout: any;
  // private isLongPress = false;

  onToggleGroups() {
    if (this.hasSections()) {
      this.onChangeShowInSections.emit(!this.showGrouped());
    }
  }

  onToggleSortMode() {
    const newMode = this.sectionsSortMode() === 'position' ? 'alphabetical' : 'position';
    this.onChangeSectionsSortMode.emit(newMode);
  }

  onCheckList() {
    if (this.isSaving()) return;

    const listAttribute = this.listType();
    this.managedItems().forEach((item: Item) => {
      if (!item[listAttribute]) {
        item[listAttribute] = true;
        item[`${listAttribute}Quantity`] = 1;
      }
    });
    this.refreshItems();
  }

  onUncheckList() {
    if (this.isSaving()) return;

    const listAttribute = this.listType();
    this.managedItems().forEach((item: Item) => {
      if (item[listAttribute]) {
        item[listAttribute] = false;
        item[`${listAttribute}Quantity`] = 0;
      }
    });
    this.refreshItems();
  }

  onAdd(item: Item) {
    // if (this.isLongPress) {
    //   this.isLongPress = false;
    //   return;
    // }

    if (this.isSaving()) return;

    const listAttribute = this.listType();
    // if already in list, increment +1
    if (item[listAttribute]) {
      if ((item[`${listAttribute}Quantity`] || 0) < 99) {
        item[`${listAttribute}Quantity`] =
          (item[`${listAttribute}Quantity`] || 0) + 1;
      }
      // if not yet in list, add it
    } else {
      item[listAttribute] = true;
      item[`${listAttribute}Quantity`] = 1;
    }
    this.refreshItems();
  }

  onRemove(item: Item) {
    if (this.isSaving()) return;

    const listAttribute = this.listType();
    // if item already in list and quantity > 1, decrement -1
    if (item[listAttribute] && (item[`${listAttribute}Quantity`] || 0) > 1) {
      item[`${listAttribute}Quantity`] =
        (item[`${listAttribute}Quantity`] || 0) - 1;
      // if already in list, but once, remove from list
    } else if (item[listAttribute] && item[`${listAttribute}Quantity`] == 1) {
      item[`${listAttribute}Quantity`] = 0;
      item[listAttribute] = false;
    }
    this.refreshItems();
  }

  onRightClick(event: MouseEvent, item: Item) {
    event.preventDefault();
    this.onRemove(item);
  }

  // onHandleRemove(event: MouseEvent | TouchEvent, item: Item) {
  //   if (event instanceof MouseEvent && event.button === 2) {
  //     event.preventDefault();
  //     this.onRemove(item);
  //   }
  // }

  // onPressStart(event: MouseEvent | TouchEvent, item: Item) {
  //   // Ignoramos si no es el botón izquierdo del mouse
  //   if (event instanceof MouseEvent && event.button !== 0) {
  //     return;
  //   }

  //   event.preventDefault();
  //   this.isLongPress = false;

  //   this.longPressTimeout = setTimeout(() => {
  //     this.isLongPress = true;
  //     this.onRemove(item);
  //   }, 500); // Ajusta el tiempo de la pulsación larga según sea necesario
  // }

  // onPressEnd(event: MouseEvent | TouchEvent, item: Item) {
  //   event.preventDefault();
  //   clearTimeout(this.longPressTimeout);

  //   if (!this.isLongPress) {
  //     // Ignoramos si no es el botón izquierdo del mouse
  //     if (event instanceof MouseEvent && event.button !== 0) {
  //       return;
  //     }

  //     this.onAdd(item);
  //   }
  // }

  itemsToText(items: Item[]): string {
    const listAttribute = this.listType();
    let itemsInText = '';
    items.forEach((item: Item) => {
      if (item[listAttribute]) {
        if (itemsInText) {
          itemsInText += ',';
        }
        itemsInText += item.name;
        if ((item[`${listAttribute}Quantity`] || 0) > 1) {
          itemsInText += '(' + item[`${listAttribute}Quantity`] + ')';
        }
      }
    });
    return itemsInText;
  }

  getItemQuantity(item: Item, listType: 'wishlist' | 'tradelist'): number {
    return item[`${listType}Quantity`] || 0;
  }
}
