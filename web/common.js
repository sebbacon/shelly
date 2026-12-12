// Shared by every page (loaded as a plain script, so these are globals): the header and
// navigation, talking to the Worker, formatting, and the line chart.
const TZ = "Europe/London";
const NS = "http://www.w3.org/2000/svg";
const $ = (id) => document.getElementById(id);
const css = (v) => getComputedStyle(document.querySelector(".viz-root")).getPropertyValue(v).trim();
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n, d = 1) => n.toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });
const time = (iso) => new Date(iso).toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const when = (iso) => new Date(iso).toLocaleString("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** "just now", "12 min ago", "3 h ago", "2 days ago". */
function ago(iso, now = Date.now()) {
  const minutes = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 48 * 60) return `${Math.round(minutes / 60)} h ago`;
  return `${Math.round(minutes / 1440)} days ago`;
}

// What each stored metric is called on the page, its unit and decimal places. A metric of a
// second component ("output:1") is shown with its number.
const METRICS = {
  temperature: ["Temperature", "°C", 1],
  humidity: ["Humidity", "%", 0],
  battery: ["Battery", "%", 0],
  battery_voltage: ["Battery voltage", "V", 2],
  output: ["Switch", "", 0],
  power: ["Power", "W", 1],
  voltage: ["Mains voltage", "V", 0],
  current: ["Current", "A", 2],
  energy: ["Energy used", "Wh", 0],
  device_temperature: ["Device temperature", "°C", 1],
  rssi: ["Wi-Fi signal", "dBm", 0],
};
function metricInfo(key) {
  const [name, n] = key.split(":");
  const [label, unit, digits] = METRICS[name];
  return { label: n ? `${label} ${n}` : label, unit, digits, onOff: name === "output" };
}
const metricValue = (key, value) => {
  const m = metricInfo(key);
  return m.onOff ? (value ? "On" : "Off") : `${fmt(value, m.digits)}<small>${m.unit}</small>`;
};
/** The metrics a device card leads with; the rest are on its page. */
const HEADLINE = ["temperature", "humidity", "output", "power", "battery"];

const deviceName = (d) => d.name || d.info?.name || d.id;
/** A plug-in device holds its connection; a battery one only connects to report, so say when it last did. */
function connectionPill(d, now) {
  if (d.connected) return '<span class="pill ok">Connected</span>';
  const quiet = now - Date.parse(d.last_seen) > 6 * 3_600_000;
  return `<span class="pill ${quiet ? "warn" : ""}">Last heard ${ago(d.last_seen, now)}</span>`;
}

