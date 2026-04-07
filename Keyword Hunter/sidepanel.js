const searchInput = document.getElementById('searchInput');
const resultsDiv = document.getElementById('results');

// Chrome's group color names mapped to Hex for the dots
const groupColors = {
  'grey': '#5f6368', 'blue': '#1a73e8', 'red': '#d93025',
  'yellow': '#f9ab00', 'green': '#188038', 'pink': '#d01884',
  'purple': '#a142f4', 'cyan': '#007b83', 'orange': '#fa903e'
};

async function updateSearch() {
  const query = searchInput.value.toLowerCase();
  
  const [tabs, groups] = await Promise.all([
    chrome.tabs.query({}),
    chrome.tabGroups.query({})
  ]);

  const groupMap = {};
  groups.forEach(g => {
    groupMap[g.id] = { 
      title: g.title || "Group", 
      color: groupColors[g.color] || '#5f6368' 
    };
  });

  resultsDiv.innerHTML = '';

  const filteredTabs = tabs.filter(tab => {
    const groupTitle = groupMap[tab.groupId]?.title.toLowerCase() || "";
    return tab.title.toLowerCase().includes(query) || 
           tab.url.toLowerCase().includes(query) ||
           groupTitle.includes(query);
  });

  filteredTabs.forEach(tab => {
    const div = document.createElement('div');
    div.className = 'tab-item';
    
    const favIcon = tab.favIconUrl || `https://www.google.com/s2/favicons?domain=${new URL(tab.url || 'about:blank').hostname}`;
    const group = groupMap[tab.groupId];

    // Logic for the Group Row (Dot + Name)
    let groupHtml = '';
    if (tab.groupId !== -1 && group) {
      groupHtml = `
        <div class="group-row">
          <span class="group-dot" style="background-color: ${group.color}"></span>
          <span class="group-name">${group.title}</span>
        </div>
      `;
    }

    div.innerHTML = `
      <div class="icon-wrapper">
        <img src="${favIcon}" onerror="this.src='icon16.png'">
      </div>
      <div class="tab-info">
        <div class="tab-title">${tab.title || "Untitled Tab"}</div>
        <div class="tab-url">${tab.url}</div>
        ${groupHtml}
      </div>
    `;

    div.onclick = () => {
      chrome.tabs.update(tab.id, { active: true });
      chrome.windows.update(tab.windowId, { focused: true });
    };
    
    resultsDiv.appendChild(div);
  });
}

searchInput.addEventListener('input', updateSearch);
updateSearch();