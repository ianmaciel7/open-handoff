/** Page review and Design exports measure in the target document's own window. */
export function elementOutline(document: Document) {
  const view = document.defaultView!;
  const MAX_OUTLINE_CHARS = 9000;
  /** Outline lines of the landmarks in view, and of a part and what it holds. */
  const VIEW_LINES = 16;
  const PART_LINES = 45;
  const LANDMARKS = 'header,nav,main,section,article,aside,footer,h1,h2,h3,table,form,canvas,svg,img,button';
  const EDITABLE = 'textarea,[contenteditable]';
  const squash = (text: string | null | undefined): string => (text ?? '').replace(/\s+/g, ' ').trim();
  const clip = (text: string | null | undefined, max: number): string => {
    const flat = squash(text);
    return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
  };
  const shown = (el: Element): boolean => el.getClientRects().length > 0;
  const px = (value: string): number => parseFloat(value) || 0;
  const isSet = (value: string | null | undefined): boolean => !!value && value !== 'none';
  const hides = (overflow: string): boolean => overflow === 'hidden' || overflow === 'clip';
  const scrolls = (overflow: string): boolean => overflow === 'auto' || overflow === 'scroll';

  /** A selector that finds the element again: its id, or tag positions up from the nearest id. */
  function pathOf(start: Element): string {
    const steps: string[] = [];
    for (let el: Element | null = start; el && el !== document.documentElement && steps.length < 12; el = el.parentElement) {
      if (el.id && /^[A-Za-z][\w-]*$/.test(el.id)) {
        steps.unshift(`#${el.id}`);
        break;
      }
      let nth = 1;
      for (let sib = el.previousElementSibling; sib; sib = sib.previousElementSibling) if (sib.tagName === el.tagName) nth++;
      steps.unshift(`${el.tagName.toLowerCase()}:nth-of-type(${nth})`);
    }
    return steps.join(' > ') || 'html';
  }

  /** The words a person reads on an element, or none while it is being written in. */
  function wordsOf(el: Element): string {
    if (el.ownerDocument.designMode === 'on' || el.closest(EDITABLE) || el.querySelector(EDITABLE)) return '';
    return el instanceof view.HTMLElement ? el.innerText : (el.textContent ?? '');
  }
  const labelOf = (el: Element): string => clip(el.getAttribute('aria-label') || el.getAttribute('alt') || wordsOf(el), 48) || el.tagName.toLowerCase();

  function first(selector: unknown): Element | null {
    if (typeof selector !== 'string' || !selector) return null;
    try {
      return [...document.querySelectorAll(selector)].find(shown) ?? null;
    } catch {
      return null;
    }
  }

  // ---- the outline ---------------------------------------------------------------------------------------------------

  /** An element whose own text overflows a box that hides it (an ellipsis is a choice, not a cut). */
  function overflowsHidden(el: Element): boolean {
    const style = view.getComputedStyle(el);
    if (el.clientWidth <= 4 || style.textOverflow === 'ellipsis' || !squash(el.textContent)) return false;
    return (hides(style.overflowX) && el.scrollWidth > el.clientWidth + 2) || (hides(style.overflowY) && el.scrollHeight > el.clientHeight + 2);
  }

  /** One element: where it is on the page, its size, how its text is set, and what it says. */
  function describe(el: Element): string {
    const box = el.getBoundingClientRect();
    const style = view.getComputedStyle(el);
    const classes = el.classList.length ? ` .${clip(el.classList.value, 40)}` : '';
    const at = `@${Math.round(box.left)},${Math.round(box.top + view.scrollY)} ${Math.round(box.width)}x${Math.round(box.height)}`;
    const type = `${style.display} ${style.fontWeight} ${style.fontSize} ${style.color} on ${style.backgroundColor}`;
    return `${pathOf(el)}${classes} ${at} ${type}${overflowsHidden(el) ? ' CLIPPED' : ''} "${labelOf(el)}"`;
  }

  /**
   * The custom properties (a design system's tokens) that the rules on an element name, each with the value it has
   * there. A rule another one overrides counts too; what a parent sets and the element inherits does not.
   */
  function tokensOf(el: Element): string {
    const names = new Set<string>();
    const read = (css: string): void => {
      for (const [, name] of css.matchAll(/var\(\s*(--[\w-]+)/g)) names.add(name!);
    };
    const walk = (rules: CSSRuleList): void => {
      for (const rule of rules) {
        if (rule instanceof view.CSSStyleRule) {
          try {
            if (el.matches(rule.selectorText)) read(rule.style.cssText);
          } catch {
            // a selector `matches` does not take
          }
        } else if (rule instanceof view.CSSMediaRule && !view.matchMedia(rule.media.mediaText).matches) continue;
        else if (rule instanceof view.CSSSupportsRule && !view.CSS.supports(rule.conditionText)) continue;
        if ('cssRules' in rule) walk(rule.cssRules as CSSRuleList);
      }
    };
    for (const sheet of document.styleSheets) {
      try {
        walk(sheet.cssRules);
      } catch {
        // another origin's sheet: its rules cannot be read
      }
    }
    if (el instanceof view.HTMLElement) read(el.style.cssText);
    const style = view.getComputedStyle(el);
    return [...names].slice(0, 8).map((name) => `${name}: ${clip(style.getPropertyValue(name).trim(), 40)}`).join(', ');
  }

  /** How an element is laid out and drawn, for one the agent asked about: only what is set, in CSS's own words. */
  function measures(el: Element): string {
    const s = view.getComputedStyle(el);
    const sides = (a: string, b: string, c: string, d: string): string => ([a, b, c, d].every((v) => v === '0px') ? '' : [a, b, c, d].join(' '));
    const all: [string, string][] = [
      ['padding', sides(s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft)],
      ['margin', sides(s.marginTop, s.marginRight, s.marginBottom, s.marginLeft)],
      ['gap', s.gap === 'normal' ? '' : s.gap],
      ['radius', s.borderRadius === '0px' ? '' : s.borderRadius],
      ['border', px(s.borderTopWidth) ? `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}` : ''],
      ['shadow', isSet(s.boxShadow) ? s.boxShadow : ''],
      ['font', `${clip(s.fontFamily, 60)} / ${s.lineHeight}`],
      ['tokens', tokensOf(el)],
    ];
    return all.map(([name, value]) => (value ? ` | ${name} ${value}` : '')).join('');
  }

  /** The landmarks in view, or `part` and what it holds, after where the window is scrolled to. */
  function outline(part: Element | null): string {
    const inView = (el: Element): boolean => {
      const box = el.getBoundingClientRect();
      return box.bottom > 0 && box.top < view.innerHeight && el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false;
    };
    const els = part ? [part, ...part.querySelectorAll(':not(svg *)')].filter(shown).slice(0, PART_LINES) : [...document.querySelectorAll(LANDMARKS)].filter((el) => shown(el) && inView(el)).slice(0, VIEW_LINES);
    const head = `Scrolled to ${Math.round(view.scrollY)} of ${document.documentElement.scrollHeight}`;
    return [head, ...els.map((el) => (part ? describe(el) + measures(el) : describe(el)))].join('\n').slice(0, MAX_OUTLINE_CHARS);
  }

  function inspect(selector: unknown): string {
    const part = first(selector);
    return selector && !part ? 'Nothing visible matches.' : outline(part);
  }

  return { inspect, outline, clip, px, isSet, hides, scrolls, pathOf, labelOf, overflowsHidden };
}
