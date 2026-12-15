param(
    [Parameter(Mandatory = $true)]
    [string]$WildFlyDeployments,
    [switch]$SkipBuild = $false,
    [switch]$SkipTests = $true
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$buildScript = Join-Path $PSScriptRoot "build-wars.ps1"
$combinedWar = Join-Path $repoRoot "target\ROOT.war"

if (-not $SkipBuild) {
    & $buildScript -SkipTests:$SkipTests
    if ($LASTEXITCODE -ne 0) {
        throw "Build script failed."
    }
}

if (-not (Test-Path $WildFlyDeployments)) {
    throw "WildFly deployments directory not found: $WildFlyDeployments"
}

if (-not (Test-Path $combinedWar)) {
    throw "Combined ROOT WAR not found: $combinedWar"
}

$rootDest = Join-Path $WildFlyDeployments "ROOT.war"

foreach ($obsoleteName in @("GenericWebService.war", "sysweb.war")) {
    $obsoleteWar = Join-Path $WildFlyDeployments $obsoleteName
    Remove-Item $obsoleteWar, ($obsoleteWar + ".dodeploy"), ($obsoleteWar + ".deployed"), ($obsoleteWar + ".failed"), ($obsoleteWar + ".skipdeploy"), ($obsoleteWar + ".undeployed"), ($obsoleteWar + ".pending") -Force -ErrorAction SilentlyContinue
}

Remove-Item ($rootDest + ".deployed"), ($rootDest + ".failed"), ($rootDest + ".dodeploy"), ($rootDest + ".skipdeploy"), ($rootDest + ".undeployed"), ($rootDest + ".pending") -Force -ErrorAction SilentlyContinue
Copy-Item $combinedWar $rootDest -Force
Set-Content -Path ($rootDest + ".dodeploy") -Value "" -NoNewline

Write-Host "Combined WildFly deployment file copied:"
Write-Host "- $rootDest"
Write-Host "Removed obsolete GenericWebService.war and sysweb.war deployments."
Write-Host "Created ROOT.war.dodeploy. Check server logs for deployment status."
