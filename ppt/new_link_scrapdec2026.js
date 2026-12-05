(() => {
  const urlParams = new URLSearchParams(window.location.search);
  const courseId =
    urlParams.get('courseId') ||
    urlParams.get('course_id') ||
    '343';

  // Labels and schedule metadata to exclude
  const ignoredPattern =
    /^(attendance|planned date|actual date|timing|trainer|status|digi board|live classroom|duration|cover up session|delayed by\b.*|add session|all|lab only|course content|3a|project grade & mock interview|extra sessions(?:\s*\(\d+\))?|\d+\s*hrs?|[a-z]{3}\s+\d{1,2},\s*\d{4}|\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}|completed|md shahil ansari)$/i;

  const isIgnoredText = (text) => !text || ignoredPattern.test(text.trim());

  const cleanText = (el) => {
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone
      .querySelectorAll('i, button, script, style, span.topic-row-end-meta')
      .forEach((node) => node.remove());
    return clone.textContent.replace(/\s+/g, ' ').trim();
  };

  const resolveLabBtnUrl = (btn) => {
    const rawUrl = btn?.getAttribute('data-lab-content-url')?.trim();
    if (rawUrl) {
      return new URL(rawUrl, window.location.origin).href;
    }
    return '';
  };

  const resolveItemLink = (anchor, rowEl) => {
    const labBtn = rowEl?.querySelector?.('.lab-topic-content-btn[data-lab-content-url]');
    if (labBtn) {
      return resolveLabBtnUrl(labBtn);
    }

    const href = (anchor?.getAttribute('href') || '').trim();
    if (href && !/^javascript:/i.test(href) && href !== '#') {
      return anchor.href;
    }

    const sources = [anchor, rowEl].filter(Boolean);
    for (const el of sources) {
      for (const attr of ['data-lab-content-url', 'data-href', 'data-url', 'data-link']) {
        const val = el.getAttribute(attr);
        if (val && val.trim()) {
          return new URL(val.trim(), window.location.origin).href;
        }
      }

      const subtopicId =
        el.getAttribute('data-subtopic-id') ||
        el.getAttribute('data-subtopic_id') ||
        el.dataset?.subtopicId;

      if (subtopicId) {
        const cId = el.getAttribute('data-course-id') || el.dataset?.courseId || courseId;
        return `https://pulse.itvedant.com/topic/lab-content-page?subtopic_id=${encodeURIComponent(subtopicId)}&course_id=${encodeURIComponent(cId)}`;
      }
    }

    return '';
  };

  const extractCardTitle = (card, fallbackEl) => {
    if (!card) return cleanText(fallbackEl);

    // Look for the primary title element inside the card before schedule metadata
    const titleCandidates = Array.from(
      card.querySelectorAll('h1, h2, h3, h4, h5, p, span, a, div')
    ).filter((node) => {
      if (node.closest('button')) return false;
      const txt = cleanText(node);
      if (!txt || isIgnoredText(txt)) return false;
      // Avoid picking a whole card wrapper with long combined text
      return txt.length <= 160;
    });

    // Prefer short heading/label elements over broad containers
    for (const candidate of titleCandidates) {
      const hasNestedCandidate = titleCandidates.some(
        (other) => other !== candidate && candidate.contains(other)
      );
      if (!hasNestedCandidate) {
        const txt = cleanText(candidate);
        if (txt && !isIgnoredText(txt)) {
          return txt;
        }
      }
    }

    return cleanText(fallbackEl) || cleanText(card).split('Planned Date')[0].trim();
  };

  const result = [];

  // 1. Standard syllabus cards (.topic-syllabus-card)
  document.querySelectorAll('.topic-syllabus-card').forEach((section) => {
    const h3 = section.querySelector('h3[id]');
    const heading = cleanText(h3);
    if (isIgnoredText(heading)) return;

    const items = [];
    const seen = new Set();

    section.querySelectorAll('p.list-group-item').forEach((p) => {
      const title = cleanText(p);
      if (isIgnoredText(title)) return;

      const anchor = p.querySelector('a');
      const link = resolveItemLink(anchor, p);
      const key = `${title}::${link}`;
      if (!seen.has(key)) {
        seen.add(key);
        items.push({ title, link });
      }
    });

    section.querySelectorAll('.lab-topic-content-btn[data-lab-content-url]').forEach((btn) => {
      const card =
        btn.closest('.card, .lab-card, .list-group-item, li, div') || btn.parentElement;
      const title = extractCardTitle(card, btn.parentElement);
      if (isIgnoredText(title) || title === heading) return;

      const link = resolveLabBtnUrl(btn);
      const key = `${title}::${link}`;
      if (!seen.has(key)) {
        seen.add(key);
        items.push({ title, link });
      }
    });

    result.push({ heading, items });
  });

  // 2. Lab cards on the current page (e.g., Lab Only / CartForge CI/CD cards)
  const labItems = [];
  const seenLabs = new Set();

  document.querySelectorAll('.lab-topic-content-btn[data-lab-content-url]').forEach((btn) => {
    if (btn.closest('.topic-syllabus-card')) return;

    // Walk up until we find a container that holds the lab title text without swallowing the entire page
    let card = btn.parentElement;
    let title = '';
    for (let i = 0; i < 6 && card && card !== document.body; i++) {
      const candidateTitle = extractCardTitle(card, btn.parentElement);
      if (
        candidateTitle &&
        !isIgnoredText(candidateTitle) &&
        !/planned date/i.test(candidateTitle)
      ) {
        title = candidateTitle;
        break;
      }
      card = card.parentElement;
    }

    if (!title || isIgnoredText(title)) return;

    const link = resolveLabBtnUrl(btn);
    const key = `${title}::${link}`;
    if (!seenLabs.has(key)) {
      seenLabs.add(key);
      labItems.push({ title, link });
    }
  });

  if (labItems.length) {
    result.push({
      heading: 'Course: CI/CD Pipelines With Jenkins 11.0 - Labs',
      items: labItems
    });
  }

  // 3. Extra sessions (such as Github Actions) if present outside syllabus cards
  const extraItems = [];
  const seenExtra = new Set();

  document.querySelectorAll('h3, h4, h5, p, div, li, a').forEach((el) => {
    if (el.closest('.topic-syllabus-card, button')) return;
    const text = cleanText(el);
    if (!text || isIgnoredText(text)) return;

    if (/^github actions$/i.test(text)) {
      const container = el.closest('.card, .row, li, div') || el.parentElement;
      const anchor = el.tagName === 'A' ? el : container?.querySelector('a');
      const link = resolveItemLink(anchor, container);
      const key = `${text}::${link}`;
      if (!seenExtra.has(key)) {
        seenExtra.add(key);
        extraItems.push({ title: text, link });
      }
    }
  });

  if (extraItems.length) {
    result.push({
      heading: 'Extra Sessions',
      items: extraItems
    });
  }

  const json = JSON.stringify(result, null, 4);
  console.log(json);
  if (typeof copy === 'function') {
    copy(json);
  }
  return result;
})();