// Efek suara transisi logo, disusun langsung oleh program ini.
export async function whoosh() {
  const SR = 44100,
    len = 2.6,
    C = new OfflineAudioContext(2, SR * len, SR)
  const out = C.createDynamicsCompressor()
  out.threshold.value = -14
  out.ratio.value = 3
  out.connect(C.destination)
  const ir = C.createBuffer(2, SR * 2.4, SR)
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3)
  }
  const rev = C.createConvolver()
  rev.buffer = ir
  const wet = C.createGain()
  wet.gain.value = 0.25
  rev.connect(wet).connect(out)
  const nb = C.createBuffer(1, SR * 3, SR),
    nd = nb.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12)
  const amp = (t, a, d, rel, g, pan = 0, send = true) => {
    const G = C.createGain(),
      P = C.createStereoPanner()
    P.pan.value = pan
    G.gain.setValueAtTime(0, t)
    G.gain.linearRampToValueAtTime(g, t + a)
    G.gain.setTargetAtTime(g * 0.7, t + a, 0.25)
    G.gain.setTargetAtTime(0, t + d, rel)
    G.connect(P)
    P.connect(out)
    if (send) P.connect(rev)
    return G
  }
  const osc = (type, f, t, end, dst, det = 0) => {
    const o = C.createOscillator()
    o.type = type
    o.frequency.value = f
    o.detune.value = det
    o.connect(dst)
    o.start(t)
    o.stop(end)
    return o
  }
  const brass = (m, t, d, g, pan = 0, bright = 2600) => {
    const G = amp(t, 0.045, d, 0.09, g, pan),
      F = C.createBiquadFilter()
    F.type = 'lowpass'
    F.Q.value = 0.8
    F.frequency.setValueAtTime(350, t)
    F.frequency.linearRampToValueAtTime(bright, t + 0.09)
    F.frequency.setTargetAtTime(bright * 0.55, t + 0.1, 0.3)
    F.connect(G)
    ;[-7, 0, 8].forEach((x) => osc('sawtooth', hz(m), t, t + d + 0.7, F, x))
  }
  const drum = (t, f0, f1, d, g) => {
    const G = C.createGain()
    G.gain.setValueAtTime(g, t)
    G.gain.exponentialRampToValueAtTime(0.001, t + d)
    G.connect(out)
    const o = osc('sine', f0, t, t + d, G)
    o.frequency.setValueAtTime(f0, t)
    o.frequency.exponentialRampToValueAtTime(f1, t + d * 0.35)
    return G
  }
  const noise = (t, d, g, type, f, q = 0.7, send = false) => {
    const s = C.createBufferSource()
    s.buffer = nb
    const F = C.createBiquadFilter()
    F.type = type
    F.frequency.value = f
    F.Q.value = q
    const G = C.createGain()
    G.gain.setValueAtTime(g, t)
    G.gain.exponentialRampToValueAtTime(0.0008, t + d)
    s.connect(F).connect(G).connect(out)
    if (send) G.connect(rev)
    s.start(t, Math.random() * 0.4, d + 0.05)
  }
  const s = C.createBufferSource()
  s.buffer = nb
  const F = C.createBiquadFilter()
  F.type = 'bandpass'
  F.Q.value = 1.1
  F.frequency.setValueAtTime(250, 0)
  F.frequency.exponentialRampToValueAtTime(5200, 0.62)
  F.frequency.exponentialRampToValueAtTime(400, 0.95)
  F.frequency.setValueAtTime(400, 1.35)
  F.frequency.exponentialRampToValueAtTime(3800, 1.75)
  F.frequency.exponentialRampToValueAtTime(300, 2.2)
  const G = C.createGain()
  G.gain.setValueAtTime(0.001, 0)
  G.gain.exponentialRampToValueAtTime(0.9, 0.62)
  G.gain.exponentialRampToValueAtTime(0.02, 1)
  G.gain.setValueAtTime(0.02, 1.3)
  G.gain.exponentialRampToValueAtTime(0.5, 1.7)
  G.gain.exponentialRampToValueAtTime(0.001, 2.25)
  s.connect(F).connect(G).connect(out)
  s.start(0, 0, 2.4)
  drum(0.84, 170, 34, 1.1, 1).connect(rev)
  noise(0.84, 0.5, 0.45, 'lowpass', 1400, 0.7, true)
  ;[62, 69, 74].forEach((m, k) => brass(m, 0.84, 0.35, 0.09, (k - 1) * 0.4, 3500))
  const buf = await C.startRendering()
  let p = 0
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i]))
  }
  const f = (SR * 0.12) | 0
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    for (let i = 0; i < d.length; i++)
      d[i] = ((0.85 * Math.tanh((d[i] / p) * 2.1)) / Math.tanh(2.1)) * Math.min(1, (d.length - i) / f)
  }
  return buf
}
