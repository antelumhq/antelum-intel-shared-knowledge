/* Y5Projects (U-0142): one list of projects for every page that groups by project, and the topic groups inside a project on the Make pages.
 *
 * The owner fixed the list on 2026-10-19: Antelum, Antelum website, Antelum content, Y5AM OS, LAI website (client), Cabo Verde Journal. The tracker config holds it
 * with an "aliases" array per project (GET /api/sprint/projects); the same list is built in below so a page still groups before the answer arrives.
 *
 *   Y5Projects.canonicalProject(value, ctx)   the project a stored value means, or "Unsorted"; an unknown value comes back unchanged and is logged once
 *   Y5Projects.load()                         fetches the project list, the tickets and the Productions once (kept for a minute) and resolves with this object
 *   Y5Projects.projectOfMedia(item)           Studio chain: item.project, a ticket id in provider/tags/title, the Production, the video in usedIn, else Unsorted
 *   Y5Projects.topicOf(spec) / topicsFor()    the topic inside a project: the Production or film first, then a rule-based kind
 *   Y5Projects.topicsHtml(...)                foldable topic sections (fold state kept in localStorage, only folded keys, default open)
 *
 * Served at /assets/y5-projects.js. The Storyboards app carries a copy (libraries/storyboards/y5-projects.js); keep the two in step.
 */
