/* Mini moteur de rendu pour ouvrir les maquettes hors de Claude.
   Gère {{ }}, <sc-for>, <sc-if>, onClick / onInput et setState. Rien d'autre. */
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(patch) { Object.assign(this.state, patch); schedule(); }
    componentDidMount() {}
  }
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  let comp, tpl, root, pending = false;

  function lookup(path, scope) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);
  }
  function whole(str) { const m = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/.exec(str); return m ? m[1] : null; }
  function interp(str, scope) { return str.replace(HOLE, (_, p) => { const v = lookup(p, scope); return v == null ? '' : String(v); }); }

  function walk(node, scope) {
    if (node.nodeType === 3) { if (node.nodeValue.includes('{{')) node.nodeValue = interp(node.nodeValue, scope); return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === 'sc-for' || tag === 'sc-if') {
      const frag = document.createDocumentFragment();
      if (tag === 'sc-for') {
        const list = lookup(whole(node.getAttribute('list')), scope) || [];
        const as = node.getAttribute('as') || 'item';
        list.forEach((item, i) => {
          const s = Object.assign(Object.create(scope), { [as]: item, $index: i });
          node.childNodes.forEach(c => { const k = c.cloneNode(true); frag.appendChild(k); walk(k, s); });
        });
      } else if (lookup(whole(node.getAttribute('value')), scope)) {
        node.childNodes.forEach(c => { const k = c.cloneNode(true); frag.appendChild(k); walk(k, scope); });
      }
      const kids = Array.from(frag.childNodes);
      node.replaceWith(frag);
      return kids;
    }
    Array.from(node.attributes).forEach(a => {
      const name = a.name;
      if (name.startsWith('hint-')) { node.removeAttribute(name); return; }
      if (!a.value.includes('{{')) return;
      const w = whole(a.value);
      if (name.startsWith('on') && w) {
        node.removeAttribute(name);
        const fn = lookup(w, scope);
        if (typeof fn === 'function') node.addEventListener(name.slice(2), fn);
        return;
      }
      const v = interp(a.value, scope);
      if (name === 'value') node.value = v;
      node.setAttribute(name, v);
    });
    Array.from(node.childNodes).forEach(c => walk(c, scope));
  }

  function pathOf(el) { const p = []; while (el && el !== root) { p.unshift(Array.prototype.indexOf.call(el.parentNode.children, el)); el = el.parentNode; } return el === root ? p : null; }
  function byPath(p) { return p.reduce((el, i) => (el ? el.children[i] : null), root); }

  function render() {
    pending = false;
    const act = document.activeElement, path = act && root.contains(act) ? pathOf(act) : null;
    const sel = path && act.selectionStart != null ? [act.selectionStart, act.selectionEnd] : null;
    const frag = tpl.content.cloneNode(true);
    const vals = comp.renderVals();
    Array.from(frag.childNodes).forEach(c => walk(c, vals));
    root.replaceChildren(frag);
    if (path) { const el = byPath(path); if (el) { el.focus(); if (sel && el.setSelectionRange) el.setSelectionRange(sel[0], sel[1]); } }
  }
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(render); } }

  document.addEventListener('DOMContentLoaded', () => {
    const host = document.querySelector('x-dc');
    const helmet = host.querySelector('helmet');
    if (helmet) { Array.from(helmet.children).forEach(c => document.head.appendChild(c)); helmet.remove(); }
    tpl = document.createElement('template');
    tpl.innerHTML = host.innerHTML;
    root = document.createElement('div');
    host.replaceWith(root);
    const sc = document.querySelector('script[data-dc-script]');
    const defs = JSON.parse(sc.getAttribute('data-props') || '{}');
    const props = {};
    Object.keys(defs).forEach(k => { if (k[0] !== '$' && 'default' in defs[k]) props[k] = defs[k].default; });
    const q = new URLSearchParams(location.search).get('theme');
    if (q) props.theme = q;
    const Component = new Function('DCLogic', sc.textContent + '\nreturn Component;')(DCLogic);
    comp = new Component(props);
    render();
    comp.componentDidMount();
  });
})();
