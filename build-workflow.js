const fs = require('fs');
const path = require('path');

// Read existing workflow
const existing = JSON.parse(fs.readFileSync(path.join(__dirname, 'story-to-blog-workflow.json'), 'utf8'));

// Read code blocks
const buildMetadataCode = fs.readFileSync(path.join(__dirname, 'code-blocks', 'build-metadata.js'), 'utf8');
const renderArticleCode = fs.readFileSync(path.join(__dirname, 'code-blocks', 'render-article.js'), 'utf8');
const insertCardCode = fs.readFileSync(path.join(__dirname, 'code-blocks', 'insert-card.js'), 'utf8');

// ── New Nodes ──────────────────────────────────────────────────────

const newNodes = [
  // 1) Publish Config (Set)
  {
    parameters: {
      assignments: {
        assignments: [
          { id: "a1b2c3d4-0001-4000-8000-000000000001", name: "bucket", value: "REPLACE_WITH_S3_BUCKET", type: "string" },
          { id: "a1b2c3d4-0001-4000-8000-000000000002", name: "region", value: "us-east-1", type: "string" },
          { id: "a1b2c3d4-0001-4000-8000-000000000003", name: "siteBaseUrl", value: "https://cannashieldct.com", type: "string" },
          { id: "a1b2c3d4-0001-4000-8000-000000000004", name: "blogIndexKey", value: "blog.html", type: "string" },
          { id: "a1b2c3d4-0001-4000-8000-000000000005", name: "category", value: "THREAT INTEL", type: "string" },
          { id: "a1b2c3d4-0001-4000-8000-000000000006", name: "sourceUrl", value: "={{ $('Setup Fields url and prompts').item.json[\"cyber sec story url\"] || \"\" }}", type: "string" },
          { id: "a1b2c3d4-0001-4000-8000-000000000007", name: "markdown", value: "={{ $('Blog Post Creator').item.json.output }}", type: "string" },
          { id: "a1b2c3d4-0001-4000-8000-000000000009", name: "publishedDisplay", value: "={{ $now.toFormat('LLL dd, yyyy') }}", type: "string" },
          { id: "a1b2c3d4-0001-4000-8000-00000000000a", name: "publishedISO", value: "={{ $now.toISODate() }}", type: "string" }
        ]
      },
      options: {}
    },
    id: "b0e1f2a3-1001-4000-9000-100000000001",
    name: "Publish Config",
    type: "n8n-nodes-base.set",
    typeVersion: 3.4,
    position: [-1216, 704]
  },

  // 2) Build Metadata + Hero Binary (Code)
  {
    parameters: {
      jsCode: buildMetadataCode,
      mode: "runOnceForEachItem"
    },
    id: "b0e1f2a3-1001-4000-9000-100000000002",
    name: "Build Metadata + Hero Binary",
    type: "n8n-nodes-base.code",
    typeVersion: 2,
    position: [-816, 704]
  },

  // 3) Markdown to HTML (Markdown)
  {
    parameters: {
      mode: "markdownToHtml",
      markdown: "={{ $json.markdown }}",
      destinationKey: "html",
      options: {}
    },
    id: "b0e1f2a3-1001-4000-9000-100000000003",
    name: "Markdown to HTML",
    type: "n8n-nodes-base.markdown",
    typeVersion: 1,
    position: [-416, 704]
  },

  // 4) Render Article + Card (Code)
  {
    parameters: {
      jsCode: renderArticleCode,
      mode: "runOnceForEachItem"
    },
    id: "b0e1f2a3-1001-4000-9000-100000000004",
    name: "Render Article + Card",
    type: "n8n-nodes-base.code",
    typeVersion: 2,
    position: [-16, 704]
  },

  // 5) Upload Hero Image (AWS S3)
  {
    parameters: {
      resource: "file",
      operation: "upload",
      bucketName: "={{ $json.bucket }}",
      fileName: "={{ $json.imageFileName }}",
      binaryData: true,
      binaryPropertyName: "heroImage",
      additionalFields: {}
    },
    id: "b0e1f2a3-1001-4000-9000-100000000005",
    name: "Upload Hero Image",
    type: "n8n-nodes-base.awsS3",
    typeVersion: 2,
    position: [384, 704],
    credentials: {
      aws: {
        id: "REPLACE_WITH_AWS_CREDENTIAL_ID",
        name: "AWS account"
      }
    }
  },

  // 6) Upload Article (AWS S3)
  {
    parameters: {
      resource: "file",
      operation: "upload",
      bucketName: "={{ $json.bucket || $('Render Article + Card').item.json.bucket || 'cannashieldct.com' }}",
      fileName: "={{ $json.postKey || $('Render Article + Card').item.json.postKey }}",
      binaryData: true,
      binaryPropertyName: "articleFile",
      additionalFields: {}
    },
    id: "b0e1f2a3-1001-4000-9000-100000000006",
    name: "Upload Article",
    type: "n8n-nodes-base.awsS3",
    typeVersion: 2,
    position: [784, 704],
    credentials: {
      aws: {
        id: "REPLACE_WITH_AWS_CREDENTIAL_ID",
        name: "AWS account"
      }
    }
  },

  // 7) Download blog.html (AWS S3)
  {
    parameters: {
      resource: "file",
      operation: "download",
      bucketName: "={{ $json.bucket || $('Render Article + Card').item.json.bucket || 'cannashieldct.com' }}",
      fileKey: "={{ $json.blogIndexKey || $('Render Article + Card').item.json.blogIndexKey || 'blog.html' }}",
      binaryPropertyName: "blogIndexFile"
    },
    id: "b0e1f2a3-1001-4000-9000-100000000007",
    name: "Download blog.html",
    type: "n8n-nodes-base.awsS3",
    typeVersion: 2,
    continueOnFail: true,
    position: [1184, 704],
    credentials: {
      aws: {
        id: "REPLACE_WITH_AWS_CREDENTIAL_ID",
        name: "AWS account"
      }
    }
  },

  // 8) Insert Card In blog.html (Code)
  {
    parameters: {
      jsCode: insertCardCode,
      mode: "runOnceForEachItem"
    },
    id: "b0e1f2a3-1001-4000-9000-100000000008",
    name: "Insert Card In blog.html",
    type: "n8n-nodes-base.code",
    typeVersion: 2,
    position: [1584, 704]
  },

  // 9) Upload Updated blog.html (AWS S3)
  {
    parameters: {
      resource: "file",
      operation: "upload",
      bucketName: "={{ $json.bucket }}",
      fileName: "={{ $json.blogIndexKey || 'blog.html' }}",
      binaryData: true,
      binaryPropertyName: "updatedBlogIndex",
      additionalFields: {}
    },
    id: "b0e1f2a3-1001-4000-9000-100000000009",
    name: "Upload Updated blog.html",
    type: "n8n-nodes-base.awsS3",
    typeVersion: 2,
    position: [1984, 704],
    credentials: {
      aws: {
        id: "REPLACE_WITH_AWS_CREDENTIAL_ID",
        name: "AWS account"
      }
    }
  }
];

