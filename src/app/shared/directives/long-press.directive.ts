import {
  Directive,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnDestroy,
  Output,
  inject
} from '@angular/core';

@Directive({
  selector: '[appLongPress]',
  standalone: true
})
export class LongPressDirective implements OnDestroy {
  @Input() thresholdMs = 500;
  @Output() appLongPress = new EventEmitter<void>();

  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private timeoutId?: number;
  private touchContextMenuTimeoutId?: number;
  private activePointerId?: number;
  private activePointerType?: string;
  private longPressTriggered = false;
  private suppressNextClick = false;
  private suppressTouchContextMenu = false;

  constructor() {
    this.hostElement.addEventListener('click', this.onCapturedClick, true);
    this.hostElement.addEventListener('contextmenu', this.onCapturedContextMenu, true);
  }

  @HostListener('pointerdown', ['$event'])
  onPointerDown(event: PointerEvent): void {
    // A new mouse or pen interaction must never inherit touch suppression.
    if (event.pointerType !== 'touch') {
      this.clearTouchContextMenuSuppression();
    }

    if (event.button !== 0 || !event.isPrimary) return;

    this.clearPressTimer();
    this.activePointerId = event.pointerId;
    this.activePointerType = event.pointerType;
    this.longPressTriggered = false;
    this.suppressNextClick = false;
    this.capturePointer(event.pointerId);

    if (event.pointerType === 'touch') {
      this.suppressTouchContextMenu = true;
    }

    this.timeoutId = window.setTimeout(() => {
      if (this.activePointerId !== event.pointerId) return;

      this.timeoutId = undefined;
      this.longPressTriggered = true;
      this.suppressNextClick = true;
      this.appLongPress.emit();
    }, this.thresholdMs);
  }

  @HostListener('pointerup', ['$event'])
  onPointerUp(event: PointerEvent): void {
    this.finishPointer(event, true);
  }

  @HostListener('pointermove', ['$event'])
  onPointerMove(event: PointerEvent): void {
    if (this.activePointerId !== event.pointerId) return;

    const bounds = this.hostElement.getBoundingClientRect();
    const isOutside =
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom;

    if (isOutside) {
      this.finishPointer(event, false);
    }
  }

  @HostListener('pointercancel', ['$event'])
  @HostListener('pointerleave', ['$event'])
  onPointerCancelled(event: PointerEvent): void {
    this.finishPointer(event, false);
  }

  ngOnDestroy(): void {
    this.clearPressTimer();
    this.clearTouchContextMenuSuppression();
    if (this.activePointerId !== undefined) {
      this.releasePointer(this.activePointerId);
    }
    this.hostElement.removeEventListener('click', this.onCapturedClick, true);
    this.hostElement.removeEventListener('contextmenu', this.onCapturedContextMenu, true);
  }

  private readonly onCapturedClick = (event: MouseEvent): void => {
    // detail === 0 identifies keyboard/programmatic activation, which must remain a normal click.
    if (!this.suppressNextClick || event.detail === 0) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    this.suppressNextClick = false;
  };

  private readonly onCapturedContextMenu = (event: MouseEvent): void => {
    if (!this.suppressTouchContextMenu) return;

    event.preventDefault();
    event.stopImmediatePropagation();
    this.clearTouchContextMenuSuppression();
  };

  private finishPointer(event: PointerEvent, preserveTouchContextMenu: boolean): void {
    if (this.activePointerId !== event.pointerId) return;

    const wasTouch = this.activePointerType === 'touch';
    const wasLongPress = this.longPressTriggered;
    this.clearPressTimer();
    this.releasePointer(event.pointerId);
    this.activePointerId = undefined;
    this.activePointerType = undefined;

    if (
      wasTouch &&
      wasLongPress &&
      preserveTouchContextMenu &&
      this.suppressTouchContextMenu
    ) {
      this.scheduleTouchContextMenuExpiry();
    } else {
      this.clearTouchContextMenuSuppression();
    }
  }

  private clearPressTimer(): void {
    if (this.timeoutId === undefined) return;

    window.clearTimeout(this.timeoutId);
    this.timeoutId = undefined;
  }

  private capturePointer(pointerId: number): void {
    try {
      this.hostElement.setPointerCapture(pointerId);
    } catch {
      // Synthetic PointerEvents used by tests cannot always be captured.
    }
  }

  private releasePointer(pointerId: number): void {
    try {
      if (this.hostElement.hasPointerCapture(pointerId)) {
        this.hostElement.releasePointerCapture(pointerId);
      }
    } catch {
      // The browser releases capture automatically when the element is removed.
    }
  }

  private scheduleTouchContextMenuExpiry(): void {
    if (this.touchContextMenuTimeoutId !== undefined) {
      window.clearTimeout(this.touchContextMenuTimeoutId);
    }

    this.touchContextMenuTimeoutId = window.setTimeout(() => {
      this.suppressTouchContextMenu = false;
      this.touchContextMenuTimeoutId = undefined;
    }, 1000);
  }

  private clearTouchContextMenuSuppression(): void {
    if (this.touchContextMenuTimeoutId !== undefined) {
      window.clearTimeout(this.touchContextMenuTimeoutId);
      this.touchContextMenuTimeoutId = undefined;
    }

    this.suppressTouchContextMenu = false;
  }
}
