const sourceJson = (() => {
  try {
    return $('Render Article + Card').item.json || {};
  } catch (error) {
    return $json || {};
  }
})();

const bucket = sourceJson.bucket || $json.bucket || '';
const slug = sourceJson.slug || $json.slug;
const cardHtml = sourceJson.cardHtml || $json.cardHtml;
const blogIndexKey = sourceJson.blogIndexKey || $json.blogIndexKey || 'blog.html';
const allowCreateMissingBlogIndex = Boolean(
  sourceJson.allowCreateMissingBlogIndex ?? $json.allowCreateMissingBlogIndex ?? false
);

if (!slug) throw new Error('Missing slug for blog card insertion');
if (!cardHtml) throw new Error('Missing cardHtml for blog card insertion');

const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const normalizeFileName = (value = '') => String(value).replace(/\\/g, '/').split('/').pop().toLowerCase();
const expectedBlogIndexName = normalizeFileName(blogIndexKey);

const bootstrapBlogHtml = () => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CannaShield Blog</title>
  <link rel="icon" type="image/png" href="favicon.png" />
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div id="navbar-placeholder"></div>
  <main class="container fade-in" style="padding:4rem 1rem;">
    <h1>Blog</h1>
    <div class="card-container">
    </div>
  </main>
  <div id="footer-placeholder"></div>
  <script>
    document.addEventListener("DOMContentLoaded", function () {
      fetch("navbar.html")
        .then(r => r.text())
        .then(data => { document.getElementById("navbar-placeholder").innerHTML = data; });
      fetch("footer.html")
        .then(r => r.text())
        .then(data => { document.getElementById("footer-placeholder").innerHTML = data; });
    });
  </script>
