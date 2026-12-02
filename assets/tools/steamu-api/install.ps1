function Start-SteamuApi {
    $ErrorActionPreference = "Stop"
    $ProgressPreference = "SilentlyContinue"
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $site = if ($env:STEAMU_SITE) { $env:STEAMU_SITE.TrimEnd("/") } else { "https://kancamu.site/assets/tools/steamu-api" }
    $appFolder = Join-Path $env:USERPROFILE "kancamu\steamu"
    $exe = Join-Path $appFolder "steamu-api.exe"
    $record = Join-Path $appFolder "steamu-api.json"

    function Get-Sha256($path) { (Get-FileHash $path -Algorithm SHA256).Hash.ToLower() }
    function Save-Record($version, $hash) {
        [ordered]@{ version = $version; sha256 = $hash; installed = (Get-Date).ToString("s") } | ConvertTo-Json | Set-Content -Path $record -Encoding UTF8
    }

    try {
        try {
            $running = Invoke-RestMethod -Uri "http://127.0.0.1:47616/ping" -TimeoutSec 2
            if ($running.name -eq "steamu-api") {
                Write-Host "steamu-api is already running (version $($running.version)). Steamu connects to it by itself." -ForegroundColor Yellow
                return
            }
        } catch { }

        $here = if (Test-Path $exe) { Get-Sha256 $exe } else { "" }
        $written = $null
        if (Test-Path $record) { try { $written = Get-Content -Raw -Path $record | ConvertFrom-Json } catch { } }

        try {
            $content = (Invoke-WebRequest -UseBasicParsing -Uri "$site/latest.txt").Content
            if ($content -is [byte[]]) { $content = [Text.Encoding]::UTF8.GetString($content) }
        } catch {
            if ($here -and $written -and $written.sha256 -eq $here) {
                Write-Host "kancamu.site cannot be reached: the program that is here is run (version $($written.version))." -ForegroundColor Yellow
                & $exe
                return
            }
            if ($here) { throw "latest.txt cannot be read from $site, and the program here has not the SHA-256 that was written when it was installed, so it is not run ($($_.Exception.Message))." }
            throw "latest.txt cannot be read from $site, and there is no program here to run yet ($($_.Exception.Message))."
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

        if ($here -eq $expected) {
            Write-Host "steamu-api $version is already in $appFolder (same SHA-256): it is not downloaded again."
            if (-not $written -or $written.sha256 -ne $here) { Save-Record $version $here }
        } else {
            New-Item -ItemType Directory -Force -Path $appFolder | Out-Null
            Write-Host $(if ($here) { "The program in $appFolder is not the one of latest.txt (a new version, or it was changed): downloading $version ..." } else { "Downloading steamu-api $version into $appFolder ..." })
            $temporary = Join-Path $appFolder ("download-" + [guid]::NewGuid().ToString("N") + ".tmp")
            try {
                Invoke-WebRequest -UseBasicParsing -Uri $address -OutFile $temporary
                $got = Get-Sha256 $temporary
                if ($got -ne $expected) { throw "The program that was downloaded is not the expected one (SHA-256 $got, expected $expected). It was not run." }
                Move-Item -Force -Path $temporary -Destination $exe
                Save-Record $version $got
            } finally {
                if (Test-Path $temporary) { Remove-Item -Force $temporary }
            }
        }

        Write-Host "Running steamu-api $version. Steamu connects to it by itself."
        & $exe
    } catch {
        Write-Host "steamu-api: $($_.Exception.Message)" -ForegroundColor Red
    }
}
Start-SteamuApi
