$driveBase = if (Test-Path "G:\My Drive") { "G:\My Drive" } else { "$env:USERPROFILE\My Drive" }
$driveFolder = Join-Path $driveBase "RushLine-Brain"
New-Item -ItemType Directory -Force -Path $driveFolder | Out-Null

$brainDir = "$env:USERPROFILE\brain"

$files = @(
    @{ Src = "$brainDir\changelog.md"; Dest = "rushline-changelog.md" },
    @{ Src = "$brainDir\facts.md"; Dest = "rushline-facts.md" },
    @{ Src = "$brainDir\taste.md"; Dest = "rushline-taste.md" },
    @{ Src = "$env:USERPROFILE\taste.md"; Dest = "rushline-taste.md" }
)

foreach ($f in $files) {
    if (Test-Path $f.Src) {
        Copy-Item $f.Src (Join-Path $driveFolder $f.Dest) -Force
        Write-Host "Synced: $($f.Src) -> $($f.Dest)"
    }
}
Write-Host "Done! Synced folder: $driveFolder"