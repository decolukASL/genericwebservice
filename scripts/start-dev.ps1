param(
    [switch]$ForceRestart = $false
)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$frontendDir = Join-Path $repoRoot "src\Frontend\sysweb"
$mavenCmd = Join-Path $repoRoot ".maven\apache-maven-3.9.6\bin\mvn.cmd"

function Resolve-JavaHome {
    if ($env:JAVA_HOME -and (Test-Path (Join-Path $env:JAVA_HOME "bin\java.exe"))) {
        return $env:JAVA_HOME
    }

    $candidates = @(
        "C:\Program Files\Java\jdk-21.0.2",
        "C:\Program Files\Java\jdk-21",
        "C:\Program Files\Eclipse Adoptium\jdk-21.0.2.13-hotspot",
        "C:\Program Files\Eclipse Adoptium\jdk-21-hotspot"
    )

    foreach ($path in $candidates) {
        if (Test-Path (Join-Path $path "bin\java.exe")) {
            return $path
        }
    }

    throw "JDK 21 not found. Install JDK 21 and set JAVA_HOME."
}

function Get-ListeningProcessId {
    param([int]$Port)

    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
        Select-Object -First 1

    if ($null -ne $conn) {
        return [int]$conn.OwningProcess
    }

    return $null
}

if (-not (Test-Path $mavenCmd)) {
    throw "Project-local Maven not found at $mavenCmd"
}

if (-not (Test-Path (Join-Path $repoRoot "pom.xml"))) {
    throw "Backend pom.xml not found at $repoRoot"
}

if (-not (Test-Path (Join-Path $frontendDir "package.json"))) {
    throw "Frontend package.json not found at $frontendDir"
}

$javaHome = Resolve-JavaHome
$env:JAVA_HOME = $javaHome
$env:Path = "$repoRoot\.maven\apache-maven-3.9.6\bin;$javaHome\bin;$env:Path"

$existingFrontendPid = Get-ListeningProcessId -Port 3000
$existingBackendPid = Get-ListeningProcessId -Port 3002

if (-not $ForceRestart) {
    if ($null -ne $existingFrontendPid) {
        throw "Port 3000 is already in use by PID $existingFrontendPid. Use -ForceRestart to replace it."
    }

    if ($null -ne $existingBackendPid) {
        throw "Port 3002 is already in use by PID $existingBackendPid. Use -ForceRestart to replace it."
    }
}

if ($ForceRestart) {
    if ($null -ne $existingFrontendPid) {
        Stop-Process -Id $existingFrontendPid -Force -ErrorAction SilentlyContinue
    }

    if ($null -ne $existingBackendPid) {
        Stop-Process -Id $existingBackendPid -Force -ErrorAction SilentlyContinue
    }
}

$logDir = Join-Path $repoRoot "logs"
if (-not (Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir | Out-Null
}

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backendLog = Join-Path $logDir "backend-$timestamp.log"
$backendErrLog = Join-Path $logDir "backend-$timestamp.err.log"
$frontendLog = Join-Path $logDir "frontend-$timestamp.log"
$frontendErrLog = Join-Path $logDir "frontend-$timestamp.err.log"

$backendProcess = Start-Process `
    -FilePath $mavenCmd `
    -ArgumentList "-f", (Join-Path $repoRoot "pom.xml"), "spring-boot:run" `
    -WorkingDirectory $repoRoot `
    -RedirectStandardOutput $backendLog `
    -RedirectStandardError $backendErrLog `
    -PassThru

$frontendProcess = Start-Process `
    -FilePath "npm.cmd" `
    -ArgumentList "run", "dev" `
    -WorkingDirectory $frontendDir `
    -RedirectStandardOutput $frontendLog `
    -RedirectStandardError $frontendErrLog `
    -PassThru

Write-Host "Started backend PID : $($backendProcess.Id)"
Write-Host "Started frontend PID: $($frontendProcess.Id)"
Write-Host ""
Write-Host "Backend URL : http://localhost:3002"
Write-Host "Frontend URL: http://localhost:3000"
Write-Host ""
Write-Host "Logs:"
Write-Host "- $backendLog"
Write-Host "- $backendErrLog"
Write-Host "- $frontendLog"
Write-Host "- $frontendErrLog"
Write-Host ""
Write-Host "To stop processes, run: .\scripts\stop-dev.ps1"