// --- header and navigation -----------------------------------------------------------------
const PAGES = [["/", "Home"], ["/settings", "Settings"]];
(function top() {
  const here = location.pathname.replace(/(\/index)?(\.html)?\/?$/, "") || "/";
  $("top").innerHTML = `
  <header><h1>Home</h1><div class="fresh" id="fresh"></div></header>
  <nav class="nav" aria-label="Pages">${PAGES.map(([href, label]) => `<a href="${href}"${href === here ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
  <div class="card error" id="error" hidden role="alert"></div>`;
  document.querySelector(".viz-root").insertAdjacentHTML("beforeend", '<div class="tip" id="tip"></div>');
})();

function showError(error) {
  $("error").textContent = error.message;
  $("error").hidden = false;
}

/** Fetch JSON from the Worker. A lapsed session goes to the sign-in page; other failures throw the Worker's message. */
async function requestJSON(path, init) {
  const response = await fetch(path, { cache: "no-store", ...init });
  if (response.status === 401) {
    location.href = `/login?next=${encodeURIComponent(location.pathname + location.search)}`;
    throw new Error("Signing in…");
  }
  const text = await response.text();
  if (!response.ok) throw new Error(text.startsWith("{") ? JSON.parse(text).error : `${path} answered ${response.status}`);
  $("error").hidden = true;
  return JSON.parse(text);
}
const getJSON = (path) => requestJSON(path);
const postJSON = (path, body) => requestJSON(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

// --- charts ----------------------------------------------------------------------------------
function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}

/** Round axis steps (1/2/5) covering lo..hi in about four steps. */
function niceTicks(lo, hi, target = 4) {
  const raw = Math.max(hi - lo, 1e-6) / target, p = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 5, 10].map((m) => m * p).find((s) => s >= raw);
  const ticks = [];
  for (let v = Math.floor(lo / step) * step; v < hi + step - 1e-9; v += step) ticks.push(v);
  return { ticks, digits: step < 1 ? Math.ceil(-Math.log10(step)) : 0 };
}

/** The periods a 0/1 series is on between t0 and t1. Points are [iso, value], in order; the first may be before t0. */
function onPeriods(points, t0, t1) {
  const periods = [];
  points.forEach(([at, value], i) => {
    if (!value) return;
    const start = Math.max(Date.parse(at), t0);
    const end = Math.min(i + 1 < points.length ? Date.parse(points[i + 1][0]) : t1, t1);
    if (end > start) periods.push([start, end]);
  });
  return periods;
}

/**
 * A time chart in `box`: one line (points: [iso, value]), optionally over shaded periods (bands:
 * [startMs, endMs]) and dashed reference values (refs). With no points, only the bands are drawn,
 * as a strip: that is how an on/off history is shown. Hovering shows the nearest value.
 * `other` is a second, thinner line on the same scale: { points, label }.
 */
function timeChart(box, { points = [], t0, t1, unit = "", digits = 1, bands = [], bandLabel = "On", refs = [], other = { points: [] } }) {
  const strip = !points.length;
  const W = Math.max(box.clientWidth, 280), H = strip ? 54 : 200, m = { l: strip ? 8 : 44, r: 8, t: 8, b: 22 };
  box.innerHTML = "";
  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, height: H, role: "img" }, box);
  const x = (t) => m.l + ((t - t0) / (t1 - t0)) * (W - m.l - m.r);
  const values = [...points.map((p) => p[1]), ...other.points.map((p) => p[1]), ...refs];
  const pad = strip ? 0 : Math.max((Math.max(...values) - Math.min(...values)) * 0.1, 0.5);
  const axis = strip ? { ticks: [0, 1], digits: 0 } : niceTicks(Math.min(...values) - pad, Math.max(...values) + pad);
  const lo = axis.ticks[0], hi = axis.ticks.at(-1);
  const y = (v) => m.t + (1 - (v - lo) / (hi - lo)) * (H - m.t - m.b);

  for (const [a, b] of bands) el("rect", { x: x(a), width: Math.max(x(b) - x(a), 1), y: m.t, height: H - m.t - m.b, fill: css(strip ? "--s-heat" : "--band-heat"), rx: strip ? 3 : 0 }, svg);
  if (!strip) {
    for (const v of axis.ticks) {
      el("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), class: "gridline" }, svg);
      el("text", { x: m.l - 8, y: y(v) + 4, "text-anchor": "end" }, svg).textContent = fmt(v, axis.digits);
    }
    for (const v of refs) el("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: css("--text-muted"), "stroke-dasharray": "4 4" }, svg);
  }
  el("line", { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, class: "axis-line" }, svg);

  // Time labels: every 6 hours within two days, otherwise one a day (or every few days).
  const days = (t1 - t0) / 86_400_000;
  const stepMs = days <= 2 ? 6 * 3_600_000 : Math.ceil(days / 8) * 86_400_000;
  for (let t = Math.ceil(t0 / stepMs) * stepMs; t < t1; t += stepMs) {
    const label = days <= 2 ? time(t) : new Date(t).toLocaleDateString("en-GB", { timeZone: TZ, day: "numeric", month: "short" });
    el("text", { x: x(t), y: H - 6, "text-anchor": "middle" }, svg).textContent = label;
  }

  const pts = points.map(([at, v]) => [Date.parse(at), v]);
  const others = other.points.map(([at, v]) => [Date.parse(at), v]);
  const nearest = (list, t) => list.reduce((best, p) => (Math.abs(p[0] - t) < Math.abs(best[0] - t) ? p : best));
  if (others.length) el("path", { d: others.map(([t, v], i) => `${i ? "L" : "M"}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join(""), fill: "none", stroke: css("--s-other"), "stroke-width": 1.5, "stroke-linejoin": "round", "stroke-linecap": "round" }, svg);
  if (pts.length) el("path", { d: pts.map(([t, v], i) => `${i ? "L" : "M"}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join(""), fill: "none", stroke: css("--s-line"), "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }, svg);
  if (pts.length === 1) el("circle", { cx: x(pts[0][0]), cy: y(pts[0][1]), r: 4, fill: css("--s-line") }, svg);

  // Hover: a crosshair on the nearest point, and what it was.
  const cross = el("line", { y1: m.t, y2: H - m.b, stroke: css("--text-muted"), visibility: "hidden" }, svg);
  const dot = el("circle", { r: 4, fill: css("--s-line"), stroke: css("--surface-1"), "stroke-width": 2, visibility: "hidden" }, svg);
  const hit = el("rect", { x: m.l, y: 0, width: W - m.l - m.r, height: H, fill: "transparent" }, svg);
  const tip = $("tip");
  hit.addEventListener("pointermove", (evt) => {
    const box = svg.getBoundingClientRect();
    const t = t0 + ((((evt.clientX - box.left) / box.width) * W - m.l) / (W - m.l - m.r)) * (t1 - t0);
    const inBand = bands.some(([a, b]) => a <= t && t < b);
    let html;
    if (strip) {
      html = `<b>${when(t)}</b><span>${inBand ? bandLabel : "Off"}</span>`;
      cross.setAttribute("x1", x(t)); cross.setAttribute("x2", x(t));
    } else {
      const [pt, pv] = nearest(pts, t);
      html = `<b>${fmt(pv, digits)}${unit ? " " + unit : ""}</b><span>${when(pt)}${inBand ? " · " + bandLabel : ""}</span>`;
      if (others.length) html += `<span><br>${other.label} ${fmt(nearest(others, pt)[1], digits)}${unit ? " " + unit : ""}</span>`;
      cross.setAttribute("x1", x(pt)); cross.setAttribute("x2", x(pt));
      dot.setAttribute("cx", x(pt)); dot.setAttribute("cy", y(pv)); dot.setAttribute("visibility", "visible");
    }
    cross.setAttribute("visibility", "visible");
    tip.innerHTML = html;
    tip.style.display = "block";
    const r = tip.getBoundingClientRect();
    tip.style.left = Math.min(evt.clientX + 14, innerWidth - r.width - 8) + "px";
    tip.style.top = evt.clientY - r.height - 12 + "px";
  });
  hit.addEventListener("pointerleave", () => {
    tip.style.display = "none";
    cross.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden");
  });
}