(function (root) {
  'use strict';
  var UNSORTED = 'Unsorted';
  var DEFAULTS = {
    'Antelum': ['antelum'],
    'Antelum website': ['antelum-website'],
    'Antelum content': [],
    'Y5AM OS': ['Y5AM', 'y5am-os', 'Skills'],
    'LAI website': ['lai-studio', 'LAI Massage Studio', 'lai-massage-studio'],
    'Cabo Verde Journal': ['cabo-verde-journal']
  };
  var S = { names: Object.keys(DEFAULTS), aliases: DEFAULTS, tickets: {}, prods: [], member: {}, byLead: {}, loaded: false, pending: null, at: 0, unmapped: {} };

  function slug(s) { return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------------------------------------------------------------- the list */
  /** Takes the "projects" object of GET /api/sprint/projects: {name: {aliases: [...]}}. */
  function setProjects(projects) {
    var names = Object.keys(projects || {});
    if (!names.length) return;
    var al = {};
    names.forEach(function (n) { al[n] = (projects[n] && projects[n].aliases) || []; });
    S.names = names; S.aliases = al;
  }
  /** The name or alias match of a value by exact text, lower case or slug; '' when none. */
  function matchName(value) {
    var v = String(value == null ? '' : value).trim();
    if (!v) return '';
    var low = v.toLowerCase(), key = slug(v), i, n;
    for (i = 0; i < S.names.length; i++) if (S.names[i] === v) return S.names[i];
    for (i = 0; i < S.names.length; i++) { n = S.names[i]; if (n.toLowerCase() === low || slug(n) === key) return n; }
    for (i = 0; i < S.names.length; i++) {
      n = S.names[i];
      if ((S.aliases[n] || []).some(function (a) { return String(a).toLowerCase() === low || slug(a) === key; })) return n;
    }
    return '';
  }
  /** Tickets: an array of {id, project} (the tracker list) or an object {ID: project}. */
  function setTickets(list) {
    var m = {};
    if (Array.isArray(list)) list.forEach(function (t) { if (t && t.id && t.project) m[String(t.id).toUpperCase()] = t.project; });
    else Object.keys(list || {}).forEach(function (k) { if (list[k]) m[k.toUpperCase()] = list[k]; });
    S.tickets = m;
  }
  /** Productions: [{id, title, leadTicket, trackerProject}] and optionally {member: {"media:<id>": productionId}} built from their details. */
  function setProductions(list, member) {
    S.prods = (list || []).filter(function (p) { return p && p.id; });
    S.byLead = {}; S.byId = {};
    S.prods.forEach(function (p) { S.byId[p.id] = p; if (p.leadTicket) (S.byLead[String(p.leadTicket).toUpperCase()] = S.byLead[String(p.leadTicket).toUpperCase()] || []).push(p); });
    if (member) S.member = member;
  }

  /* ---------------------------------------------------------------- ticket ids */
  var TID = /^([a-z])-(\d{4})(?:-.+)?$/i;
  /** "n-0034" or "N-0034-ads" -> "N-0034"; '' when the value is neither a ticket id nor a work-folder name. */
  function ticketIdOf(value) {
    var m = TID.exec(String(value == null ? '' : value).trim());
    return m ? (m[1] + '-' + m[2]).toUpperCase() : '';
  }
  /** The first ticket id found anywhere in a text (title, file name), as "U-0055"; '' when none. */
  function ticketIn(text) {
    var m = /(?:^|[^a-z0-9])([a-z])-(\d{4})(?!\d)/i.exec(String(text == null ? '' : text));
    return m ? (m[1] + '-' + m[2]).toUpperCase() : '';
  }

  /* ---------------------------------------------------------------- Productions */
  /** The Production of a ticket id (its lead ticket), or of a work-folder name (its id, or the id it starts with). */
  function productionFor(value) {
    var raw = String(value == null ? '' : value).trim(), tid = ticketIdOf(raw), i;
    if (S.byId && S.byId[raw.toLowerCase()]) return S.byId[raw.toLowerCase()];
    if (S.byId && S.byId[raw]) return S.byId[raw];
    if (tid && S.byLead[tid]) {
      var list = S.byLead[tid], low = raw.toLowerCase();
      for (i = 0; i < list.length; i++) if (low.indexOf(list[i].id) === 0) return list[i];
      return list[0];
    }
    return null;
  }
  /** The Production holding a member ("media:studio:x.png", "editor_project:n-0034-ads", "storyboard:n-0014-antelum-film-2"), or null. */
  function productionOfMember(ref) { var id = S.member[ref]; return id && S.byId ? S.byId[id] || null : null; }

  /* ---------------------------------------------------------------- the canonical project */
  function warnOnce(v) {
    if (S.unmapped[v]) return;
    S.unmapped[v] = 1;
    try { console.warn('Y5Projects: "' + v + '" is not a known project or alias (shown as is).'); } catch (e) { /* no console */ }
  }
  function ctxTickets(ctx, tid) { var t = ctx && ctx.tickets; return t ? (typeof t === 'function' ? t(tid) : t[tid]) : S.tickets[tid]; }
  function ctxProduction(ctx, raw) {
    var p = ctx && ctx.productions;
    if (p) return typeof p === 'function' ? p(raw) : p[raw] || p[raw.toLowerCase()] || null;
    var pr = productionFor(raw);
    return pr ? pr.trackerProject : null;
  }
  /** The project a stored value means: a name or alias (trimmed, case-insensitive, by slug), a ticket id or work-folder name (through the ticket's project, else the Production's
   *  trackerProject), "Unsorted" for empty / null / "Unsorted" / "No project". An unknown value comes back unchanged and is logged once. ctx: {tickets, productions} override the loaded data. */
  function canonicalProject(value, ctx) {
    var raw = value == null ? '' : String(value).trim();
    if (!raw || /^(unsorted|no project)$/i.test(raw)) return UNSORTED;
    var hit = matchName(raw);
    if (hit) return hit;
    var tid = ticketIdOf(raw);
    if (tid && !ctx && !S.loaded) return raw;   /* the tickets have not arrived yet: nothing to say about it, and nothing to log */
    if (tid) {
      var tp = ctxTickets(ctx, tid);
      if (tp) { hit = matchName(tp); if (hit) return hit; }
      var pp = ctxProduction(ctx, raw);
      if (pp) { hit = matchName(pp); if (hit) return hit; }
    }
    warnOnce(raw);
    return raw;
  }
  function isKnown(name) { return name === UNSORTED || S.names.indexOf(name) >= 0; }
  /** A client name that starts a label (lai-, antelum, cabo-): only for labels that carry no ticket, such as a sound library name. '' when none. */
  function byPrefix(text) {
    var low = String(text == null ? '' : text).trim().toLowerCase();
    if (/^lai[-_ ]/.test(low)) return 'LAI website';
    if (/^antelum([-_ ]|$)/.test(low)) return 'Antelum';
    if (/^cabo[-_ ]/.test(low)) return 'Cabo Verde Journal';
    return '';
  }

  /** Studio chain: item.project, then a ticket id in provider, tags, title or file name, then the Production, then the project of a video in usedIn, else Unsorted. */
  function projectOfMedia(it) {
    var c = canonicalProject(it && it.project), i, t;
    if (isKnown(c) && c !== UNSORTED) return c;
    var texts = [it && it.provider].concat((it && it.tags) || [], [it && it.title, it && it.id && String(it.id).split('/').pop()]);
    for (i = 0; i < texts.length; i++) {
      t = ticketIn(texts[i]);
      if (t && S.tickets[t]) { c = matchName(S.tickets[t]); if (c) return c; }
    }
    var pr = it && productionOfMember('media:' + it.id);
    if (pr && matchName(pr.trackerProject)) return matchName(pr.trackerProject);
    var used = (it && it.usedIn) || [];
    for (i = 0; i < used.length; i++) {
      c = canonicalProject(used[i]);
      if (isKnown(c) && c !== UNSORTED) return c;
      pr = productionOfMember('editor_project:' + used[i]);
      if (pr && matchName(pr.trackerProject)) return matchName(pr.trackerProject);
    }
    return UNSORTED;
  }

  /** Group names with Unsorted last; the rest keep their order. */
  function unsortedLast(names) {
    return names.filter(function (n) { return n !== UNSORTED; }).concat(names.indexOf(UNSORTED) >= 0 ? [UNSORTED] : []);
  }
  function names() { return S.names.slice(); }

  /* ---------------------------------------------------------------- topics */
  var KINDS = [
    ['frames', 'Film frames', /\b(frames?|keyframes?|shots?|scenes?|storyboards?|previz)\b/],
    ['sheets', 'Contact sheets', /\bcontact[\s_-]*sheets?\b/],
    ['posters', 'Posters', /\b(posters?|key[\s_-]*art|thumbnails?)\b/],
    ['loops', 'Loops', /\b(loops?|looping|loopable)\b/],
    ['logos', 'Logos', /\b(logos?|lockups?|wordmarks?|marks?|audio[\s_-]*logo)\b/],
    ['lineart', 'Line art', /\b(line[\s_-]*art|illustrations?)\b/],
    ['screens', 'Screenshots', /\b(screens?|screenshots?|mockups?|desktop|mobile|1440|1024|768|390|dark|light|page|window)\b/]
  ];
  var KIND_ORDER = ['frames', 'sheets', 'posters', 'loops', 'logos', 'lineart', 'screens', 'other'];
  /** {key, label} of the rule-based kind from the words of a title and tags. Film frames and contact sheets win over the generic words. */
  function kindOf(text) {
    var t = String(text == null ? '' : text).toLowerCase(), i;
    if (/contact[\s_-]*sheet/.test(t)) return { key: 'sheets', label: 'Contact sheets' };
    for (i = 0; i < KINDS.length; i++) if (KINDS[i][2].test(t)) return { key: KINDS[i][0], label: KINDS[i][1] };
    return { key: 'other', label: 'Other' };
  }
  /** The topic of one item. spec: {refs: ["media:<id>"], usedIn: [editor project ids], ticket: "N-0034", title, tags}. Production first (membership, then the video in usedIn, then the lead ticket), else the kind. */
  function topicOf(spec) {
    var i, pr = null, refs = spec.refs || [], used = spec.usedIn || [];
    for (i = 0; i < refs.length && !pr; i++) pr = productionOfMember(refs[i]);
    for (i = 0; i < used.length && !pr; i++) pr = productionOfMember('editor_project:' + used[i]) || productionFor(used[i]);
    if (!pr && spec.production) pr = productionFor(spec.production);
    if (!pr && spec.ticket) pr = productionFor(spec.ticket);
    if (pr) return { key: 'p:' + pr.id, label: pr.title || pr.id, film: true, prod: pr.id };
    var k = spec.kind || kindOf([spec.title].concat(spec.tags || []).join(' '));   /* a page with its own kinds (Sound) passes {key, label, order} */
    return { key: 'k:' + k.key, label: k.label, film: false, order: k.order };
  }
  /** [{key, label, film, items}]: topics ordered by the newest item inside (W-0213, Y5Sort.time); ties keep films first, then the kinds in a fixed order with Other last. `specOf(item)` gives the spec of one item. */
  function topicsFor(items, specOf) {
    var by = {}, order = [];
    items.forEach(function (it) {
      var t = topicOf(specOf(it));
      if (!by[t.key]) { by[t.key] = { key: t.key, label: t.label, film: t.film, prod: t.prod, order: t.order, items: [] }; order.push(t.key); }
      by[t.key].items.push(it);
    });
    var films = order.filter(function (k) { return by[k].film; }).sort(function (a, b) { return by[b].items.length - by[a].items.length || by[a].label.localeCompare(by[b].label); });
    var rank = function (k) { var o = by[k].order; return o != null ? o : KIND_ORDER.indexOf(k.slice(2)) >= 0 ? KIND_ORDER.indexOf(k.slice(2)) : 50; };
    var kinds = order.filter(function (k) { return !by[k].film; }).sort(function (a, b) { return rank(a) - rank(b) || by[a].label.localeCompare(by[b].label); });
    var newest = function (k) { var Sv = root.Y5Sort; return Sv ? by[k].items.reduce(function (m, it) { return Math.max(m, Sv.time(it)); }, 0) : 0; };
    var base = films.concat(kinds);
    return base.map(function (k, i) { return { k: k, i: i, t: newest(k) }; }).sort(function (a, b) { return b.t - a.t || a.i - b.i; }).map(function (x) { return by[x.k]; });
  }

  /* fold state: only folded keys are stored, so the default is open (the Studio way) */
  function foldGet(key) { try { var v = JSON.parse(localStorage.getItem(key) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function foldSet(key, map) { try { if (Object.keys(map).length) localStorage.setItem(key, JSON.stringify(map)); else localStorage.removeItem(key); } catch (e) { /* storage blocked: folds last for this page only */ } }
  /** Foldable topic sections. o: {foldKey, scope (the project name), itemsHtml(items) -> html, noun}. A project with one topic still shows it, so the grouping reads the same everywhere. */
  function topicsHtml(topics, o) {
    var folds = foldGet(o.foldKey);
    return topics.map(function (t) {
      var id = o.scope + '|' + t.key, folded = !!folds[id], n = t.items.length;
      return '<section class="yp-topic" data-yp-topic="' + esc(id) + '"><h3 class="yp-th"><button type="button" class="yp-tt" data-yp-fold="' + esc(id) + '" data-yp-key="' + esc(o.foldKey) + '" aria-expanded="' + !folded + '">' +
        '<svg class="yp-ic" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<span class="yp-tn">' + esc(t.label) + '</span></button><span class="yp-tc">' + n + (o.noun ? ' ' + o.noun + (n === 1 ? '' : 's') : '') + '</span></h3>' +
        '<div class="yp-tb"' + (folded ? ' hidden' : '') + '>' + o.itemsHtml(t.items) + '</div></section>';
    }).join('');
  }
  /** One delegated handler for every topic fold on the page. */
  function toggleFold(btn) {
    var open = btn.getAttribute('aria-expanded') !== 'true', sec = btn.closest('.yp-topic'), body = sec && sec.querySelector('.yp-tb');
    btn.setAttribute('aria-expanded', String(open)); if (body) body.hidden = !open;
    var key = btn.getAttribute('data-yp-key'), id = btn.getAttribute('data-yp-fold'), m = foldGet(key);
    if (open) delete m[id]; else m[id] = 1;
    foldSet(key, m);
  }
  if (root.document && root.document.addEventListener) {
    root.document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('[data-yp-fold]');
      if (b) { e.preventDefault(); toggleFold(b); }
    });
  }

  /* ---------------------------------------------------------------- loading */
  function getJSON(url) { return fetch(url).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  /** Reads the project list, the tickets and the Productions (with their members) once and keeps them for a minute. */
  function load(force) {
    if (!force && S.loaded && Date.now() - S.at < 60000) return Promise.resolve(api);
    if (S.pending) return S.pending;
    S.pending = Promise.all([getJSON('/api/sprint/projects'), getJSON('/api/sprint/tasks?archived=1'), getJSON('/api/productions')]).then(function (r) {
      if (r[0] && r[0].projects) setProjects(r[0].projects);
      if (r[1] && r[1].tasks) setTickets(r[1].tasks);
      var list = Array.isArray(r[2]) ? r[2] : [];
      return Promise.all(list.map(function (p) { return getJSON('/api/productions/' + encodeURIComponent(p.id)); })).then(function (details) {
        var member = {};
        details.forEach(function (d, i) {
          if (!d || !d.members) return;
          ['media', 'editor_project', 'storyboard'].forEach(function (kind) {
            (d.members[kind] || []).forEach(function (m) { if (m.status === 'active' && !member[kind + ':' + m.ref]) member[kind + ':' + m.ref] = list[i].id; });
          });
        });
        setProductions(list, member);
        S.loaded = true; S.at = Date.now(); S.pending = null;
        return api;
      });
    }, function () { S.pending = null; return api; });
    return S.pending;
  }

  var api = {
    UNSORTED: UNSORTED, canonicalProject: canonicalProject, matchName: matchName, isKnown: isKnown, names: names, byPrefix: byPrefix, unsortedLast: unsortedLast,
    ticketIdOf: ticketIdOf, ticketIn: ticketIn, productionFor: productionFor, productionOfMember: productionOfMember, projectOfMedia: projectOfMedia,
    kindOf: kindOf, topicOf: topicOf, topicsFor: topicsFor, topicsHtml: topicsHtml, setProjects: setProjects, setTickets: setTickets, setProductions: setProductions,
    load: load, slug: slug, unmapped: function () { return Object.keys(S.unmapped); }, state: S
  };
  root.Y5Projects = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
