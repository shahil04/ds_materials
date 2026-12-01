document.getElementById('scrapeBtn').addEventListener('click', async () => {
  const status = document.getElementById('status');
  status.textContent = "Scraping...";

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: scrapeSyllabus
  }, (results) => {
    if (!results || !results[0].result) {
      status.textContent = "Error: No content found.";
      return;
    }

    const data = results[0].result;
    let downloadCount = 0;

    data.forEach((module, mIdx) => {
      const folderName = `${String(mIdx + 1).padStart(2, '0')}_${sanitize(module.heading)}`;
      
      module.items.forEach((item, iIdx) => {
        if (item.link && item.link.startsWith('http')) {
          const fileName = `${String(iIdx + 1).padStart(2, '0')}_${sanitize(item.title)}.html`;
          
          chrome.downloads.download({
            url: item.link,
            filename: `CourseDownloader/${folderName}/${fileName}`,
            conflictAction: 'uniquify'
          });
          downloadCount++;
        }
      });
    });
    status.textContent = `Started ${downloadCount} downloads!`;
  });
});

function sanitize(str) {
  return str.replace(/[^a-z0-9 -]/gi, '_').trim();
}

function scrapeSyllabus() {
  const sections = document.querySelectorAll('.topic-syllabus-card');
  return Array.from(sections).map(section => {
    const h3 = section.querySelector('h3[id]');
    const listItems = section.querySelectorAll('p.list-group-item');
    
    const headingClone = h3.cloneNode(true);
    headingClone.querySelectorAll('i, span, button').forEach(el => el.remove());
    
    return {
      heading: headingClone.textContent.trim(),
      items: Array.from(listItems).map(p => ({
        title: p.textContent.replace(/[\n\t]/g, '').trim(),
        link: p.querySelector('a')?.href || ''
      }))
    };
  }).filter(s => s.items.length > 0);
}