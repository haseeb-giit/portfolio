class MinHeap {
  constructor() { this.a = []; }
  push(item) {
    const a = this.a; a.push(item);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p][0] <= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]]; i = p;
    }
  }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        let m = i; const l = 2 * i + 1, r = l + 1;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]]; i = m;
      }
    }
    return top;
  }
  get size() { return this.a.length; }
}
class Trie {
  constructor() { this.root = {}; }
  insert(word) {
    let n = this.root;
    for (const c of word.toLowerCase()) n = n[c] || (n[c] = {});
    n.word = word;
  }
  startsWith(prefix) {
    let n = this.root;
    for (const c of prefix.toLowerCase()) { n = n[c]; if (!n) return []; }
    const out = [];
    (function walk(x) { if (x.word) out.push(x.word); for (const k in x) if (k !== 'word') walk(x[k]); })(n);
    return out;
  }
}
function buildGraph(edges) {
  const g = {};
  for (const [a, b, w] of edges) { (g[a] = g[a] || []).push([b, w]); (g[b] = g[b] || []).push([a, w]); }
  return g;
}
function dijkstra(graph, start, end) {
  const dist = { [start]: 0 }, prev = {}, heap = new MinHeap();
  heap.push([0, start]);
  while (heap.size) {
    const [d, node] = heap.pop();
    if (d > dist[node]) continue;
    if (node === end) break;
    for (const [next, w] of graph[node] || []) {
      const nd = d + w;
      if (nd < (dist[next] ?? Infinity)) { dist[next] = nd; prev[next] = node; heap.push([nd, next]); }
    }
  }
  if (dist[end] === undefined) return { path: [], distance: Infinity };
  const path = [end];
  while (path[0] !== start) path.unshift(prev[path[0]]);
  return { path, distance: dist[end] };
}
if (typeof module !== 'undefined') module.exports = { MinHeap, Trie, buildGraph, dijkstra };
