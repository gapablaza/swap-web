import {
    AfterViewInit,
    Directive,
    ElementRef,
    EventEmitter,
    Input,
    OnDestroy,
    Output
  } from '@angular/core';

  import { fromEvent, Observable, Subscription } from 'rxjs';
  import { takeUntil, debounceTime, tap } from 'rxjs/operators';

  @Directive({
    selector: '[longPressV1]',
    standalone: true
})
  export class LongPressV1Directive implements AfterViewInit, OnDestroy {
    @Input() longPressV1 = 1000;
    @Output() longPress = new EventEmitter<MouseEvent>();

    sink: Subscription;

    mouseDown$: Observable<MouseEvent>;
    mouseUp$: Observable<MouseEvent>;

    constructor(private hostElement: ElementRef<HTMLElement>) {
      this.sink = new Subscription();

      this.mouseDown$ = this.bindMouseEvent('mousedown');
      this.mouseUp$ = this.bindMouseEvent('mouseup');
    }

    ngAfterViewInit() {
      this.sink.add(this.handleMouseDown());
    }

    ngOnDestroy() {
      this.sink.unsubscribe()
    }

    private bindMouseEvent(eventName: string): Observable<MouseEvent> {
      return fromEvent<MouseEvent>(this.hostElement.nativeElement, eventName);
    }

    private handleMouseDown(): Subscription {
      return this.mouseDown$
        .pipe(
          debounceTime(this.longPressV1),
          takeUntil(this.mouseUp$)
        )
        .subscribe({
          next: event => this.longPress.emit(event),
          complete: () => this.handleMouseDown()
        });
    }
  }
