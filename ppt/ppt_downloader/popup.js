document.getElementById('downloadBtn').addEventListener('click', async () => {
  const status = document.getElementById('status');
  status.textContent = "Scraping page...";
  
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: scrapePage
  }, (results) => {
    if (!results || !results[0].result) {
      status.textContent = "Error: No data found.";
      return;
    }

    const data = results[0].result;
    let count = 0;
    
    data.forEach((module, mIdx) => {
      const folderName = `${String(mIdx + 1).padStart(2, '0')}_${sanitize(module.heading)}`;
      
      module.items.forEach((item, iIdx) => {
        if (item.link && item.link.startsWith('http')) {
          const ext = item.link.split('.').pop().split(/[?#]/)[0] || 'html';
          const fileName = `${String(iIdx + 1).padStart(2, '0')}_${sanitize(item.title)}.${ext}`;
          
          chrome.downloads.download({
            url: item.link,
            filename: `CourseMaterials/${folderName}/${fileName}`,
            conflictAction: 'uniquify'
          });
          count++;
        }
      });
    });
    status.textContent = `Started ${count} downloads!`;
  });
});

function sanitize(name) {
  return name.replace(/[^a-z0-9 -]/gi, '_').replace(/\s+/g, ' ').trim();
}

function scrapePage() {
  const data = [];
  document.querySelectorAll('.topic-syllabus-card').forEach(section => {
    const h3 = section.querySelector('h3[id]');
    const listItems = section.querySelectorAll('p.list-group-item');
    if (h3 && listItems.length) {
      const headingClone = h3.cloneNode(true);
      headingClone.querySelectorAll('i, span.topic-row-end-meta, button').forEach(el => el.remove());
      const heading = headingClone.textContent.trim();

      const items = Array.from(listItems).map(p => {
        const pClone = p.cloneNode(true);
        pClone.querySelectorAll('i, a').forEach(el => el.remove());
        return {
          title: pClone.textContent.trim(),
          link: p.querySelector('a')?.href || ''
        };
      });
      data.push({ heading, items });
    }
  });
  return data;
}