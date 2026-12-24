const statIconPaths = {
  Power: 'M3 8v8m3-11v14m12-14v14m3-11v8M6 12h12',
  Speed: 'm13 2-9 12h7l-1 8 10-12h-7l1-8Z',
  Defense: 'M12 2 4 5v6c0 5 3 8 8 11 5-3 8-6 8-11V5l-8-3Z',
  Tactics: 'M12 2v5m0 10v5M2 12h5m10 0h5M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  Combat: 'M5 19 18 6m-7 1 4-4h6v6l-4 4m-7-3 4 4m-12 0 8 8M3 21l3-3',
  Intelligence: 'M9 17v-1c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8v1H9Zm1 4h4M12 17v-6m-2-2 2 2 2-2',
  Utility: 'M3 8h18v12H3zM8 8V5h8v3M3 13h18m-9-1v3',
  Tech: 'M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M5 5h14v14H5zm5 5h4v4h-4z',
};

export function statIcon(stat) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true"><path d="${statIconPaths[stat]}"/></svg>`;
}
