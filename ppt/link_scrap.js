

const data = []; // Initialize data array

document.querySelectorAll('.topic-syllabus-card').forEach(section => {
  const h3 = section.querySelector('h3[id]');
  const listItems = section.querySelectorAll('p.list-group-item');

  if (h3 && listItems.length) {
    // Extract and clean heading
    const headingClone = h3.cloneNode(true);
    // Remove icons and nested metadata spans found in the h3
    headingClone.querySelectorAll('i, span.topic-row-end-meta').forEach(el => el.remove());
    const heading = headingClone.textContent.trim();

    const items = Array.from(listItems).map(p => {
      const pClone = p.cloneNode(true);
      // Clean icons and links from the item text
      pClone.querySelectorAll('i, a').forEach(el => el.remove());
      const title = pClone.textContent.trim();
      const link = p.querySelector('a')?.href || '';
      return { title, link };
    });

    data.push({ heading, items });
  }
});

console.log(data);
