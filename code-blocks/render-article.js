const esc = (s = '') =>
  s.replace(/&/g, '&amp;')
   .replace(/</g, '&lt;')
   .replace(/>/g, '&gt;')
   .replace(/"/g, '&quot;');

const title = $json.title;
const category = $json.category;
const publishedDisplay = $json.publishedDisplay;
const readMinutes = $json.readMinutes;
const excerpt = $json.excerpt;
const imageFileName = $json.imageFileName;
const sourceUrl = $json.sourceUrl || '';
const slug = $json.slug;

const bodyHtml = $json.html || $json.bodyHtml;
if (!bodyHtml) throw new Error('Markdown node did not return HTML');

const sourceBlock = sourceUrl
  ? `<p style="font-size:0.9rem;"><em>Source: <a href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(sourceUrl)}</a></em></p>`
  : '';

const articleHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="${esc(excerpt)}" />
  <title>${esc(title)} | CannaShield Blog</title>
  <link rel="icon" type="image/png" href="../favicon.png" />
  <link rel="stylesheet" href="../styles.css" />
  <style>
    .article-container { max-width: 800px; margin: 0 auto; padding: 4rem 1rem; }
    .article-header { margin-bottom: 3rem; text-align: center; }
    .article-meta { color: var(--text-muted); font-family: var(--font-mono); font-size: 0.9rem; margin-top: 1rem; }
    .article-content { font-size: 1.125rem; color: #ddd; line-height: 1.8; }
    .article-content h2 { margin-top: 2.5rem; color: var(--primary); font-size: 1.5rem; margin-bottom: 1rem; }
    .article-content a { color: var(--primary); text-decoration: none; border-bottom: 1px dotted var(--primary); }
    .article-content a:hover { border-bottom: 1px solid var(--primary); }
    .back-link { display: inline-block; margin-bottom: 2rem; color: var(--primary); font-family: var(--font-mono); text-decoration: none; }
    .back-link:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div id="navbar-placeholder"></div>
  <article class="article-container fade-in">
    <a href="../blog.html" class="back-link">← Back to Blog</a>
    <header class="article-header">
      <div style="margin-bottom:2rem;border-radius:8px;overflow:hidden;box-shadow:0 4px 20px rgba(0,255,157,0.1);">
        <img src="../${esc(imageFileName)}" alt="${esc(title)}" style="width:100%;height:auto;display:block;">
      </div>
      <span style="border:1px solid var(--primary);color:var(--primary);padding:0.2rem 0.6rem;border-radius:4px;font-family:var(--font-mono);font-size:0.8rem;">${esc(category)}</span>
      <h1 style="margin-top:1rem;font-size:2.5rem;line-height:1.2;">${esc(title)}</h1>
      <div class="article-meta">Published on ${esc(publishedDisplay)} • ${readMinutes} min read</div>
    </header>

    <div class="article-content">
      <p class="lead" style="font-size:1.3rem;color:#fff;margin-bottom:2rem;">${esc(excerpt)}</p>
      ${bodyHtml}
      ${sourceBlock}
      <hr style="border:0;border-top:1px solid rgba(255,255,255,0.1);margin:3rem 0;">
      <p class="lead" style="text-align:center;">Don't gamble with your license or your data.</p>
      <p style="text-align:center;">At CannaShield CT, we provide Virtual CISO and GRC expertise to keep your operation secure and compliant.</p>
    </div>

    <div style="text-align:center;margin-top:3rem;">
      <h3>Protect Your Grow</h3>
      <p style="color:var(--text-muted);margin-bottom:2rem;">Get a free quick assessment today.</p>
      <a href="../free-cannashieldct-cybersec-assessment.html" class="cta-button">Get Free GRC Assessment</a>
    </div>
  </article>
  <div id="footer-placeholder"></div>

  <script>
    document.addEventListener("DOMContentLoaded", function () {
      fetch("../navbar.html")
        .then(r => r.text())
        .then(data => {
          let content = data.replace(/href="/g, 'href="../').replace(/src="/g, 'src="../');
          document.getElementById("navbar-placeholder").innerHTML = content;
        });

      fetch("../footer.html")
        .then(r => r.text())
        .then(data => {
          let content = data.replace(/href="/g, 'href="../').replace(/src="/g, 'src="../');
          document.getElementById("footer-placeholder").innerHTML = content;
        });
    });
  </script>
</body>
</html>`;

const cardHtml = `
            <article class="card">
                <div style="height: 200px; background: #1a1a1a; display: flex; align-items: center; justify-content: center; margin: -1.5rem -1.5rem 1.5rem -1.5rem; border-bottom: 1px solid var(--border-color); overflow: hidden;">
                    <img src="${esc(imageFileName)}" alt="${esc(title)}" style="width: 100%; height: 100%; object-fit: cover;">
                </div>
                <div style="margin-bottom: 1rem;">
                    <span style="color: var(--primary); font-family: var(--font-mono); font-size: 0.8rem; border: 1px solid var(--primary); padding: 0.2rem 0.6rem; border-radius: 4px;">${esc(category)}</span>
                    <span style="color: var(--text-muted); font-size: 0.8rem; margin-left: 0.5rem;">${esc(publishedDisplay)}</span>
                </div>
                <h3>${esc(title)}</h3>
                <p>${esc(excerpt)}</p>
                <a href="blog/${esc(slug)}.html" class="cta-button" style="font-size: 0.9rem; padding: 0.5rem 1rem;">Read More</a>
            </article>`;

// Markdown node can drop binary data, so rehydrate hero image from the source node.
let heroImage = $binary?.heroImage;
if (!heroImage) {
  try {
    heroImage = $('Build Metadata + Hero Binary').item.binary?.heroImage;
  } catch (error) {
    // Keep fallback error below concise and actionable.
  }
}
if (!heroImage?.data) {
  throw new Error('Missing heroImage binary before Upload Hero Image');
}

return {
  json: { ...$json, cardHtml },
  binary: {
    ...$binary,
    heroImage,
    articleFile: {
      data: Buffer.from(articleHtml, 'utf8').toString('base64'),
      mimeType: 'text/html',
      fileName: `${slug}.html`,
    }
  }
};
