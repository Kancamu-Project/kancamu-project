function Start-Muai {
    $ErrorActionPreference = "Stop"
    $ProgressPreference = "SilentlyContinue"
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $site = if ($env:MUAI_SITE) { $env:MUAI_SITE.TrimEnd("/") } else { "https://kancamu.site/muai/tools" }
    $temporary = [IO.Path]::GetTempPath()
    $folder = Join-Path $temporary ("muai-" + [guid]::NewGuid().ToString("N"))
    $exe = Join-Path $folder "muai.exe"
    $directoryArguments = if ($env:MUAI_DIR) { @("--dir", $env:MUAI_DIR) } else { @() }

    function Get-Sha256($path) { (Get-FileHash $path -Algorithm SHA256).Hash.ToLower() }

    try {
        try {
            $running = Invoke-RestMethod -Uri "http://127.0.0.1:47615/ping" -TimeoutSec 2
            if ($running.name -eq "muai") {
                Write-Host "muai is already running (version $($running.version)). The app connects to it by itself." -ForegroundColor Yellow
                return
            }
        } catch { }

        foreach ($old in Get-ChildItem -Path $temporary -Directory -Filter "muai-*" -ErrorAction SilentlyContinue) {
            if (Test-Path (Join-Path $old.FullName "muai.exe")) { Remove-Item -Recurse -Force $old.FullName -ErrorAction SilentlyContinue }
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
        Write-Host "Downloading muai $version (it is removed when you stop it) ..."
        Invoke-WebRequest -UseBasicParsing -Uri $address -OutFile $exe
        $got = Get-Sha256 $exe
        if ($got -ne $expected) { throw "The program that was downloaded is not the expected one (SHA-256 $got, expected $expected). It was not run." }

        Write-Host "Running muai $version. The app connects to it by itself. Press Ctrl+C to stop it and remove it."
        & $exe @directoryArguments
    } catch {
        Write-Host "muai: $($_.Exception.Message)" -ForegroundColor Red
    } finally {
        if (Test-Path $folder) { Remove-Item -Recurse -Force $folder -ErrorAction SilentlyContinue }
    }
}
Start-Muai
