/* Runs the hint solver off the UI thread. */
importScripts('rules.js', 'solver.js');
self.onmessage = function (e) {
  var d = e.data, result;
  if (d.op === 'alt') result = self.FC.solveAlternative(d.state, d.avoid, { maxMs: d.maxMs, perNodes: d.perNodes, maxCandidates: d.maxCandidates });
  else result = self.FC.solve(d.state, { maxNodes: d.maxNodes, maxMs: d.maxMs });
  self.postMessage({ id: d.id, result: result });
};
