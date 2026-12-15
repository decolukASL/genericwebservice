param(
    [Parameter(Mandatory = $true)]
    [string]$TomcatWebapps,
    [switch]$SkipBuild = $false,
    [switch]$SkipTests = $true
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$buildScript = Join-Path $PSScriptRoot "build-wars.ps1"

$backendWar = Join-Path $repoRoot "target\GenericWebService-0.0.1-SNAPSHOT.war"
$frontendWar = Join-Path $repoRoot "src\Frontend\sysweb\target\sysweb.war"

if (-not $SkipBuild) {
    & $buildScript -SkipTests:$SkipTests
    if ($LASTEXITCODE -ne 0) {
        throw "Build script failed."
    }
}

if (-not (Test-Path $TomcatWebapps)) {
    throw "Tomcat webapps directory not found: $TomcatWebapps"
}

if (-not (Test-Path $backendWar)) {
    throw "Backend WAR not found: $backendWar"
}

if (-not (Test-Path $frontendWar)) {
    throw "Frontend WAR not found: $frontendWar"
}

$backendDest = Join-Path $TomcatWebapps "GenericWebService.war"
$frontendDest = Join-Path $TomcatWebapps "sysweb.war"

Copy-Item $backendWar $backendDest -Force
Copy-Item $frontendWar $frontendDest -Force

Write-Host "Tomcat deployment files copied:"
Write-Host "- $backendDest"
Write-Host "- $frontendDest"
Write-Host "Restart Tomcat (or wait for auto-deploy) to apply changes."
