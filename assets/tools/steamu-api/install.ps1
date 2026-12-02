function Start-SteamuApi {
    $ErrorActionPreference = "Stop"
    $ProgressPreference = "SilentlyContinue"
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $site = if ($env:STEAMU_SITE) { $env:STEAMU_SITE.TrimEnd("/") } else { "https://kancamu.site/assets/tools/steamu-api" }
    $temporary = [IO.Path]::GetTempPath()
    $folder = Join-Path $temporary ("steamu-" + [guid]::NewGuid().ToString("N"))
    $exe = Join-Path $folder "steamu-api.exe"

    function Get-Sha256($path) { (Get-FileHash $path -Algorithm SHA256).Hash.ToLower() }

    try {
        try {
            $running = Invoke-RestMethod -Uri "http://127.0.0.1:47616/ping" -TimeoutSec 2
            if ($running.name -eq "steamu-api") {
                Write-Host "steamu-api is already running (version $($running.version)). Steamu connects to it by itself." -ForegroundColor Yellow
                return
            }
        } catch { }

        foreach ($old in Get-ChildItem -Path $temporary -Directory -Filter "steamu-*" -ErrorAction SilentlyContinue) {
            if (Test-Path (Join-Path $old.FullName "steamu-api.exe")) { Remove-Item -Recurse -Force $old.FullName -ErrorAction SilentlyContinue }
        }

        try {
            $content = (Invoke-WebRequest -UseBasicParsing -Uri "$site/latest.txt").Content
            if ($content -is [byte[]]) { $content = [Text.Encoding]::UTF8.GetString($content) }
        } catch {
            throw "latest.txt cannot be read from $site ($($_.Exception.Message))."
        }
        $latest = $content -split "\r?\n"
        $version = ($latest | Where-Object { $_ -match "^version " } | Select-Object -First 1) -replace "^version ", ""
        $keys = if ($env:PROCESSOR_ARCHITECTURE -eq "ARM64") { @("windows-arm64", "windows-x64") } else { @("windows-x64") }
        $entry = $null
        foreach ($key in $keys) {
            $line = $latest | Where-Object { $_ -like "$key *" } | Select-Object -First 1
            if ($line) { $entry = $line -split "\s+"; break }
        }
        if (-not $entry -or $entry.Count -lt 3) { throw "There is no program for this system in latest.txt." }
        $expected = $entry[1].ToLower()
        $address = $entry[2]

        New-Item -ItemType Directory -Force -Path $folder | Out-Null
        Write-Host "Downloading steamu-api $version (it is removed when you stop it) ..."
        Invoke-WebRequest -UseBasicParsing -Uri $address -OutFile $exe
        $got = Get-Sha256 $exe
        if ($got -ne $expected) { throw "The program that was downloaded is not the expected one (SHA-256 $got, expected $expected). It was not run." }

        Write-Host "Running steamu-api $version. Steamu connects to it by itself. Press Ctrl+C to stop it and remove it."
        & $exe
    } catch {
        Write-Host "steamu-api: $($_.Exception.Message)" -ForegroundColor Red
    } finally {
        if (Test-Path $folder) { Remove-Item -Recurse -Force $folder -ErrorAction SilentlyContinue }
    }
}
Start-SteamuApi
