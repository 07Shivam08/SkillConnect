<#
  Starts all SkillConnect backend services, each in its own window.

  Usage (from the project root, in PowerShell):
      .\scripts\start-backend.ps1          # uses PostgreSQL
      .\scripts\start-backend.ps1 -H2      # no PostgreSQL needed (in-memory demo data)

  If PowerShell blocks the script, run once:
      Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
#>
param([switch]$H2)

$backend = Join-Path $PSScriptRoot "..\backend" | Resolve-Path
Set-Location $backend

Write-Host "Building the backend (tests skipped)..." -ForegroundColor Cyan
& .\mvnw.cmd -q -B install -DskipTests
if ($LASTEXITCODE -ne 0) { Write-Host "Build failed." -ForegroundColor Red; exit 1 }

$profileArg = if ($H2) { "--spring.profiles.active=h2" } else { "" }
$services = @("auth-service", "course-service", "enrollment-service")

foreach ($s in $services) {
    Write-Host "Starting $s..." -ForegroundColor Green
    Start-Process powershell -ArgumentList "-NoExit", "-Command",
        "`$host.UI.RawUI.WindowTitle='$s'; java -jar '$backend\$s\target\$s-1.0.0.jar' $profileArg"
}
Start-Sleep -Seconds 3
Write-Host "Starting api-gateway..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command",
    "`$host.UI.RawUI.WindowTitle='api-gateway'; java -jar '$backend\api-gateway\target\api-gateway-1.0.0.jar'"

Write-Host ""
Write-Host "All services are starting. The API will be ready at http://localhost:8080 in about 20 seconds." -ForegroundColor Cyan
