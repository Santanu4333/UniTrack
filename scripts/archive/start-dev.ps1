Write-Host "========================================" -ForegroundColor Green
Write-Host "University Attendance System - Dev Server" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "🔍 Checking for conflicting processes..." -ForegroundColor Yellow
try {
    Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
    Write-Host "✅ Cleared conflicting Node.js processes" -ForegroundColor Green
} catch {
    Write-Host "ℹ️  No conflicting processes found" -ForegroundColor Blue
}

Write-Host ""
Write-Host "🗑️  Cleaning Next.js cache..." -ForegroundColor Yellow
if (Test-Path ".next") {
    Remove-Item ".next" -Recurse -Force
    Write-Host "✅ Cache cleared" -ForegroundColor Green
} else {
    Write-Host "ℹ️  No cache to clear" -ForegroundColor Blue
}

Write-Host ""
Write-Host "🚀 Starting development server..." -ForegroundColor Yellow
Write-Host "Server will be available at: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""

npm run dev