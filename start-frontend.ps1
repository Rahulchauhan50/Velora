$env:BROWSER = "none"
$env:EXPO_NO_TELEMETRY = "1"
$env:DUO_API_URL = "http://localhost:3051"
$env:DUO_CHAT_URL = "ws://localhost:3051/chat"
$env:DUO_IMAGES_URL = "http://localhost:3053/s3-mock-bucket"
$env:DUO_AUDIO_URL = "http://localhost:3053/s3-mock-audio-bucket"
$env:DUO_STATUS_URL = "http://localhost:3054"
$env:DUO_LIVENESS_PAGE_URL = "http://localhost:3050/liveness"

Set-Location (Join-Path $PSScriptRoot "frontend")
npx expo start --web --port 3050
