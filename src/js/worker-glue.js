/* Worker-Nachrichten */
self.onmessage = function (e) {
  var d = e.data, out;
  try {
    if (d.type === 'bot') out = self.Engine.botMove(d);
    else if (d.type === 'analyze') out = self.Engine.analyze(d);
    else return;
    out.id = d.id; out.type = d.type;
    self.postMessage(out);
  } catch (err) {
    self.postMessage({ id: d.id, type: 'error', message: String(err && err.message || err) });
  }
};
