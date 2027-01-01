// Page replacement: FIFO, LRU, Optimal
function paging(refs, n, algo) {
  const frames = [], order = [], steps = [];
  let faults = 0;
  refs.forEach((page, i) => {
    const hit = frames.includes(page);
    if (hit) {
      if (algo === 'LRU') { order.splice(order.indexOf(page), 1); order.push(page); }
    } else {
      faults++;
      if (frames.length < n) frames.push(page);
      else {
        let victim;
        if (algo === 'OPT') {
          const next = f => { const k = refs.indexOf(f, i + 1); return k < 0 ? Infinity : k; };
          victim = frames.reduce((a, b) => next(b) > next(a) ? b : a);
          order.splice(order.indexOf(victim), 1);
        } else victim = order.shift();
        frames[frames.indexOf(victim)] = page;
      }
      order.push(page);
    }
    steps.push({ page, hit, frames: [...frames] });
  });
  return { steps, faults, hits: refs.length - faults };
}
// Contiguous allocation: First Fit, Best Fit, Worst Fit
function allocate(blocks, procs, algo) {
  const free = [...blocks];
  return procs.map(size => {
    let pick = -1;
    free.forEach((f, i) => {
      if (f < size) return;
      if (pick < 0 || (algo === 'best' && f < free[pick]) || (algo === 'worst' && f > free[pick])) pick = i;
    });
    if (pick >= 0) free[pick] -= size;
    return { size, block: pick, left: pick >= 0 ? free[pick] : null };
  });
}
if (typeof module !== 'undefined') module.exports = { paging, allocate };
