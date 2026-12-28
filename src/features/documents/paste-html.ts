// Niveau d'un paragraphe de liste de Word : `mso-list: l0 level2 lfo1`.
function getWordListLevel(paragraph: Element): number | null {
  const match = /mso-list:[^;]*level(\d)/i.exec(
    paragraph.getAttribute('style') ?? '',
  );

  return match ? Number(match[1]) : null;
}

// Retire la puce ou le numéro que Word écrit dans le texte (`mso-list:Ignore`)
// et le rend : il dit si la liste est numérotée.
function takeWordMarker(paragraph: Element): string {
  const marker = [...paragraph.querySelectorAll('span')].find((span) =>
    /mso-list:\s*ignore/i.test(span.getAttribute('style') ?? ''),
  );
  const text = marker?.textContent?.trim() ?? '';
  marker?.remove();

  return text;
}

// Word colle ses listes en paragraphes, avec la puce dans le texte : elles
// redeviennent de vraies listes, imbriquées selon leur niveau.
function convertWordLists(root: HTMLElement): void {
  let stack: { level: number; list: Element }[] = [];
  let previous: Element | null = null;

  for (const paragraph of [...root.querySelectorAll('p')]) {
    const level = getWordListLevel(paragraph);

    if (level === null) {
      continue;
    }

    // Une autre liste commence dès qu'un paragraphe ordinaire les sépare.
    if (previous === null || paragraph.previousElementSibling !== previous) {
      stack = [];
    }

    const tag = /^\(?([0-9]+|[a-z]{1,4})[.)]/i.test(takeWordMarker(paragraph))
      ? 'ol'
      : 'ul';

    while (stack.length > 0 && stack[stack.length - 1].level > level) {
      stack.pop();
    }

    let current = stack.at(-1);

    if (!current || current.level < level) {
      const list = root.ownerDocument.createElement(tag);

      if (current?.list.lastElementChild) {
        current.list.lastElementChild.append(list);
      } else {
        paragraph.before(list);
        previous = list;
      }

      current = { level, list };
      stack.push(current);
    }

    const item = root.ownerDocument.createElement('li');
    item.append(paragraph);
    current.list.append(item);
  }
}

// Prépare un texte collé depuis Word ou Google Docs avant que l'éditeur ne le
// lise ; il ne garde ensuite que les éléments et les styles qu'il connaît.
export function cleanPastedHtml(html: string): string {
  const { body } = new DOMParser().parseFromString(html, 'text/html');

  // Google Docs entoure tout le texte d'un `<b>` qui n'est pas du gras.
  body
    .querySelectorAll('b[id^="docs-internal-guid"]')
    .forEach((wrapper) => wrapper.replaceWith(...wrapper.childNodes));
  // Ce qui n'est pas du texte. Les lignes vides de Word restent : elles aèrent
  // le document comme dans l'original.
  body.querySelectorAll('style, script, title, meta').forEach((node) => node.remove());
  convertWordLists(body);

  return body.innerHTML;
}
