// December at the wishing fountain: twenty-four doors. Open today's, and
// tuck little notes behind the ones still to come.

import './advent.css';
import { api, type AdventDoor, type AdventState, type Slot } from '../net/api';
import { localDay } from '../shared/stories';
import { esc, SharedCard } from './base';

export class AdventCard extends SharedCard<AdventState> {
  protected icon = '🎄';
  protected title = 'December doors';
  protected pollMs = 15_000;
  /** the door being looked at (0: the whole calendar) */
  private at = 0;
  private fresh = 0;

  protected reset() {
    this.at = 0;
    this.fresh = 0;
  }
  protected extraKey() {
    return [this.at, this.fresh];
  }
  protected load(slot: Slot) {
    return api.advent.get(slot, localDay());
  }

  protected html(s: AdventState) {
    const { them } = this.names();
    if (!s.season) return this.head(`<p class="muted">The doors come out at the fountain on the first of December.</p>`);
    const door = s.doors.find((d) => d.d === this.at);
    if (door) return this.doorHtml(door, them) + this.errorHtml();
    const left = s.doors.filter((d) => d.state === 'ready').length;
    const sub = s.today > 24 ? 'All the doors are open. What a December.' : left ? `${left === 1 ? "Today's door is" : `${left} doors are`} ready to open.` : `All caught up. Tuck a note behind a door for ${them}.`;
    return `${this.head(`<p class="muted">${sub}</p>`)}
      <div class="adv-grid">${s.doors
        .map(
          (d) =>
            `<button class="adv-door ${d.state} ${d.d === s.today ? 'today' : ''}" data-door="${d.d}" aria-label="Door ${d.d}${d.state === 'ready' ? ', ready to open' : d.state === 'open' ? ', opened' : ''}">
               <b>${d.d}</b>${d.state === 'open' ? `<span>${d.theirs ? '💌' : '✨'}</span>` : d.sealed ? '<span>🎁</span>' : d.mine ? '<span>✍️</span>' : ''}
             </button>`,
        )
        .join('')}</div>
      <p class="adv-key">🎁 ${them} left something · ✍️ you left something</p>${this.errorHtml()}`;
  }

  private doorHtml(d: AdventDoor, them: string) {
    const back = `<button class="adv-back" data-back>‹ All the doors</button>`;
    if (d.state === 'ready')
      return `${back}<div class="adv-big ready"><b>${d.d}</b></div>
        <p class="muted">${d.sealed ? `${them} tucked something behind this one.` : 'Something small is waiting behind this one.'}</p>
        <button class="btn primary" data-open>Open the door</button>`;
    if (d.state === 'open') {
      const mine = d.mine ? `<div class="adv-note mine"><p class="adv-lab">You left for ${them}${d.read ? ' · read' : ''}</p><p>${esc(d.mine)}</p></div>` : '';
      return `${back}<div class="adv-big open ${this.fresh === d.d ? 'fresh' : ''}"><b>${d.d}</b></div>
        ${d.theirs ? `<div class="adv-note"><p class="adv-lab">From ${them}</p><p>${esc(d.theirs)}</p></div>` : `<div class="adv-note idea"><p class="adv-lab">For the two of you</p><p>${esc(d.idea ?? '')}</p></div>`}
        ${mine}`;
    }
    // its day hasn't come: a place to hide a note
    return `${back}<div class="adv-big"><b>${d.d}</b></div>
      <p class="muted">${d.sealed ? `🎁 ${them} already hid something here. ` : ''}Opens on the ${d.d}${nth(d.d)}. ${d.read ? '' : `Hide a note for ${them} behind it:`}</p>
      <div class="g-field"><textarea data-keep="adv-${d.d}" data-note maxlength="240" rows="3" placeholder="A memory, a promise, a silly joke…" aria-label="Your note for door ${d.d}">${esc(d.mine ?? '')}</textarea></div>
      <button class="btn primary" data-save>${d.mine ? 'Save the note' : 'Hide it behind the door'}</button>
      ${d.mine ? `<button class="adv-link" data-clear>Take my note back</button>` : ''}`;
  }

  protected wire(root: HTMLElement, slot: Slot) {
    const day = localDay();
    this.on('[data-door]', (el) => {
      this.at = Number(el.dataset.door);
      this.render();
      this.panels.el.scrollTop = 0;
    });
    this.on('[data-back]', () => {
      this.at = 0;
      this.render();
    });
    this.on('[data-open]', () => {
      const d = this.at;
      this.act(
        () => api.advent.open(slot, day, d),
        () => (this.fresh = d),
      );
    });
    const save = (clear: boolean) => {
      const box = root.querySelector<HTMLTextAreaElement>('[data-note]');
      const d = this.at;
      const note = clear ? '' : (box?.value.trim() ?? '');
      if (!clear && !note) return box?.focus();
      this.act(
        () => api.advent.write(slot, day, d, note),
        () => {
          this.clearKept(`adv-${d}`);
          this.at = 0;
        },
      );
    };
    this.on('[data-save]', () => save(false));
    this.on('[data-clear]', () => save(true));
  }
}

const nth = (n: number) => (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
