import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const BASE_URL = 'https://www.burgerking.com.tr';
const OUTPUT_FILE = resolve('public/data/burger-king-branches.generated.json');
const CONCURRENCY = 8;

function absolute(url) {
  return new URL(url, BASE_URL).href;
}

async function fetchHtml(url) {
  const response = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      Referer: BASE_URL,
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} when fetching ${url}`);
  }

  return response.text();
}

function unique(list) {
  return Array.from(new Set(list));
}

function decodeHtmlEntities(value) {
  if (!value) {
    return value;
  }

  const namedEntities = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
  };

  return value
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, decimal) => String.fromCodePoint(Number.parseInt(decimal, 10)))
    .replace(/&([a-zA-Z]+);/g, (_, name) => namedEntities[name] ?? `&${name};`);
}

function pathnameOf(href) {
  try {
    return new URL(href, BASE_URL).pathname;
  } catch {
    return href;
  }
}

function extractLinks(html) {
  const links = [];
  const regex = /href="([^"]+)"/g;
  let match;

  while ((match = regex.exec(html))) {
    links.push(match[1]);
  }

  return unique(links);
}

function extractRootLinks(html) {
  return extractLinks(html)
    .filter((href) => /^\/restoranlar-subeler\/[^/]+$/.test(pathnameOf(href)))
    .map(absolute);
}

function extractDistrictLinks(html) {
  return extractLinks(html)
    .filter((href) => /^\/restoranlar-subeler\/[^/]+\/[^/]+$/.test(pathnameOf(href)))
    .map(absolute);
}

function extractBranchLinks(html) {
  return extractLinks(html)
    .filter((href) => /^\/restoranlar-subeler\/[^/]+\/[^/]+\/[^/]+$/.test(pathnameOf(href)))
    .map(absolute);
}

function textBetween(html, startPattern, endPattern) {
  const startIndex = html.search(startPattern);
  if (startIndex === -1) {
    return null;
  }
  const sliced = html.slice(startIndex);
  const endMatch = sliced.match(endPattern);
  if (!endMatch) {
    return null;
  }
  return endMatch[1];
}

function parseBranch(html, url) {
  const locationMatch = html.match(/data-location="\\?\[([^\]]+)\]"/i);
  if (!locationMatch) {
    return null;
  }

  const [latRaw, lngRaw] = locationMatch[1].split(',').map((part) => part.trim().replace(/"/g, ''));
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  const titleMatch = html.match(/<title>\s*Burger King®\s*(.*?)\s*\|/i);
  const h1Match = html.match(/<h1[^>]*>\s*Burger King®\s*(.*?)\s*<\/h1>/i);
  const name = decodeHtmlEntities(
    (h1Match?.[1] || titleMatch?.[1] || 'Burger King').replace(/\s+/g, ' ').trim()
  );

  const addressMatch = html.match(/<div class="restaurant-content">\s*<p>([\s\S]*?)<\/p>/i);
  const address =
    decodeHtmlEntities(
      addressMatch?.[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() || ''
    ) || '';

  const phoneMatch = html.match(/<dt>\s*Telefon\s*<\/dt>\s*<dd>([\s\S]*?)<\/dd>/i);
  const hoursMatch = html.match(/<dt>\s*Çalışma Saatleri\s*<\/dt>\s*<dd>([\s\S]*?)<\/dd>/i);
  const cityMatch = html.match(/data-city="([^"]+)"/i);
  const districtMatch = html.match(/data-county="([^"]+)"/i);

  const path = new URL(url).pathname.split('/').filter(Boolean);
  const slug = path[path.length - 1] || 'branch';
  const city = decodeHtmlEntities(cityMatch?.[1] || path[1] || 'Türkiye');
  const district = decodeHtmlEntities(districtMatch?.[1] || path[2] || '');

  return {
    id: `${path.slice(2).join('-') || slug}`.toLowerCase().replace(/[^a-z0-9ığüşöç-]+/gi, '-'),
    name,
    city,
    district,
    address,
    phone: decodeHtmlEntities(phoneMatch?.[1].replace(/\s+/g, ' ').trim() || '') || undefined,
    hours: decodeHtmlEntities(hoursMatch?.[1].replace(/\s+/g, ' ').trim() || '') || undefined,
    latitude: lat,
    longitude: lng,
  };
}

async function mapPool(items, worker) {
  const results = [];
  let index = 0;

  async function next() {
    while (index < items.length) {
      const current = items[index++];
      const result = await worker(current);
      if (result) {
        results.push(result);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => next()));
  return results;
}

async function main() {
  const rootHtml = await fetchHtml(absolute('/restoranlar-subeler'));
  const cityUrls = extractRootLinks(rootHtml);

  const districtUrls = unique(
    await mapPool(cityUrls, async (cityUrl) => {
      const cityHtml = await fetchHtml(cityUrl);
      return extractDistrictLinks(cityHtml);
    }).then((arrays) => arrays.flat())
  );

  const branchUrls = unique(
    await mapPool(districtUrls, async (districtUrl) => {
      const districtHtml = await fetchHtml(districtUrl);
      return extractBranchLinks(districtHtml);
    }).then((arrays) => arrays.flat())
  );

  const branches = unique(branchUrls)
    .map((branchUrl) => branchUrl)
    .sort();

  const records = await mapPool(branches, async (branchUrl) => {
    const html = await fetchHtml(branchUrl);
    const branch = parseBranch(html, branchUrl);
    if (!branch) {
      return null;
    }
    return branch;
  });

  await mkdir('public/data', { recursive: true });
  await writeFile(OUTPUT_FILE, `${JSON.stringify(records, null, 2)}\n`, 'utf8');

  console.log(`Wrote ${records.length} branches to ${OUTPUT_FILE}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