</body>
</html>`;

const isExpectedBlogIndexFile = (file = {}, key = '') => {
  const keyName = normalizeFileName(key);
  const fileName = normalizeFileName(file.fileName || file.file_name || '');
  const fileKey = normalizeFileName(file.fileKey || file.key || file.path || '');

  return (
    keyName === 'blogindexfile' ||
    (fileName && fileName === expectedBlogIndexName) ||
    (fileKey && fileKey === expectedBlogIndexName)
  );
};

const isHtmlLikeBinaryMeta = (file = {}) => {
  const mime = String(file.mimeType || file.mime_type || '').toLowerCase();
  if (mime.includes('text/html') || mime.includes('application/xhtml+xml')) return true;

  const fileName = normalizeFileName(file.fileName || file.file_name || '');
  return fileName.endsWith('.html') || fileName.endsWith('.htm');
};

const isImageBinaryMeta = (file = {}) => {
  const mime = String(file.mimeType || file.mime_type || '').toLowerCase();
  return mime.startsWith('image/');
};

const resolveBinaryPayload = (binary = {}) => {
  const withMeta = (key, file) => ({
    key,
    data: file?.data || '',
    fileName: file?.fileName || file?.file_name || '',
    mimeType: file?.mimeType || file?.mime_type || '',
  });

  const blogIndexFile = binary?.blogIndexFile;
  if (blogIndexFile?.data && !isImageBinaryMeta(blogIndexFile)) {
    return withMeta('blogIndexFile', blogIndexFile);
  }

  const dataFile = binary?.data;
  if (
    dataFile?.data &&
    !isImageBinaryMeta(dataFile) &&
    (isExpectedBlogIndexFile(dataFile, 'data') || isHtmlLikeBinaryMeta(dataFile))
  ) {
    return withMeta('data', dataFile);
  }

  for (const [key, file] of Object.entries(binary || {})) {
    if (!file?.data || isImageBinaryMeta(file)) continue;
    if (isExpectedBlogIndexFile(file, key)) {
      return withMeta(key, file);
    }
  }

  for (const [key, file] of Object.entries(binary || {})) {
    if (!file?.data || isImageBinaryMeta(file)) continue;
    if (isHtmlLikeBinaryMeta(file) && /(blog|index)/i.test(key)) {
      return withMeta(key, file);
    }
  }

  return { key: '', data: '', fileName: '', mimeType: '' };
};

const resolveDownloadedBinary = () => {
  const fromCurrentItem = resolveBinaryPayload($binary || {});
  if (fromCurrentItem.data) return fromCurrentItem;

  // In some executions (continueOnFail/pass-through), current item may be success-only.
  // Pull directly from the Download node output as a fallback.
  const candidateDownloadNodes = ['Download blog.html', 'Download blog.html1'];
  for (const nodeName of candidateDownloadNodes) {
    try {
      const item = $(nodeName).item;
      const fromNode = resolveBinaryPayload(item?.binary || {});
      if (fromNode.data) return fromNode;
    } catch (error) {
      // Try next accessor/name.
    }
    try {
      const first = $(nodeName).first();
      const fromFirst = resolveBinaryPayload(first?.binary || {});
      if (fromFirst.data) return fromFirst;
    } catch (error) {
      // Try next candidate name.
    }
  }

  return fromCurrentItem;
};

const resolvedBinary = resolveDownloadedBinary();
const existingB64 = resolvedBinary.data;
let existingHtml = '';

const isGzipBuffer = (buf) => Buffer.isBuffer(buf) && buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b;
const looksLikeHtml = (value = '') => {
  const html = String(value).replace(/^\uFEFF/, '').trimStart();
  if (!html) return false;
  if (!/[<>]/.test(html)) return false;
  if (/<\/?[a-z][^>]*>/i.test(html)) return true;
  return false;
};
const isFilesystemBinaryMarker = (value = '') =>
  typeof value === 'string' && /^filesystem(?:-v\d+)?$/i.test(value.trim());

const getBinaryBuffer = async (resolved = {}) => {
  const raw = resolved?.data;
  if (raw && !isFilesystemBinaryMarker(raw)) {
    return Buffer.from(String(raw), 'base64');
  }

  const keyCandidates = [resolved?.key, 'blogIndexFile', 'data'].filter(Boolean);
  if (this?.helpers?.getBinaryDataBuffer) {
    for (const key of keyCandidates) {
      try {
        const buffer = await this.helpers.getBinaryDataBuffer(0, key);
        if (buffer?.length) return buffer;
      } catch (error) {
        // Try the next candidate key.
      }
    }
  }

  const markerHint = isFilesystemBinaryMarker(raw)
    ? `data marker=${raw}`
    : `data length=${String(raw || '').length}`;
  throw new Error(
    `Unable to resolve binary buffer for ${blogIndexKey} (${markerHint}, binaryKey=${resolved?.key || 'unknown'}). In filesystem binary mode, keep Download blog.html directly connected to this node.`
  );
};

if (existingB64 || resolvedBinary.key) {
  const existingBuffer = await getBinaryBuffer(resolvedBinary);
  if (!existingBuffer.length) {
    throw new Error(
      `Downloaded ${blogIndexKey} is empty (binaryKey=${resolvedBinary.key || 'unknown'}). Aborting to protect blog index.`
    );
  }
  if (isGzipBuffer(existingBuffer)) {
    throw new Error(
      `Downloaded ${blogIndexKey} is gzip-compressed (binaryKey=${resolvedBinary.key || 'unknown'}). Decompress before insertion or store blog.html uncompressed.`
    );
  }

  existingHtml = existingBuffer.toString('utf8');
  if (!looksLikeHtml(existingHtml)) {
    const headHex = existingBuffer.subarray(0, 12).toString('hex');
    throw new Error(
      `Downloaded ${blogIndexKey} does not look like HTML (binaryKey=${resolvedBinary.key || 'unknown'}, fileName=${resolvedBinary.fileName || 'unknown'}, mimeType=${resolvedBinary.mimeType || 'unknown'}, headHex=${headHex}). Aborting to protect blog index.`
    );
  }
} else {
  const errBlob = JSON.stringify($json || {});
  const successOnly = $json?.success === true;
  if (successOnly) {
    throw new Error(
      'Download blog.html returned success JSON but no binary. In Download blog.html set Resource=File, Operation=Download, and Binary Property Name=blogIndexFile (or leave default data), then run Upload Article -> Download blog.html -> Insert Card In blog.html.'
    );
  }
  const notFound = /NoSuchKey|specified key does not exist|resource you are requesting could not be found|not found|404/i.test(errBlob);
  if (!notFound) {
    throw new Error(`Missing blogIndexFile binary data and download did not report not-found. Raw: ${errBlob.slice(0, 400)}`);
  }
  if (!allowCreateMissingBlogIndex) {
    const target = bucket ? `s3://${bucket}/${blogIndexKey}` : blogIndexKey;
    throw new Error(`Blog index file not found at ${target}. Set Publish Config bucket/blogIndexKey to the live file, or set allowCreateMissingBlogIndex=true to create one.`);
  }
  existingHtml = bootstrapBlogHtml();
}

const hrefRegex = new RegExp(`<a\\b[^>]*href=["']blog/${escapeRegex(slug)}\\.html["']`, 'i');
const alreadyLinked = hrefRegex.test(existingHtml);

