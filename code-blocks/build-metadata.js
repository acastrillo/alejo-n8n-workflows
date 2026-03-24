const stripFence = (s = '') =>
  s.replace(/^```(?:markdown|md)?\s*/i, '').replace(/\s*```$/, '').trim();

const markdown = stripFence($json.markdown || '');
if (!markdown) throw new Error('Missing markdown from Blog Post Creator');

const headingMatch = markdown.match(/^#\s+(.+)$/m);
const firstLine = markdown.split('\n').map(l => l.trim()).find(Boolean) || 'CannaShield Update';
const rawTitle = (headingMatch?.[1] || firstLine).replace(/^#+\s*/, '').trim();

const slug = rawTitle.toLowerCase()
  .replace(/['"]/g, '')
  .replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 80);

const plain = markdown
  .replace(/```[\s\S]*?```/g, ' ')
  .replace(/`[^`]+`/g, ' ')
  .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
  .replace(/\[[^\]]+\]\([^)]+\)/g, ' ')
  .replace(/[#>*_~-]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const words = plain ? plain.split(' ').length : 0;
const readMinutes = Math.max(3, Math.round(words / 200));
const sentences = plain.match(/[^.!?]+[.!?]+/g) || [];
const excerpt = (sentences[0] || plain || rawTitle).trim().slice(0, 170);

const normalizeBase64 = (value = '') =>
  String(value).replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');

const isLikelyBase64 = (value = '') => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.length > 100 && /^[A-Za-z0-9+/=_\r\n-]+$/.test(trimmed);
};

const findImageInBinary = (binary = {}) => {
  const entries = Object.entries(binary || {});

  for (const [, file] of entries) {
    if (file?.data && file?.mimeType?.startsWith('image/')) {
      return { data: normalizeBase64(file.data), mimeType: file.mimeType };
    }
  }

  for (const [key, file] of entries) {
    if (file?.data && String(key).toLowerCase().includes('image')) {
      return { data: normalizeBase64(file.data), mimeType: file.mimeType || 'image/png' };
    }
  }

  for (const [, file] of entries) {
    if (file?.data) {
      return { data: normalizeBase64(file.data), mimeType: file.mimeType || 'image/png' };
    }
  }

  return null;
};

const findImageInJson = (root) => {
  const queue = [root];
  const visited = new Set();

  while (queue.length) {
    const current = queue.shift();
    if (!current || typeof current !== 'object') continue;
    if (visited.has(current)) continue;
    visited.add(current);

    const rootMimeType = current.mimeType || current.mime_type;
    if (
      typeof rootMimeType === 'string' &&
      rootMimeType.startsWith('image/') &&
      typeof current.data === 'string'
    ) {
      return { data: normalizeBase64(current.data), mimeType: rootMimeType };
    }

    const inlineData = current.inlineData || current.inline_data;
    const inlineMimeType = inlineData?.mimeType || inlineData?.mime_type;
    if (
      inlineData &&
      typeof inlineMimeType === 'string' &&
      inlineMimeType.startsWith('image/') &&
      typeof inlineData.data === 'string'
    ) {
      return {
        data: normalizeBase64(inlineData.data),
        mimeType: inlineMimeType,
      };
    }

    for (const [key, value] of Object.entries(current)) {
      if (typeof value === 'string') {
        const dataUrlMatch = value.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/);
        if (dataUrlMatch) {
          return { data: normalizeBase64(dataUrlMatch[2]), mimeType: dataUrlMatch[1] };
        }

        const lowered = key.toLowerCase();
        if ((lowered.includes('image') || lowered.includes('base64')) && isLikelyBase64(value)) {
          return { data: normalizeBase64(value), mimeType: 'image/png' };
        }
      } else if (Array.isArray(value)) {
        queue.push(...value);
      } else if (value && typeof value === 'object') {
        queue.push(value);
      }
    }
  }

  return null;
};

const getGeminiItem = () => {
  try {
    return $('Advance Gemini').item;
  } catch (error) {
    // Fall through to alternate accessor.
  }

  try {
    const first = $('Advance Gemini').first();
    if (first) return first;
  } catch (error) {
    // In runOnceForEachItem mode, avoid .all() accessors.
  }

  return null;
};

const gemItem = getGeminiItem() || {};

const imageFromGemBinary = findImageInBinary(gemItem?.binary);
const imageFromCurrentBinary = findImageInBinary($binary);
const imageFromGemJson = findImageInJson(gemItem?.json);

// Primary source is merged binary from the upstream Merge node.
const heroImage = imageFromCurrentBinary || imageFromGemBinary || imageFromGemJson;
if (!heroImage?.data) {
  const gemBinaryKeys = Object.keys(gemItem?.binary || {}).join(', ') || 'none';
  const gemJsonKeys = Object.keys(gemItem?.json || {}).slice(0, 25).join(', ') || 'none';
  const gemImageUrl = gemItem?.json?.imageUrl || gemItem?.json?.images?.[0]?.url || '';
  const s3Hint = gemImageUrl
    ? `; imageUrl=${gemImageUrl}; hint=Advance Gemini returned URL-only output (likely Upload to S3 enabled), disable Upload to S3 to output binary`
    : '';
  throw new Error(
    `No image data found in Advance Gemini output (binary/json). binaryKeys=${gemBinaryKeys}; jsonKeys=${gemJsonKeys}${s3Hint}`
  );
}

const imageBase64 = heroImage.data;
const mimeType = heroImage.mimeType || 'image/png';
const ext = (mimeType.includes('jpeg') || mimeType.includes('jpg'))
  ? 'jpg'
  : (mimeType.includes('webp') ? 'webp' : 'png');
const imageFileName = `${slug}.${ext}`;

return {
  json: {
    bucket: $json.bucket,
    region: $json.region,
    blogIndexKey: $json.blogIndexKey,
    siteBaseUrl: $json.siteBaseUrl,
    category: $json.category || 'THREAT INTEL',
    sourceUrl: $json.sourceUrl || '',
    markdown,
    title: rawTitle,
    slug,
    excerpt,
    readMinutes,
    publishedDisplay: $json.publishedDisplay,
    publishedISO: $json.publishedISO,
    imageFileName,
    postKey: `blog/${slug}.html`,
    postUrl: `${$json.siteBaseUrl}/blog/${slug}.html`,
  },
  binary: {
    heroImage: {
      data: imageBase64,
      mimeType: mimeType,
      fileName: imageFileName,
    }
  }
};
