export interface SearchCommand { id: string; title: string; keywords?: string[]; group?: string }
export interface ScoredCommand { command: SearchCommand; score: number; spans: Array<[number, number]> }

export function fuzzyMatch(query: string, text: string): { score: number; spans: Array<[number, number]> } {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (!q) return { score: 0, spans: [] };
  let bestScore = -1;
  let bestSpans: Array<[number, number]> = [];
  for (let start = 0; start < t.length; start += 1) {
    let qi = 0; let last = -1; let penalty = 0;
    const spans: Array<[number, number]> = [];
    for (let i = start; i < t.length && qi < q.length; i += 1) {
      if (t[i] === q[qi]) {
        if (last >= 0 && i > last + 1) penalty += i - last - 1;
        spans.push([i, i + 1]); last = i; qi += 1;
      }
    }
    if (qi === q.length) {
      const bonus = spans.filter(([s]) => s === 0 || /[\s\-_\/]/.test(t[s - 1] ?? "")).length * 10;
      const score = 100 - penalty * 3 + bonus - start;
      if (score > bestScore) { bestScore = score; bestSpans = spans; }
    }
  }
  return bestScore < 0 ? { score: -1, spans: [] } : { score: bestScore, spans: bestSpans };
}

export class CommandIndex {
  constructor(private commands: SearchCommand[]) {}
  search(query: string, limit = 20): ScoredCommand[] {
    if (!query.trim()) return this.commands.slice(0, limit).map((command) => ({ command, score: 0, spans: [] }));
    const results: ScoredCommand[] = [];
    for (const command of this.commands) {
      let best = { score: -1, spans: [] as Array<[number, number]> };
      for (const candidate of [command.title, command.group ?? "", ...(command.keywords ?? [])]) {
        const match = fuzzyMatch(query, candidate);
        if (match.score > best.score) best = match;
      }
      if (best.score >= 0) results.push({ command, score: best.score, spans: best.spans });
    }
    return results.sort((a, b) => b.score - a.score || a.command.title.localeCompare(b.command.title)).slice(0, limit);
  }
}

export interface PaletteNavState { activeIndex: number; query: string }

export function reducePaletteNav(state: PaletteNavState, key: string, resultCount: number): PaletteNavState {
  if (resultCount <= 0) return { ...state, activeIndex: 0 };
  if (key === "ArrowDown") return { ...state, activeIndex: Math.min(resultCount - 1, state.activeIndex + 1) };
  if (key === "ArrowUp") return { ...state, activeIndex: Math.max(0, state.activeIndex - 1) };
  if (key === "Home") return { ...state, activeIndex: 0 };
  if (key === "End") return { ...state, activeIndex: resultCount - 1 };
  return state;
}

export function activeCommand(results: ScoredCommand[], state: PaletteNavState): SearchCommand | undefined {
  return results[Math.max(0, Math.min(state.activeIndex, results.length - 1))]?.command;
}