// ── New Connections ────────────────────────────────────────────────

const newConnections = {
  "Advance Gemini": {
    main: [[{ node: "Publish Config", type: "main", index: 0 }]]
  },
  "Publish Config": {
    main: [[{ node: "Build Metadata + Hero Binary", type: "main", index: 0 }]]
  },
  "Build Metadata + Hero Binary": {
    main: [[{ node: "Markdown to HTML", type: "main", index: 0 }]]
  },
  "Markdown to HTML": {
    main: [[{ node: "Render Article + Card", type: "main", index: 0 }]]
  },
  "Render Article + Card": {
    main: [[
      { node: "Upload Hero Image", type: "main", index: 0 },
      { node: "Upload Article", type: "main", index: 0 }
    ]]
  },
  "Upload Article": {
    main: [[{ node: "Download blog.html", type: "main", index: 0 }]]
  },
  "Download blog.html": {
    main: [[{ node: "Insert Card In blog.html", type: "main", index: 0 }]]
  },
  "Insert Card In blog.html": {
    main: [[{ node: "Upload Updated blog.html", type: "main", index: 0 }]]
  }
};

// ── Merge ──────────────────────────────────────────────────────────

// Remove any previously added new nodes (idempotent rebuild)
const newNodeIds = new Set(newNodes.map(n => n.id));
existing.nodes = existing.nodes.filter(n => !newNodeIds.has(n.id));

// Add new nodes
existing.nodes = existing.nodes.concat(newNodes);

// Merge connections (keep existing, add new)
for (const [nodeName, conn] of Object.entries(newConnections)) {
  existing.connections[nodeName] = conn;
}

// Write output
const output = JSON.stringify(existing, null, 2);
fs.writeFileSync(path.join(__dirname, 'story-to-blog-workflow.json'), output, 'utf8');

console.log('Workflow updated successfully!');
console.log(`Total nodes: ${existing.nodes.length}`);
console.log(`Total connections: ${Object.keys(existing.connections).length}`);
console.log('\nNew nodes added:');
newNodes.forEach(n => console.log(`  - ${n.name} (${n.type})`));
console.log('\nREMINDER: Replace these placeholders before importing:');
console.log('  - REPLACE_WITH_S3_BUCKET (in Publish Config node)');
console.log('  - REPLACE_WITH_AWS_CREDENTIAL_ID (in all S3 nodes)');
