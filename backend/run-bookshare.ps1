$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path $PSScriptRoot -Parent
$EnvFile = Join-Path $ProjectRoot ".env"

if (!(Test-Path $EnvFile)) {
    throw "BookShare .env file not found."
}

$allowedKeys = @(
    "DB_USER",
    "DB_PASSWORD",
    "MERLIN_API_URL",
    "MERLIN_INTERNAL_TOKEN"
)

foreach ($line in [System.IO.File]::ReadAllLines($EnvFile)) {
    if ($line -match '^\s*(DB_USER|DB_PASSWORD|MERLIN_API_URL|MERLIN_INTERNAL_TOKEN)\s*=\s*(.*?)\s*$') {
        $key = $Matches[1]
        $value = $Matches[2].Trim('"').Trim("'")

        [Environment]::SetEnvironmentVariable(
            $key,
            $value,
            [EnvironmentVariableTarget]::Process
        )
    }
}

if (!$env:DB_USER) {
    $env:DB_USER = "bookshare"
}

if (!$env:DB_PASSWORD) {
    $env:DB_PASSWORD = "bookshare"
}

if (!$env:MERLIN_API_URL -or !$env:MERLIN_INTERNAL_TOKEN) {
    throw "Merlin integration configuration is missing."
}

Write-Host "BookShare database configuration loaded."
Write-Host "Merlin integration configuration loaded."
Write-Host "Starting BookShare backend..."

Set-Location $PSScriptRoot
mvn spring-boot:run