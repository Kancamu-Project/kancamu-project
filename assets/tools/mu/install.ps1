function Install-Mu {
    $ErrorActionPreference = "Stop"
    $ProgressPreference = "SilentlyContinue"
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $site = if ($env:MU_SITE) { $env:MU_SITE.TrimEnd("/") } else { "https://kancamu.site" }
    $own = [bool]$env:MU_HOME
    $folder = if ($own) { $env:MU_HOME } else { Join-Path $env:USERPROFILE "mu" }

    $content = (Invoke-WebRequest -UseBasicParsing -Uri "$site/assets/tools/mu/latest.txt").Content
    if ($content -is [byte[]]) { $content = [Text.Encoding]::UTF8.GetString($content) }
    $version = $null
    $hash = $null
    $url = $null
    foreach ($line in $content -split "\r?\n") {
        $parts = $line.Split(" ")
        if ($parts[0] -eq "version") { $version = $parts[1] }
        elseif ($parts[0] -eq "windows-x64") { $hash = $parts[1]; $url = $parts[2] }
    }
    if (-not $version -or -not $hash -or -not $url) { throw "latest.txt has no program for this computer." }
    if (-not $url.StartsWith("$site/")) { throw "latest.txt points to a file that is not of $site." }

    New-Item -ItemType Directory -Force -Path $folder | Out-Null
    $download = Join-Path $folder "mu-new.exe"
    Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $download
    $actual = (Get-FileHash $download -Algorithm SHA256).Hash.ToLower()
    if ($actual -ne $hash.ToLower()) {
        Remove-Item $download -Force
        throw "The checksum of the download is not the one of latest.txt, so it is not installed."
    }
    $exe = Join-Path $folder "mu.exe"
    Move-Item -Force -Path $download -Destination $exe

    if (-not $own) {
        $current = [Environment]::GetEnvironmentVariable("Path", "User")
        $entries = if ($current) { @($current.Split(";") | Where-Object { $_ }) } else { @() }
        if ($entries -notcontains $folder) { [Environment]::SetEnvironmentVariable("Path", (($entries + $folder) -join ";"), "User") }
    }
    if (($env:Path.Split(";")) -notcontains $folder) { $env:Path = "$env:Path;$folder" }

    Write-Host "mu $version is installed in $folder." -ForegroundColor Green
    Write-Host "Type mu to start. Open a new terminal if mu is not found."
}

Install-Mu
