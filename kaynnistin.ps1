param([switch]$Stop, [switch]$NoBrowser, [int]$Port = 8879)
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath($PSScriptRoot)
$localUrl = "http://localhost:$Port"
$healthUrl = "http://127.0.0.1:$Port/__murha_health"
function Get-MurhaServer {
    try { return Invoke-RestMethod -Uri $healthUrl -TimeoutSec 1 } catch { return $null }
}
try {
    $health = Get-MurhaServer
    if ($Stop) {
        if ($health -and $health.app -eq 'murha' -and $health.root -eq $projectRoot) {
            $serverProcess = Get-Process -Id $health.pid -ErrorAction Stop
            if ($serverProcess.ProcessName -ne 'node') { throw 'Portin prosessi ei ole Murhan Node-palvelin.' }
            Stop-Process -Id $serverProcess.Id
            Write-Host 'Murha-palvelin pysaytetty.'
        } else { Write-Host 'Taman kansion Murha-palvelin ei ole kaynnissa.' }
        exit 0
    }
    if ($health -and ($health.app -ne 'murha' -or $health.root -ne $projectRoot)) { throw "Portti $Port on toisen sovelluksen kaytossa." }
    if (-not $health) {
        $nodeCommand = Get-Command node.exe -ErrorAction SilentlyContinue
        if (-not $nodeCommand) { throw 'Node.js puuttuu. Asenna Node.js osoitteesta https://nodejs.org ja yrita uudelleen.' }
        $serverFile = Join-Path $projectRoot 'server.js'
        $oldPort = $env:PORT
        $env:PORT = [string]$Port
        try {
            $startedProcess = Start-Process -FilePath $nodeCommand.Source -ArgumentList ('"' + $serverFile + '"') -WorkingDirectory $projectRoot -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $projectRoot 'palvelin.log') -RedirectStandardError (Join-Path $projectRoot 'palvelin-error.log')
        } finally { $env:PORT = $oldPort }
        for ($attempt = 0; $attempt -lt 25; $attempt++) {
            $health = Get-MurhaServer
            if ($health -and $health.app -eq 'murha' -and $health.root -eq $projectRoot) { break }
            if ($startedProcess.HasExited) { throw "Palvelin ei kaynnistynyt. Tarkista palvelin-error.log. Portti $Port saattaa olla varattu." }
            Start-Sleep -Milliseconds 200
        }
        if (-not $health -or $health.app -ne 'murha' -or $health.root -ne $projectRoot) { throw 'Palvelimen kaynnistys aikakatkaistiin. Tarkista palvelin-error.log.' }
    }
    Write-Host ''
    Write-Host 'MURHA! - Sumulahden salaisuus' -ForegroundColor Yellow
    Write-Host "Talla tietokoneella: $localUrl"
    $addresses = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -ne '127.0.0.1' -and $_.IPAddress -notlike '169.254.*' -and $_.AddressState -eq 'Preferred' }
    foreach ($address in $addresses) { Write-Host ("Kotiverkossa:       http://{0}:{1}" -f $address.IPAddress, $Port) -ForegroundColor Cyan }
    Write-Host ''
    Write-Host 'Puhelimen tai tabletin on oltava samassa kotiverkossa.'
    Write-Host 'Jos Windows kysyy palomuurilupaa, salli Node.js yksityisissa verkoissa.'
    Write-Host 'Lopeta palvelin kaksoisnapsauttamalla Lopeta.cmd.'
    if (-not $NoBrowser) {
        Start-Process $localUrl
        Write-Host ''
        Read-Host 'Selain on avattu. Sulje tama ilmoitus painamalla Enter'
    }
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}
