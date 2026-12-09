// "Who's on this phone?" Opened from the menu when you switch: it asks who
// you are, then says hello.

import { api, type People, type Slot } from '../net/api';
import { SharedCard } from './base';

export class WhoCard extends SharedCard<{ people: People }> {
  protected icon = '👋';
  protected title = 'Hi there';
  protected pollMs = 0;
  /** called once someone picked themselves */
  onPicked: () => void = () => {};

  protected load(_slot: Slot) {
    return api.world();
  }
  protected html() {
    const { my, them } = this.names();
    return this.head(`<p class="muted">This phone knows you as <b>${my}</b> now. Everything ${them} leaves for you will show up here.</p>`) + '<button class="btn primary" data-done>Lovely</button>';
  }
  protected wire() {
    this.onPicked();
    this.on('[data-done]', () => this.panels.close());
  }
}
