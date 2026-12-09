// Turning on notifications for this phone, so a light from the lighthouse,
// a letter or a love note reaches you even when the app is closed.

import { api, type PushState, type Slot } from '../net/api';
import { pushStatus, turnOn, type PushStatus } from '../net/push';
import { DOTS, SharedCard } from './base';

export class NotifyCard extends SharedCard<PushState> {
  protected icon = '🔔';
  protected title = 'Notifications';
  protected pollMs = 0;
  private status: PushStatus | null = null;
  private tested = false;
  /** called when this phone's notifications turn on */
  onChange: () => void = () => {};

  protected reset() {
    this.status = null;
    this.tested = false;
  }
  protected extraKey() {
    return [this.status, this.tested];
  }
  protected async load(slot: Slot) {
    const [state, status] = await Promise.all([api.push.get(slot), pushStatus()]);
    this.status = status;
    return state;
  }

  protected html(s: PushState) {
    const { them } = this.names();
    const intro = `<p class="muted">A little ping on your phone when ${them} sends a light from the lighthouse, a letter or a love note.</p>`;
    let body = DOTS;
    if (this.status === 'on')
      body = `
        <p class="g-nudge">This phone is all set ✓</p>
        <button class="btn" data-test>${this.tested ? 'Sent! Check your phone' : 'Send me a test'}</button>`;
    else if (this.status === 'ask') body = `<button class="btn primary" data-on>Turn on notifications</button>`;
    else if (this.status === 'needs-home-screen')
      body = `
        <p class="nt-lead">On an iPhone this works from the Home Screen:</p>
        <ol class="nt-steps">
          <li>Tap the <b>Share</b> button in Safari.</li>
          <li>Choose <b>Add to Home Screen</b>.</li>
          <li>Open <b>Our Little World</b> from your Home Screen.</li>
          <li>Tap the bell there and turn notifications on.</li>
        </ol>`;
    else if (this.status === 'denied')
      body = `<p class="g-err">Notifications are switched off for this app. Turn them on in your phone's Settings, under Notifications, then come back.</p>`;
    else if (this.status === 'unsupported') body = `<p class="g-err">This browser can't show notifications. Try the app on your phone.</p>`;
    const theirs =
      this.status === 'on' && !s.theirs
        ? `<p class="muted">${them} hasn't turned theirs on yet. Until then they'll see what you send when they open the app.</p>`
        : '';
    return `${this.head(intro)}${this.errorHtml()}${body}${theirs}${this.footer()}`;
  }

  protected wire(_root: HTMLElement, slot: Slot) {
    this.wireCommon();
    this.on('[data-on]', async () => {
      // must run straight from the tap, or the phone won't ask
      try {
        this.status = await turnOn(slot);
        if (this.status === 'on') this.onChange();
        this.error = '';
      } catch {
        this.error = "That didn't work. Try again in a moment.";
      }
      await this.refresh();
      this.render(true);
    });
    this.on('[data-test]', () => this.act(() => api.push.test(slot), () => (this.tested = true)));
  }
}
