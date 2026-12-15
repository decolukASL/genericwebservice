$ErrorActionPreference = "Stop"

function Stop-PortProcess {
    param([int]$Port)

    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
        Select-Object -First 1

    if ($null -eq $conn) {
        Write-Host "Port $Port has no listening process."
        return
    }

    $pid = [int]$conn.OwningProcess
    try {
        Stop-Process -Id $pid -Force -ErrorAction Stop
        Write-Host "Stopped PID $pid on port $Port"
    }
    catch {
        Write-Warning "Could not stop PID $pid on port $Port: $($_.Exception.Message)"
    }
}

Stop-PortProcess -Port 3000
Stop-PortProcess -Port 3002
