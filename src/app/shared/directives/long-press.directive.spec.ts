import { Component } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { LongPressDirective } from './long-press.directive';

@Component({
  imports: [LongPressDirective],
  template: `
    <button
      appLongPress
      (appLongPress)="longPresses = longPresses + 1"
      (click)="clicks = clicks + 1"
      (contextmenu)="onContextMenu($event)">
      Item
    </button>
  `
})
class TestHostComponent {
  clicks = 0;
  longPresses = 0;
  contextMenus = 0;

  onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    this.contextMenus++;
  }
}

describe('LongPressDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;
  let button: HTMLButtonElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    button = fixture.nativeElement.querySelector('button');
    fixture.detectChanges();
  });

  it('allows a short primary click without emitting a long press', fakeAsync(() => {
    button.dispatchEvent(pointerEvent('pointerdown', 'mouse'));
    tick(499);
    button.dispatchEvent(pointerEvent('pointerup', 'mouse'));
    button.dispatchEvent(mouseEvent('click'));

    expect(host.longPresses).toBe(0);
    expect(host.clicks).toBe(1);
  }));

  it('emits once and cancels the generated mouse click after a long press', fakeAsync(() => {
    button.dispatchEvent(pointerEvent('pointerdown', 'mouse'));
    tick(500);
    button.dispatchEvent(pointerEvent('pointerup', 'mouse'));
    const click = mouseEvent('click');

    const dispatched = button.dispatchEvent(click);

    expect(host.longPresses).toBe(1);
    expect(host.clicks).toBe(0);
    expect(dispatched).toBeFalse();
    expect(click.defaultPrevented).toBeTrue();
  }));

  it('emits once for a touch long press and blocks its click and context menu', fakeAsync(() => {
    button.dispatchEvent(pointerEvent('pointerdown', 'touch'));
    tick(500);
    const contextMenu = mouseEvent('contextmenu');
    const contextMenuDispatched = button.dispatchEvent(contextMenu);
    button.dispatchEvent(pointerEvent('pointerup', 'touch'));
    const click = mouseEvent('click');
    const clickDispatched = button.dispatchEvent(click);

    expect(host.longPresses).toBe(1);
    expect(host.contextMenus).toBe(0);
    expect(contextMenuDispatched).toBeFalse();
    expect(contextMenu.defaultPrevented).toBeTrue();
    expect(host.clicks).toBe(0);
    expect(clickDispatched).toBeFalse();
  }));

  it('cancels a pending press when the pointer is cancelled or moved outside the button', fakeAsync(() => {
    button.dispatchEvent(pointerEvent('pointerdown', 'mouse'));
    button.dispatchEvent(pointerEvent('pointercancel', 'mouse'));
    tick(500);

    button.dispatchEvent(pointerEvent('pointerdown', 'mouse'));
    button.dispatchEvent(pointerEvent('pointermove', 'mouse', 0, -1, -1));
    tick(500);

    expect(host.longPresses).toBe(0);
  }));

  it('does not start a long press or block the context menu for a right click', fakeAsync(() => {
    button.dispatchEvent(pointerEvent('pointerdown', 'mouse', 2));
    tick(500);
    const contextMenu = mouseEvent('contextmenu');

    const dispatched = button.dispatchEvent(contextMenu);

    expect(host.longPresses).toBe(0);
    expect(host.contextMenus).toBe(1);
    expect(dispatched).toBeFalse();
  }));
});

function pointerEvent(
  type: string,
  pointerType: string,
  button = 0,
  clientX = 0,
  clientY = 0
): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    button,
    clientX,
    clientY,
    pointerId: 1,
    pointerType,
    isPrimary: true
  });
}

function mouseEvent(type: string): MouseEvent {
  return new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    detail: 1
  });
}
