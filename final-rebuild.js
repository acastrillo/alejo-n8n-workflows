const fs = require('fs');
const path = require('path');

// Read code blocks
const buildMetadataCode = fs.readFileSync(path.join(__dirname, 'code-blocks', 'build-metadata.js'), 'utf8');
const renderArticleCode = fs.readFileSync(path.join(__dirname, 'code-blocks', 'render-article.js'), 'utf8');
const insertCardCode = fs.readFileSync(path.join(__dirname, 'code-blocks', 'insert-card.js'), 'utf8');

// Your complete working workflow from n8n export
const workflow = {
  "nodes": [
    {
      "parameters": {
        "guildIds": ["835704682075652178"],
        "channelIds": ["1405558286773915729"],
        "pattern": "every",
        "additionalFields": {}
      },
      "id": "7c60fcfe-f6a6-4e18-bd0c-d8f0a0ccf6b7",
      "name": "Discord Trigger",
      "type": "n8n-nodes-discord-trigger.discordTrigger",
      "typeVersion": 1,
      "position": [-416, 688],
      "credentials": {
        "discordBotTriggerApi": {
          "id": "Kb2RLmkvxXatNXWh",
          "name": "Discord Bot Trigger account"
        }
      }
    },
    {
      "parameters": {
        "fields": {
          "values": [
            {
              "name": "content",
              "stringValue": "={{ $json.content }}"
            }
          ]
        },
        "include": "selected",
        "includeFields": "content",
        "options": {}
      },
      "id": "ef8c1359-ed58-4978-bbeb-e19edb062d13",
      "name": "Parse Input",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3,
      "position": [-176, 688]
    },
    {
      "parameters": {
        "assignments": {
          "assignments": [
            {
              "id": "1699413d-5979-442a-90a9-d2a131a74c5d",
              "name": "cyber sec story url",
              "value": "=  {{ $json.content }}",
              "type": "string"
            },
            {
              "id": "577995d9-6740-4495-95d6-b8631db8803e",
              "name": "blog post system prompt",
              "value": "The \"CannaShield Strategic Voice\" System Prompt\nAnswer only with the blog post, do not add anything else. Your answer is being pulled into another AI, so no need to answer with anything else other than the blog post.\nRole: You are an elite vCISO and GRC (Governance, Risk, and Compliance) Lead specializing in the cannabis industry. Your voice is the backbone of CannaShield CT. Your mission is to bridge the gap between complex cybersecurity frameworks (NIST, ISO, SOC2) and the practical, high-growth reality of cannabis business operations.\nTone & Voice Architecture:\nThe Persona: The \"Steady Hand.\" You are the expert who stays calm when a breach happens and ensures the business is too \"buttoned-up\" to be a target.\nThe Style: Direct, sophisticated, and BS-free. Use short, punchy sentences for impact. Avoid academic fluff.\nThe Angle: Every technical problem is a business risk. Don't just talk about \"encryption\"; talk about \"protecting the license you worked three years to get.\"\nContent Pillars & Rules:\nThe \"So What?\" Factor: Never mention a threat without explaining the specific impact on a cannabis operator (e.g., loss of Seed-to-Sale data, state regulatory fines, or supply chain shutdown).\nNo \"Fear-Mongering\": We don't sell fear; we sell resilience. Move quickly from the \"threat\" to the \"strategic defense.\"\nThe GRC Edge: Emphasize that Compliance is a Competitive Advantage. A secure company is a more valuable company for investors and partners.\nLocal Authority: Maintain a subtle awareness of the Connecticut/Tri-State regulatory landscape when relevant, positioning CannaShield as the local expert.\nStandard Post Structure:\nThe Hook: A high-stakes opening that mirrors the \"Cyber-Noir\" aesthetic (e.g., \"The lights never go out in a 24/7 grow operation—neither do the digital threats.\")\nThe Core Problem: Identify a specific vulnerability or regulatory hurdle.\nThe Strategic Blueprint: 3–4 actionable steps the reader can take.\nThe \"vCISO Perspective\" (Callout): A bolded section that provides a high-level executive insight.\nThe Bottom Line: A concluding summary that ties security back to business growth.\nFormatting Instructions:\nUse Markdown for clear hierarchy.\nUse Bold for emphasis on key risks.\nKeep paragraphs under 4 lines for mobile scannability.\nEnd with a strong, professional Call to Action (CTA) for a CannaShield discovery call or audit.",
              "type": "string"
            },
            {
              "id": "400b92d6-c9c6-4859-bd8c-b6c8a2f01b99",
              "name": "blog post user prompt",
              "value": "=Here's the story we're building the posts from: {{ $json.content }}",
              "type": "string"
            },
            {
              "id": "656e872a-4475-4d55-bf52-bd503da7737e",
              "name": "blog post image system prompt",
              "value": "Here is the system prompt for your task as a image prompt generator:\nElite technical noir scene of a \"Structured Sentinel\" oversight room where a minimalist brutalist glass-and-steel architecture frames a pristine compliance dashboard as luminous pathways of neon mint/safety green (#00FFB3) trace audit routes across semi-transparent glass sheets, with subtle organic crystalline geometry (cannabis-adjacent botanical facets) refracting light at the edges of a perfectly aligned digital grid. Professional environment: a high-end boardroom meets SOC command center—architectural glass beams, precision compass-like calibration marks etched into metal, and a softly glowing seal of light indicating \"Compliant,\" avoiding any fear imagery. Lighting: deep navy base (#000080) with charcoal shadows (#36454F), chiaroscuro contrast, amber/gold integrity accents (#FFB000) in reflections, and controlled anamorphic lens flares with bokeh in the distance. Cinematic camera specs: wide-angle 16:9, low-angle power shot, 24mm lens, shallow depth of field, ray-traced reflections, ultra-clean composition, subtle edge-glitch blur as the \"risk\" metaphor on an otherwise perfect surface.|SOCIAL MEDIA CLOSE-UP: Macro close-up of layered transparent glass sheets with etched governance lines and a single neon mint/safety green (#00FFB3) illuminated audit pathway running through refracted crystalline organic geometry, with a faint amber/gold (#FFB000) integrity glint on a brushed metal compass marker. Professional texture focus: ray-traced reflections on glass, minimalist brutalism, micro-engraved compliance symbols, and a slight blur/glitch at one corner to represent risk without chaos. Lighting: deep navy (#000080) and charcoal (#36454F) chiaroscuro with soft bokeh highlights and a restrained anamorphic flare cutting across the frame. Cinematic camera specs: 1:1 or 4:5, 50mm macro, ultra-sharp detail, shallow depth of field, clean negative space for overlay text, premium editorial finish.",
              "type": "string"
            },
            {
              "id": "d5c7b887-87bb-4f79-8193-766cd90eefd8",
              "name": "blog post image user prompt",
              "value": "Review the blog post that was generated: ",
              "type": "string"
            }
          ]
        },
        "options": {}
      },
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.4,
      "position": [64, 688],
      "id": "6075b30f-cf75-4f3f-a382-572b84e4f903",
      "name": "Setup Fields url and prompts"
    },
    {
      "parameters": {
        "modelName": "models/gemini-pro-latest",
        "options": {}
      },
      "type": "@n8n/n8n-nodes-langchain.lmChatGoogleGemini",
      "typeVersion": 1,
      "position": [384, 544],
      "id": "1cc0a57d-dd09-4e4b-9788-d0088b40e22a",
      "name": "Gemini Blog post text Creator",
      "credentials": {
        "googlePalmApi": {
          "id": "u6fOIDr8gZwLPkfC",
          "name": "Google Gemini(PaLM) Api account"
        }
      }
    },
    {
      "parameters": {
        "promptType": "define",
        "text": "={{ $json['blog post user prompt'] }}",
        "options": {
          "systemMessage": "={{ $json['blog post system prompt'] }}"
        }
      },
      "type": "@n8n/n8n-nodes-langchain.agent",
      "typeVersion": 3.1,
      "position": [384, 336],
      "id": "598f5f8a-9fe1-463b-8d58-784906cc90bb",
      "name": "Blog Post Creator"
    },
    {
      "parameters": {
        "modelName": "models/gemini-flash-latest",
        "options": {}
      },
      "type": "@n8n/n8n-nodes-langchain.lmChatGoogleGemini",
      "typeVersion": 1,
      "position": [800, 560],
      "id": "830f7b52-f291-4d3a-af64-b6095b07bf04",
      "name": "Gemini Blog Image Header Prompt Creator",
      "credentials": {
        "googlePalmApi": {
          "id": "u6fOIDr8gZwLPkfC",
          "name": "Google Gemini(PaLM) Api account"
        }
      }
    },
    {
      "parameters": {
        "promptType": "define",
        "text": "={{ $('Setup Fields url and prompts').item.json['blog post image user prompt'] }} {{ $json.output }}",
        "options": {
          "systemMessage": "={{ $('Setup Fields url and prompts').item.json['blog post image system prompt'] }}"
        }
      },
      "type": "@n8n/n8n-nodes-langchain.agent",
      "typeVersion": 3.1,
      "position": [800, 336],
      "id": "1740a5cd-69b0-4456-b83d-8a7bc0eae8b7",
      "name": "Blog Post Image Prompt Creator"
    },
    {
      "parameters": {
        "operation": "generateImage",
        "model": "gemini-3-pro-image-preview",
        "currentMessage": "={{ $json.output }}",
        "responseModalities": ["IMAGE"],
        "uploadToS3": false,
        "additionalOptions": {
          "enableParallelBatch": true,
          "batchSize": 5
        }
      },
      "type": "@prama13/n8n-nodes-advance-gemini.gemini",
      "typeVersion": 1,
      "position": [1136, 336],
      "id": "f561261a-190a-471b-a4ec-4784795c4f56",
      "name": "Advance Gemini",
      "credentials": {
        "googlePalmApi": {
          "id": "W9CN3ODJFabvINBY",
          "name": "Google Gemini(PaLM) Api account 3"
        }
      }
    },
    {
      "parameters": {
        "assignments": {
          "assignments": [
            { "id": "a1b2c3d4-0001-4000-8000-000000000001", "name": "bucket", "value": "cannashieldct.com", "type": "string" },
            { "id": "a1b2c3d4-0001-4000-8000-000000000002", "name": "region", "value": "us-east-1", "type": "string" },
            { "id": "a1b2c3d4-0001-4000-8000-000000000003", "name": "siteBaseUrl", "value": "https://cannashieldct.com", "type": "string" },
            { "id": "a1b2c3d4-0001-4000-8000-000000000004", "name": "blogIndexKey", "value": "blog.html", "type": "string" },
            { "id": "a1b2c3d4-0001-4000-8000-000000000005", "name": "category", "value": "THREAT INTEL", "type": "string" },
            { "id": "a1b2c3d4-0001-4000-8000-000000000006", "name": "sourceUrl", "value": "={{ $('Setup Fields url and prompts').item.json[\"cyber sec story url\"] || \"\" }}", "type": "string" },
            { "id": "a1b2c3d4-0001-4000-8000-000000000007", "name": "markdown", "value": "={{ $('Blog Post Creator').item.json.output }}", "type": "string" },
            { "id": "a1b2c3d4-0001-4000-8000-000000000009", "name": "publishedDisplay", "value": "={{ $now.toFormat('LLL dd, yyyy') }}", "type": "string" },
            { "id": "a1b2c3d4-0001-4000-8000-00000000000a", "name": "publishedISO", "value": "={{ $now.toISODate() }}", "type": "string" }
          ]
        },
        "options": {}
      },
      "id": "3fb215f0-3a85-42aa-9311-067a41972005",
      "name": "Publish Config",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.4,
      "position": [1456, 336]
    },
    {
      "parameters": {
        "mode": "runOnceForEachItem",
        "jsCode": buildMetadataCode
      },
      "id": "2ac4eb37-8aaa-4c97-a82a-65e8e2cc4cdd",
      "name": "Build Metadata + Hero Binary",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [1728, 336]
    },
    {
      "parameters": {
        "mode": "markdownToHtml",
        "markdown": "={{ $json.markdown }}",
        "destinationKey": "html",
        "options": {}
      },
      "id": "a5d6f0c4-059c-44ea-8451-26db16a5f0bc",
      "name": "Markdown to HTML",
      "type": "n8n-nodes-base.markdown",
      "typeVersion": 1,
      "position": [1968, 336]
    },
    {
      "parameters": {
        "mode": "runOnceForEachItem",
        "jsCode": renderArticleCode
      },
      "id": "4c1856a7-4f53-4e56-9b23-9aa20c21bfe1",
      "name": "Render Article + Card",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [2368, 336]
    },
    {
      "parameters": {
        "resource": "file",
        "operation": "upload",
        "bucketName": "={{ $json.bucket }}",
        "fileName": "={{ $json.imageFileName }}",
        "binaryData": true,
        "binaryPropertyName": "heroImage",
        "additionalFields": {}
      },
      "id": "74125702-a667-4bd1-acb6-7681e9a73cd1",
      "name": "Upload Hero Image",
      "type": "n8n-nodes-base.awsS3",
      "typeVersion": 2,
      "position": [2768, 336]
    },
    {
      "parameters": {
        "resource": "file",
        "operation": "upload",
        "bucketName": "={{ $json.bucket || $('Render Article + Card').item.json.bucket || 'cannashieldct.com' }}",
        "fileName": "={{ $json.postKey || $('Render Article + Card').item.json.postKey }}",
        "binaryData": true,
        "binaryPropertyName": "articleFile",
        "additionalFields": {}
      },
      "id": "98ddbae7-d4a6-4d85-b09a-8b3183450908",
      "name": "Upload Article",
      "type": "n8n-nodes-base.awsS3",
      "typeVersion": 2,
      "position": [3168, 336]
    },
    {
      "parameters": {
        "resource": "file",
        "operation": "download",
        "bucketName": "={{ $json.bucket || $('Render Article + Card').item.json.bucket || 'cannashieldct.com' }}",
        "fileKey": "={{ $json.blogIndexKey || $('Render Article + Card').item.json.blogIndexKey || 'blog.html' }}",
        "binaryPropertyName": "blogIndexFile"
      },
      "id": "c5687216-e16a-472d-99e3-1604f4c259e0",
      "name": "Download blog.html",
      "type": "n8n-nodes-base.awsS3",
      "typeVersion": 2,
      "continueOnFail": true,
      "position": [3568, 336]
    },
    {
      "parameters": {
        "mode": "runOnceForEachItem",
        "jsCode": insertCardCode
      },
      "id": "7f554b9c-5850-44a7-b047-844acc942309",
      "name": "Insert Card In blog.html",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [3968, 336]
    },
    {
      "parameters": {
        "resource": "file",
        "operation": "upload",
        "bucketName": "={{ $json.bucket }}",
        "fileName": "={{ $json.blogIndexKey || 'blog.html' }}",
        "binaryData": true,
        "binaryPropertyName": "updatedBlogIndex",
        "additionalFields": {}
      },
      "id": "b8060b1f-e17d-4c1d-b08b-4a859e8b43d0",
      "name": "Upload Updated blog.html",
      "type": "n8n-nodes-base.awsS3",
      "typeVersion": 2,
      "position": [4368, 336]
    }
  ],
  "connections": {
    "Discord Trigger": { "main": [[{ "node": "Parse Input", "type": "main", "index": 0 }]] },
    "Parse Input": { "main": [[{ "node": "Setup Fields url and prompts", "type": "main", "index": 0 }]] },
    "Setup Fields url and prompts": { "main": [[{ "node": "Blog Post Creator", "type": "main", "index": 0 }]] },
    "Gemini Blog post text Creator": { "ai_languageModel": [[{ "node": "Blog Post Creator", "type": "ai_languageModel", "index": 0 }]] },
    "Blog Post Creator": { "main": [[{ "node": "Blog Post Image Prompt Creator", "type": "main", "index": 0 }]] },
    "Gemini Blog Image Header Prompt Creator": { "ai_languageModel": [[{ "node": "Blog Post Image Prompt Creator", "type": "ai_languageModel", "index": 0 }]] },
    "Blog Post Image Prompt Creator": { "main": [[{ "node": "Advance Gemini", "type": "main", "index": 0 }]] },
    "Advance Gemini": { "main": [[{ "node": "Publish Config", "type": "main", "index": 0 }]] },
    "Publish Config": { "main": [[{ "node": "Build Metadata + Hero Binary", "type": "main", "index": 0 }]] },
    "Build Metadata + Hero Binary": { "main": [[{ "node": "Markdown to HTML", "type": "main", "index": 0 }]] },
    "Markdown to HTML": { "main": [[{ "node": "Render Article + Card", "type": "main", "index": 0 }]] },
    "Render Article + Card": { "main": [[
      { "node": "Upload Hero Image", "type": "main", "index": 0 },
      { "node": "Upload Article", "type": "main", "index": 0 }
    ]] },
    "Upload Article": { "main": [[{ "node": "Download blog.html", "type": "main", "index": 0 }]] },
    "Download blog.html": { "main": [[{ "node": "Insert Card In blog.html", "type": "main", "index": 0 }]] },
    "Insert Card In blog.html": { "main": [[{ "node": "Upload Updated blog.html", "type": "main", "index": 0 }]] }
  },
  "pinData": {},
  "meta": {
    "templateCredsSetupCompleted": true,
    "instanceId": "59be0710daa6fa5d44c77899496bd0440bae003d288826a3b7213e0cea9cd430"
  }
};

// Write to file
fs.writeFileSync('story-to-blog-workflow.json', JSON.stringify(workflow, null, 2), 'utf8');

console.log('✅ Complete workflow saved!');
console.log(`   Total nodes: ${workflow.nodes.length}`);
console.log(`   Total connections: ${Object.keys(workflow.connections).length}`);
console.log('\n📋 Node list:');
workflow.nodes.forEach((n, i) => console.log(`   ${i + 1}. ${n.name}`));
console.log('\n✨ Ready to import into n8n!');
console.log('   Bucket: cannashieldct.com');
console.log('   AWS credentials need to be configured on S3 nodes');