let updatedHtml = existingHtml;
let insertStrategy = 'none';
if (!alreadyLinked) {
  const containerMatch = existingHtml.match(/<[a-z0-9:-]+\b[^>]*class=["'][^"']*card-container[^"']*["'][^>]*>/i);
  if (containerMatch) {
    const marker = containerMatch[0];
    updatedHtml = existingHtml.replace(marker, `${marker}\n${cardHtml}\n`);
    insertStrategy = 'existing-card-container';
  } else if (/<\/main>/i.test(existingHtml)) {
    updatedHtml = existingHtml.replace(
      /<\/main>/i,
      `\n<div class="card-container">\n${cardHtml}\n</div>\n</main>`
    );
    insertStrategy = 'before-main-close';
  } else if (/<\/body>/i.test(existingHtml)) {
    updatedHtml = existingHtml.replace(
      /<\/body>/i,
      `<main class="container fade-in" style="padding:4rem 1rem;">\n<div class="card-container">\n${cardHtml}\n</div>\n</main>\n</body>`
    );
    insertStrategy = 'before-body-close';
  } else {
    // Last-resort append to avoid hard failure on non-standard templates/fragments.
    updatedHtml = `${existingHtml}\n<main class="container fade-in" style="padding:4rem 1rem;">\n<div class="card-container">\n${cardHtml}\n</div>\n</main>\n`;
    insertStrategy = 'append-fallback-main';
  }
}

const expectedHref = `href="blog/${slug}.html"`;
const expectedHrefPattern = new RegExp(`href=["'](?:\\./|/)?blog/${escapeRegex(slug)}\\.html["']`, 'i');
if (!expectedHrefPattern.test(updatedHtml)) {
  const fallbackCard = `
<article class="card">
  <h3>${sourceJson.title || slug}</h3>
  <p>${sourceJson.excerpt || ''}</p>
  <a href="blog/${slug}.html" class="cta-button" style="font-size: 0.9rem; padding: 0.5rem 1rem;">Read More</a>
</article>`;

  if (/<\/main>/i.test(updatedHtml)) {
    updatedHtml = updatedHtml.replace(/<\/main>/i, `\n<div class="card-container">\n${fallbackCard}\n</div>\n</main>`);
    insertStrategy = `${insertStrategy}+ensure-href-main`;
  } else if (/<\/body>/i.test(updatedHtml)) {
    updatedHtml = updatedHtml.replace(
      /<\/body>/i,
      `<main class="container fade-in" style="padding:4rem 1rem;">\n<div class="card-container">\n${fallbackCard}\n</div>\n</main>\n</body>`
    );
    insertStrategy = `${insertStrategy}+ensure-href-body`;
  } else {
    updatedHtml = `${updatedHtml}\n<div class="card-container">\n${fallbackCard}\n</div>\n`;
    insertStrategy = `${insertStrategy}+ensure-href-append`;
  }
}

if (!expectedHrefPattern.test(updatedHtml)) {
  const hrefs = (updatedHtml.match(/href=["'][^"']+["']/gi) || []).slice(0, 12);
  throw new Error(
    `Insert could not enforce expected post href for slug=${slug}. sampleHrefs=${hrefs.join(', ') || 'none'}`
  );
}

const syncStamp = `<!-- n8n-blog-sync:${new Date().toISOString()} -->`;
if (/<!-- n8n-blog-sync:.*? -->/i.test(updatedHtml)) {
  updatedHtml = updatedHtml.replace(/<!-- n8n-blog-sync:.*? -->/i, syncStamp);
} else if (/<\/body>/i.test(updatedHtml)) {
  updatedHtml = updatedHtml.replace(/<\/body>/i, `${syncStamp}\n</body>`);
} else {
  updatedHtml = `${updatedHtml}\n${syncStamp}`;
}

return {
  json: {
    ...$json,
    ...sourceJson,
    bucket,
    blogIndexKey,
    blogIndexBinaryKey: resolvedBinary.key || '',
    blogIndexCreated: !existingB64,
    cardInserted: !alreadyLinked,
    expectedHref,
    hasExpectedHrefAfterInsert: expectedHrefPattern.test(updatedHtml),
    insertStrategy,
  },
  binary: {
    ...$binary,
    updatedBlogIndex: {
      data: Buffer.from(updatedHtml, 'utf8').toString('base64'),
      mimeType: 'text/html',
      fileName: blogIndexKey,
    }
  }
};
