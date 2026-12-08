// The arcade: little turn-by-turn games for two. Noughts and crosses, and
// four in a row. You take turns from your own phones.

import { type Body, HttpError, int, other, type People, type Row, type Slot } from './util';

type Kind = 'ttt' | 'c4';
const SIZE: Record<Kind, { cols: number; rows: number; need: number }> = {
  ttt: { cols: 3, rows: 3, need: 3 },
  c4: { cols: 7, rows: 6, need: 4 },
};

function kindOf(v: unknown): Kind {
  if (v === 'ttt' || v === 'c4') return v;
  throw new HttpError(400, 'Unknown game');
}

/** the winner and the winning cells, if there is one */
function winnerOf(board: string, kind: Kind): { who: Slot; cells: number[] } | null {
  const { cols, rows, need } = SIZE[kind];
  const at = (c: number, r: number) => (c >= 0 && c < cols && r >= 0 && r < rows ? board[r * cols + c] : '.');
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const who = at(c, r);
      if (who === '.') continue;
      for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
        const cells = [];
        for (let k = 0; k < need && at(c + dc * k, r + dr * k) === who; k++) cells.push((r + dr * k) * cols + c + dc * k);
        if (cells.length === need) return { who: who as Slot, cells };
      }
    }
  return null;
}

export class Arcade {
  constructor(
    private sql: SqlStorage,
    private people: () => People,
  ) {}

  get(me: Slot) {
    return this.state(me);
  }

  post(path: string, me: Slot, body: Body) {
    const kind = kindOf(body.kind);
    if (path === '/move') {
      const g = this.current(kind);
      if (Number(g.id) !== int(body.game)) throw new HttpError(409, 'That game is over');
      if (g.winner != null) throw new HttpError(409, 'That game is over');
      if (g.turn !== me) throw new HttpError(409, "It's not your turn yet");
      const { cols, rows } = SIZE[kind];
      const board = (g.board as string).split('');
      let cell = int(body.cell);
      if (kind === 'c4') {
        // drop into the lowest free spot of the column
        const col = cell;
        if (col < 0 || col >= cols) throw new HttpError(400, 'Bad move');
        cell = -1;
        for (let r = rows - 1; r >= 0; r--) if (board[r * cols + col] === '.') { cell = r * cols + col; break; }
        if (cell < 0) throw new HttpError(409, 'That column is full');
      } else if (cell < 0 || cell >= board.length || board[cell] !== '.') {
        throw new HttpError(409, 'That spot is taken');
      }
      board[cell] = me;
      const b = board.join('');
      const win = winnerOf(b, kind);
      const winner = win ? win.who : b.includes('.') ? null : 'draw';
      this.sql.exec(
        `UPDATE arcade_games SET board = ?, turn = ?, winner = ?, line = ?, last = ?, updated = ? WHERE id = ?`,
        b, other(me), winner, win ? JSON.stringify(win.cells) : null, cell, Date.now(), g.id,
      );
      return this.state(me);
    }
    if (path === '/new') {
      const g = this.current(kind);
      // if the other one already started a new game, just show it
      if (Number(g.id) === int(body.after)) {
        if (g.winner == null && (g.board as string).replace(/\./g, '').length > 1)
          throw new HttpError(409, 'Finish this game first');
        // take turns starting
        this.create(kind, other(g.first as Slot));
      }
      return this.state(me);
    }
    throw new HttpError(404, 'Not found');
  }

  private create(kind: Kind, first: Slot) {
    const { cols, rows } = SIZE[kind];
    this.sql.exec(
      `INSERT INTO arcade_games (kind, board, turn, first, created, updated) VALUES (?, ?, ?, ?, ?, ?)`,
      kind, '.'.repeat(cols * rows), first, first, Date.now(), Date.now(),
    );
  }

  private current(kind: Kind): Row {
    let g = this.sql.exec(`SELECT * FROM arcade_games WHERE kind = ? ORDER BY id DESC LIMIT 1`, kind).toArray()[0];
    if (!g) {
      this.create(kind, 'a');
      g = this.sql.exec(`SELECT * FROM arcade_games WHERE kind = ? ORDER BY id DESC LIMIT 1`, kind).toArray()[0];
    }
    return g;
  }

  /** games where it's your turn and the other one has already moved */
  yourTurn(me: Slot) {
    return (['ttt', 'c4'] as Kind[]).filter((k) => {
      const g = this.current(k);
      return g.winner == null && g.turn === me && g.last != null;
    });
  }

  private state(me: Slot) {
    const games = {} as Record<Kind, unknown>;
    const wins = {} as Record<Kind, { a: number; b: number; draw: number }>;
    for (const kind of ['ttt', 'c4'] as Kind[]) {
      const g = this.current(kind);
      games[kind] = {
        id: Number(g.id),
        board: g.board as string,
        turn: g.turn as Slot,
        first: g.first as Slot,
        winner: (g.winner as Slot | 'draw' | null) ?? null,
        line: g.line ? (JSON.parse(g.line as string) as number[]) : null,
        last: g.last == null ? null : Number(g.last),
        ...SIZE[kind],
      };
      const w = { a: 0, b: 0, draw: 0 };
      for (const r of this.sql.exec(`SELECT winner, COUNT(*) AS n FROM arcade_games WHERE kind = ? AND winner IS NOT NULL GROUP BY winner`, kind))
        w[r.winner as 'a' | 'b' | 'draw'] = Number(r.n);
      wins[kind] = w;
    }
    void me;
    return { people: this.people(), games, wins };
  }
}
