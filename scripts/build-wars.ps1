param(
    [switch]$SkipTests = $true
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$backendDir = $repoRoot

function Invoke-MavenBuild {
    param(
        [string]$WorkingDirectory,
        [switch]$SkipTests
    )

    Write-Host "==> Building combined ROOT WAR (backend + frontend)"
    Push-Location $WorkingDirectory
    try {
        $args = @("clean", "package")
        if ($SkipTests) {
            $args += "-DskipTests"
        }

        & mvn @args
        if ($LASTEXITCODE -ne 0) {
            throw "Maven build failed for combined ROOT WAR (exit code $LASTEXITCODE)."
        }
    }
    finally {
        Pop-Location
    }
}

if (-not (Test-Path (Join-Path $backendDir "pom.xml"))) {
    throw "Root pom.xml not found at $backendDir"
}

Invoke-MavenBuild -WorkingDirectory $backendDir -SkipTests:$SkipTests

$combinedWar = Join-Path $backendDir "target\ROOT.war"

Write-Host ""
Write-Host "Build complete. Combined WAR file:"
Write-Host "- $combinedWar"

if (-not (Test-Path $combinedWar)) {
    throw "Combined ROOT WAR not found at $combinedWar"
}
