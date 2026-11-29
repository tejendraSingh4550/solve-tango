import { Component, OnDestroy } from '@angular/core';

type Cell = 'sun' | 'moon' | null;
type Board = Cell[][];

@Component({
  selector: 'app-root', standalone: true,
  template: `
    <main class="shell">
      <header class="topbar"><a class="brand" href="#" aria-label="Solve Tango home"><span class="brand-mark">✳</span> tango<span class="brand-dot">.</span></a><div class="top-right"><span class="streak"><span>✦</span> DAILY PUZZLE</span><button class="icon-button" aria-label="How to play" (click)="showRules = !showRules">?</button></div></header>
      <section class="intro"><div class="eyebrow"><span class="live-dot"></span> YOUR DAILY MOMENT OF CLARITY</div><h1>Find your <em>rhythm.</em></h1><p>A little logic. A little light. A perfectly balanced grid.</p></section>
      <section class="game-layout">
        <div class="board-wrap">
          <div class="board-meta"><span class="tag">{{ difficulty }}</span><span class="date">PUZZLE NO. {{ puzzleNo }} <i>·</i> {{ today }}</span></div>
          <div class="board" role="grid" aria-label="Tango puzzle board" [class.shake]="shaking">
            @for (row of board; track $index; let r = $index) {
              @for (cell of row; track $index; let c = $index) {
                <button class="cell" role="gridcell" [attr.aria-label]="'Row ' + (r + 1) + ', column ' + (c + 1) + (cell ? ', ' + cell : ', empty')" [class.sun-cell]="cell === 'sun'" [class.moon-cell]="cell === 'moon'" [class.given]="isGiven(r,c)" [class.invalid]="isInvalid(r,c)" [disabled]="isGiven(r,c) || won" (click)="play(r,c)">
                  @if (cell === 'sun') { <span class="sun">☼</span> } @else if (cell === 'moon') { <span class="moon">☾</span> } @else { <span class="empty-dot"></span> }
                </button>
              }
            }
          </div>
          <div class="legend"><span><i class="legend-sun">☼</i> Sun</span><span><i class="legend-moon">☾</i> Moon</span><span><i class="legend-empty"></i> Empty</span></div>
        </div>
        <aside class="side-panel">
          <div class="panel-head"><div><span class="section-label">YOUR SESSION</span><h2>Stay in balance.</h2></div><span class="sparkle">✳</span></div>
          <div class="stats"><div class="stat"><span class="stat-label">TIME</span><strong>{{ time }}</strong></div><div class="stat"><span class="stat-label">MISTAKES</span><strong [class.warn]="mistakes > 0">{{ mistakes }}<small> / 3</small></strong></div></div>
          <div class="progress-label"><span>PUZZLE PROGRESS</span><span>{{ filledCount }} / 36</span></div><div class="progress-track"><div class="progress-fill" [style.width.%]="filledCount / 36 * 100"></div></div>
          <div class="rule-card"><div class="rule-title"><span class="rule-icon">✦</span> THE TWO RULES</div><ul><li><span>01</span> Every row and column gets <b>3 suns</b> and <b>3 moons.</b></li><li><span>02</span> Never place <b>3 matching symbols</b> in a row or column.</li></ul></div>
          <div class="actions"><button class="btn-primary" (click)="checkBoard()" [disabled]="won">{{ won ? 'Beautifully balanced ✓' : 'Check my board' }} <span>→</span></button><div class="action-row"><button class="btn-text" (click)="hint()" [disabled]="won">✧ <span>Get a hint</span></button><button class="btn-text" (click)="reset()">↺ <span>Start over</span></button></div><button class="solve-link" (click)="solve()" [disabled]="won">Show me the solution <span>↗</span></button></div>
          @if (message) { <div class="message" [class.success]="won">{{ message }}</div> }
        </aside>
      </section>
      <footer><span>MADE FOR THE IN-BETWEEN MOMENTS</span><span>TAKE A BREATH. TRUST YOUR INSTINCTS. <b>✳</b></span></footer>
      @if (showRules) { <div class="modal-backdrop" (click)="showRules = false"><div class="modal" (click)="$event.stopPropagation()"><button class="close" (click)="showRules = false">×</button><div class="sparkle">✳</div><span class="section-label">HOW TO PLAY</span><h2>Every symbol has its place.</h2><p>Fill each empty tile with a sun or moon. Every row and column needs exactly three of each. Never let three of the same symbol sit next to each other.</p><p>Click an empty tile to cycle through <b>sun → moon → empty.</b> Your puzzle is complete when the whole board is in balance.</p><button class="btn-primary" (click)="showRules = false">Got it <span>→</span></button></div></div> }
      @if (won) { <div class="win-toast"><span>✦</span><div><b>In perfect balance.</b><small>You found your rhythm today.</small></div></div> }
    </main>
  `
})
export class AppComponent implements OnDestroy {
  readonly puzzleNo = 284;
  readonly today = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date()).toUpperCase();
  readonly difficulty = 'EASY';
  readonly solution: Board = [
    ['sun','moon','sun','moon','moon','sun'], ['moon','sun','moon','sun','sun','moon'],
    ['sun','moon','moon','sun','sun','moon'], ['moon','sun','sun','moon','moon','sun'],
    ['sun','moon','sun','moon','sun','moon'], ['moon','sun','moon','sun','moon','sun']
  ];
  readonly givens: [number, number][] = [[0,0],[0,3],[1,1],[1,4],[2,2],[2,5],[3,0],[3,3],[4,1],[4,4],[5,2],[5,5]];
  board: Board = this.makeBoard();
  mistakes = 0; seconds = 0; won = false; showRules = false; message = ''; shaking = false;
  private timer = window.setInterval(() => this.seconds++, 1000);
  get filledCount(): number { return this.board.flat().filter(Boolean).length; }
  get time(): string { return `${String(Math.floor(this.seconds / 60)).padStart(2,'0')}:${String(this.seconds % 60).padStart(2,'0')}`; }
  private makeBoard(): Board { return this.solution.map((row, r) => row.map((cell, c) => this.givens.some(([gr,gc]) => gr === r && gc === c) ? cell : null)); }
  isGiven(r: number, c: number): boolean { return this.givens.some(([gr,gc]) => gr === r && gc === c); }
  private mismatches = new Set<string>();
  isInvalid(r: number, c: number): boolean { return this.mismatches.has(`${r}-${c}`); }
  play(r: number, c: number): void { const current = this.board[r][c]; this.board[r][c] = current === null ? 'sun' : current === 'sun' ? 'moon' : null; this.board = [...this.board]; this.mismatches.clear(); this.message = ''; }
  checkBoard(): void {
    this.mismatches.clear(); let errors = 0;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) if (this.board[r][c] && this.board[r][c] !== this.solution[r][c]) { this.mismatches.add(`${r}-${c}`); errors++; }
    if (this.filledCount < 36) { this.message = 'A few tiles are still waiting for their moment.'; this.pulse(); return; }
    if (errors) { this.mistakes++; this.message = 'Not quite in balance. Give it another look.'; this.pulse(); return; }
    this.won = true; this.message = 'A perfect balance. Nicely done!'; window.clearInterval(this.timer);
  }
  hint(): void { for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) if (!this.isGiven(r,c) && this.board[r][c] !== this.solution[r][c]) { this.board[r][c] = this.solution[r][c]; this.board = [...this.board]; this.message = 'One little nudge in the right direction.'; return; } }
  solve(): void { this.board = this.solution.map(row => [...row]); this.won = true; this.message = 'Here it is — every tile in harmony.'; window.clearInterval(this.timer); }
  reset(): void { this.board = this.makeBoard(); this.mistakes = 0; this.seconds = 0; this.won = false; this.message = ''; this.mismatches.clear(); window.clearInterval(this.timer); this.timer = window.setInterval(() => this.seconds++, 1000); }
  private pulse(): void { this.shaking = true; window.setTimeout(() => this.shaking = false, 350); }
  ngOnDestroy(): void { window.clearInterval(this.timer); }
}
