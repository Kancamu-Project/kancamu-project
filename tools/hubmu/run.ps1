function Invoke-Hubmu {
    $ErrorActionPreference = "Stop"
    $ProgressPreference = "SilentlyContinue"
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $site = if ($env:HUBMU_SITE) { $env:HUBMU_SITE.TrimEnd("/") } else { "https://kancamu.site" }
    $temporary = [IO.Path]::GetTempPath()
    $folder = Join-Path $temporary ("hubmu-" + [guid]::NewGuid().ToString("N"))
    $exe = Join-Path $folder "hubmu.exe"
    $root = if ($env:HUBMU_HOME) { $env:HUBMU_HOME } else { Join-Path (Join-Path $env:USERPROFILE "kancamu") "hubmu" }
    $binFolder = Join-Path $root "bin"
    $resident = Join-Path $binFolder "mu.exe"

    function Update-Path([string[]]$words) {
        if ($LASTEXITCODE -ne 0 -or $words[0] -ne "setup") { return }
        $others = @($env:Path -split ";" | Where-Object { $_ -and $_.TrimEnd("\") -ne $binFolder })
        $env:Path = if ($words -contains "--remove") { $others -join ";" } else { ($others + $binFolder) -join ";" }
    }

    function Get-Sha256($path) { (Get-FileHash $path -Algorithm SHA256).Hash.ToLower() }

    function Read-Latest([bool]$required) {
        try {
            $content = (Invoke-WebRequest -UseBasicParsing -Uri "$site/tools/hubmu/latest.txt").Content
            if ($content -is [byte[]]) { $content = [Text.Encoding]::UTF8.GetString($content) }
        } catch {
            if ($required) { throw "latest.txt cannot be read from $site ($($_.Exception.Message))." }
            return $null
        }
        $line = ($content -split "\r?\n") | Where-Object { $_ -like "windows-x64 *" } | Select-Object -First 1
        $entry = if ($line) { $line -split "\s+" } else { $null }
        if (-not $entry -or $entry.Count -lt 3) {
            if ($required) { throw "There is no program for this system in latest.txt." }
            return $null
        }
        return @{ Hash = $entry[1].ToLower(); Address = $entry[2] }
    }

    function Get-Program($latest) {
        New-Item -ItemType Directory -Force -Path $folder | Out-Null
        Invoke-WebRequest -UseBasicParsing -Uri $latest.Address -OutFile $exe
        $got = Get-Sha256 $exe
        if ($got -ne $latest.Hash) { throw "The program that was downloaded is not the expected one (SHA-256 $got, expected $($latest.Hash)). It was not run." }
    }

    try {
        if (Test-Path $resident) {
            [string[]]$words = if ($args.Count) { $args } else { "start" }
            $program = $resident
            if ($words[0] -eq "setup") {
                New-Item -ItemType Directory -Force -Path $folder | Out-Null
                Copy-Item -LiteralPath $resident -Destination $exe
                $program = $exe
            } elseif (-not $args.Count) {
                $latest = Read-Latest $false
                if ($latest -and (Get-Sha256 $resident) -ne $latest.Hash) {
                    Get-Program $latest
                    [string[]]$words = "setup"
                    $program = $exe
                }
            }
            & $program @words
            Update-Path $words
            return
        }

        foreach ($old in Get-ChildItem -Path $temporary -Directory -Filter "hubmu-*" -ErrorAction SilentlyContinue) {
            if (Test-Path (Join-Path $old.FullName "hubmu.exe")) { Remove-Item -Recurse -Force $old.FullName -ErrorAction SilentlyContinue }
        }

        Get-Program (Read-Latest $true)
        [string[]]$words = if ($args.Count) { $args } else { "setup" }
        & $exe @words
        Update-Path $words
    } catch {
        Write-Host "hubmu: $($_.Exception.Message)" -ForegroundColor Red
    } finally {
        if (Test-Path $folder) { Remove-Item -Recurse -Force $folder -ErrorAction SilentlyContinue }
    }
}
Invoke-Hubmu @args
