$ErrorActionPreference = "Stop"

$image = "docker.n8n.io/n8nio/n8n:latest"
$containerName = "n8n"
$publicUrl = "https://win-11-rig.taild4b89d.ts.net"
$publicHost = "win-11-rig.taild4b89d.ts.net"
$volumeName = "n8n_data"

Write-Host "Pulling latest n8n image..."
docker pull $image

Write-Host "Stopping existing container if present..."
docker stop $containerName 2>$null | Out-Null

Write-Host "Removing existing container if present..."
docker rm $containerName 2>$null | Out-Null

Write-Host "Starting updated n8n container..."
docker run -d `
  --name $containerName `
  --restart unless-stopped `
  -p 5678:5678 `
  -v "${volumeName}:/home/node/.n8n" `
  -e N8N_HOST=$publicHost `
  -e N8N_PORT=5678 `
  -e N8N_PROTOCOL=https `
  -e N8N_EDITOR_BASE_URL=$publicUrl `
  -e WEBHOOK_URL="$publicUrl/" `
  -e N8N_PROXY_HOPS=1 `
  $image

Write-Host ""
Write-Host "n8n updated."
Write-Host "Public URL: $publicUrl"
Write-Host "Expected OAuth callback:"
Write-Host "$publicUrl/rest/oauth2-credential/callback"
