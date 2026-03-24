const sourceJson = { ...($json || {}) };
if (!sourceJson.slug || !sourceJson.expectedHref) {
  try {
    Object.assign(sourceJson, $('Insert Card In blog.html').item.json || {});
  } catch (error) {
    // Try alternate accessor below.
  }
  try {
    Object.assign(sourceJson, $('Insert Card In blog.html').first()?.json || {});
  } catch (error) {
    // Keep sourceJson from current item.
  }
}

const slug = sourceJson.slug;
if (!slug) throw new Error('Missing slug for post-upload verification');
const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const blogIndexKey = sourceJson.blogIndexKey || $json.blogIndexKey || 'blog.html';
const normalizeFileName = (value = '') => String(value).replace(/\\/g, '/').split('/').pop().toLowerCase();
const expectedBlogIndexName = normalizeFileName(blogIndexKey);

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

const resolveVerifyBinary = () => {
  const fromCurrent = resolveBinaryPayload($binary || {});
  if (fromCurrent.data) return fromCurrent;

  const candidates = [
    'Download blog.html (verify)',
    'Download blog.html (verify)1',
    'Download blog.html',
    'Download blog.html1',
  ];

  for (const nodeName of candidates) {
    try {
      const item = $(nodeName).item;
      const fromItem = resolveBinaryPayload(item?.binary || {});
      if (fromItem.data) return fromItem;
    } catch (error) {
      // try next accessor
    }

    try {
      const first = $(nodeName).first();
      const fromFirst = resolveBinaryPayload(first?.binary || {});
      if (fromFirst.data) return fromFirst;
    } catch (error) {
      // try next candidate name
    }
  }

  return fromCurrent;
};

const resolvedBinary = resolveVerifyBinary();
if (!resolvedBinary.data && !resolvedBinary.key) {
  const jsonPreview = JSON.stringify($json || {}).slice(0, 500);
  throw new Error(
    `Post-upload verify missing blogIndexFile/data binary. json=${jsonPreview}`
  );
}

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
        // Try next candidate key.
      }
    }
  }

  const markerHint = isFilesystemBinaryMarker(raw)
    ? `data marker=${raw}`
    : `data length=${String(raw || '').length}`;
  throw new Error(
    `Post-upload verify could not read binary buffer for ${blogIndexKey} (${markerHint}, binaryKey=${resolved?.key || 'unknown'}).`
  );
};

const htmlBuffer = await getBinaryBuffer(resolvedBinary);
if (isGzipBuffer(htmlBuffer)) {
  throw new Error(
    `Post-upload verify could not parse ${blogIndexKey}: downloaded payload is gzip-compressed (binaryKey=${resolvedBinary.key || 'unknown'}).`
  );
}
const html = htmlBuffer.toString('utf8');
if (!looksLikeHtml(html)) {
  const headHex = htmlBuffer.subarray(0, 12).toString('hex');
  throw new Error(
    `Post-upload verify expected HTML but got non-HTML data (binaryKey=${resolvedBinary.key || 'unknown'}, fileName=${resolvedBinary.fileName || 'unknown'}, mimeType=${resolvedBinary.mimeType || 'unknown'}, headHex=${headHex}).`
  );
}
const href = sourceJson.expectedHref || `href="blog/${slug}.html"`;
const hrefPattern = new RegExp(
  `href=["'](?:https?:\\/\\/[^"'/]+)?(?:\\./|/)?blog/${escapeRegex(slug)}\\.html(?:[?#][^"']*)?["']`,
  'i'
);
const hasCard = hrefPattern.test(html) || html.includes(href);

let preparedHasCard = null;
let preparedBytes = null;
try {
  const preparedB64 =
    $binary?.updatedBlogIndex?.data ||
    $('Insert Card In blog.html').item.binary?.updatedBlogIndex?.data;
  if (preparedB64) {
    const preparedHtml = Buffer.from(preparedB64, 'base64').toString('utf8');
    preparedBytes = preparedHtml.length;
    preparedHasCard = hrefPattern.test(preparedHtml) || preparedHtml.includes(href);
  }
} catch (error) {
  // Keep verification focused on downloaded object.
}

if (!hasCard) {
  const sampleHrefs = (html.match(/href=["'][^"']+["']/gi) || []).slice(0, 12).join(', ') || 'none';
  throw new Error(
    `Post-upload verify failed: blog.html in S3 does not contain ${href}; sampleHrefs=${sampleHrefs}; preparedHasCard=${preparedHasCard}; insertStrategy=${sourceJson.insertStrategy || 'unknown'}`
  );
}

return {
  json: {
    ...$json,
    ...sourceJson,
    verifyInS3: true,
    verifyHref: href,
    verifyPattern: `(?:https://host)?(?:./|/)?blog/${slug}.html`,
    verifyBytes: html.length,
    verifyBinaryKey: resolvedBinary.key || '',
    preparedHasCard,
    preparedBytes,
    verifyMessage:
      'S3 blog.html contains the new card link. If website is unchanged, issue is CDN/browser cache or different origin bucket.',
  },
  binary: {
    ...$binary,
  },
};
