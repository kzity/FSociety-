'use strict';

const form = document.querySelector('#searchForm');
const queryInput = document.querySelector('#query');
const button = form.querySelector('button');
const dashboard = document.querySelector('#dashboard');
const section = document.querySelector('#resultsSection');
const results = document.querySelector('#results');
const title = document.querySelector('#resultsTitle');
const count = document.querySelector('#resultCount');
const statusPill = document.querySelector('#statusPill');
const urlShortcut = document.querySelector('#urlShortcut');
const template = document.querySelector('#resultTemplate');

function possibleUrl(value) {
  const trimmed = value.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return parsed.hostname.includes('.') || parsed.hostname.endsWith('.onion') ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function setLoading(loading) {
  button.disabled = loading;
  button.firstChild.textContent = loading ? 'Searching ' : 'Search ';
  if (!loading) return;
  results.innerHTML = '<div class="result-card skeleton"></div><div class="result-card skeleton"></div><div class="result-card skeleton"></div>';
}

function renderUrlShortcut(query) {
  const url = possibleUrl(query);
  urlShortcut.replaceChildren();
  if (!url) return;
  const card = document.createElement('div');
  card.className = 'url-card';
  const text = document.createElement('div');
  const strong = document.createElement('strong');
  strong.textContent = 'Open this address privately';
  const para = document.createElement('p');
  para.textContent = url;
  text.append(strong, para);
  const link = document.createElement('a');
  link.href = `/browse?url=${encodeURIComponent(url)}`;
  link.textContent = 'Open reader ↗';
  card.append(text, link);
  urlShortcut.append(card);
}

function renderResults(data) {
  results.replaceChildren();
  title.textContent = `Results for “${data.query}”`;
  count.textContent = `${data.count} FOUND`;
  renderUrlShortcut(data.query);

  if (!data.results.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-card';
    empty.textContent = 'No readable results came back. DuckDuckGo may be rate-limiting this Tor exit — try again or use a more specific query.';
    results.append(empty);
    return;
  }

  for (const item of data.results) {
    const node = template.content.cloneNode(true);
    node.querySelector('.result-site').textContent = item.displayUrl;
    const headingLink = node.querySelector('h3 a');
    headingLink.textContent = item.title;
    headingLink.href = `/browse?url=${encodeURIComponent(item.url)}`;
    node.querySelector('p').textContent = item.snippet || 'Open this result in the private reader.';
    const open = node.querySelector('.private-open');
    open.href = `/browse?url=${encodeURIComponent(item.url)}`;
    results.append(node);
  }
}

async function search(query) {
  dashboard.hidden = true;
  section.hidden = false;
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  setLoading(true);
  title.textContent = 'Searching through Tor…';
  count.textContent = '';
  urlShortcut.replaceChildren();

  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store'
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Search failed.');
    renderResults(data);
    const url = new URL(window.location.href);
    url.searchParams.set('q', query);
    history.replaceState(null, '', url);
  } catch (error) {
    results.innerHTML = `<div class="empty-card"></div>`;
    results.firstElementChild.textContent = error.message;
    title.textContent = 'Search unavailable';
  } finally {
    setLoading(false);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const query = queryInput.value.trim();
  if (query) search(query);
});

document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    queryInput.focus();
    queryInput.select();
  }
});

async function updateStatus() {
  try {
    const response = await fetch('/api/status', { cache: 'no-store' });
    const data = await response.json();
    statusPill.className = `status-pill ${data.ready ? 'ready' : 'error'}`;
    statusPill.innerHTML = `<span></span>${data.ready ? 'Tor ready' : 'Tor unavailable'}`;
  } catch {
    statusPill.className = 'status-pill error';
    statusPill.innerHTML = '<span></span>Status unavailable';
  }
}

const initialQuery = new URLSearchParams(window.location.search).get('q');
if (initialQuery) {
  queryInput.value = initialQuery;
  search(initialQuery);
}
updateStatus();
