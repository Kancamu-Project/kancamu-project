function Invoke-Mu {
    $ErrorActionPreference = "Stop"
    $ProgressPreference = "SilentlyContinue"
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $site = if ($env:MU_SITE) { $env:MU_SITE.TrimEnd("/") } else { "https://kancamu.site" }
    $temporary = [IO.Path]::GetTempPath()
    $folder = Join-Path $temporary ("mu-" + [guid]::NewGuid().ToString("N"))
    $exe = Join-Path $folder "mu.exe"
    $root = if ($env:MU_HOME) { $env:MU_HOME } else { Join-Path (Join-Path $env:USERPROFILE "kancamu") "mu" }
    $resident = Join-Path (Join-Path $root "bin") "mu.exe"

    function Get-Sha256($path) { (Get-FileHash $path -Algorithm SHA256).Hash.ToLower() }

    try {
        if (Test-Path $resident) {
            [string[]]$words = if ($args.Count) { $args } else { "start" }
            & $resident @words
            return
        }

        foreach ($old in Get-ChildItem -Path $temporary -Directory -Filter "mu-*" -ErrorAction SilentlyContinue) {
            if (Test-Path (Join-Path $old.FullName "mu.exe")) { Remove-Item -Recurse -Force $old.FullName -ErrorAction SilentlyContinue }
        }

        try {
            $content = (Invoke-WebRequest -UseBasicParsing -Uri "$site/tools/mu/latest.txt").Content
            if ($content -is [byte[]]) { $content = [Text.Encoding]::UTF8.GetString($content) }
        } catch {
            throw "latest.txt cannot be read from $site ($($_.Exception.Message))."
        }
        $latest = $content -split "\r?\n"
        $entry = $null
        foreach ($key in @("windows-x64")) {
            $line = $latest | Where-Object { $_ -like "$key *" } | Select-Object -First 1
            if ($line) { $entry = $line -split "\s+"; break }
        }
        if (-not $entry -or $entry.Count -lt 3) { throw "There is no program for this system in latest.txt." }
        $expected = $entry[1].ToLower()
        $address = $entry[2]

        New-Item -ItemType Directory -Force -Path $folder | Out-Null
        Invoke-WebRequest -UseBasicParsing -Uri $address -OutFile $exe
        $got = Get-Sha256 $exe
        if ($got -ne $expected) { throw "The program that was downloaded is not the expected one (SHA-256 $got, expected $expected). It was not run." }

        [string[]]$words = if ($args.Count) { $args } else { "setup" }
        & $exe @words
    } catch {
        Write-Host "mu: $($_.Exception.Message)" -ForegroundColor Red
    } finally {
        if (Test-Path $folder) { Remove-Item -Recurse -Force $folder -ErrorAction SilentlyContinue }
    }
}
Invoke-Mu @args
