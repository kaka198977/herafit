$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $root) { $root = (Get-Location).Path }
$zip = Join-Path $root "herafit-site.zip"

if (Test-Path $zip) { Remove-Item $zip -Force }
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

# arquivos da raiz, exceto o que nao vai para o pacote
$excluir = @("docs", "herafit-site.zip", ".git", "tmp")
$itens = Get-ChildItem -Path $root -Force | Where-Object { $excluir -notcontains $_.Name }

# o deck usa os screenshots de docs/img (sem a pasta codigo, que e material extra)
$imagens = Get-ChildItem -Path (Join-Path $root "docs\img") -File

$arquivos = @()
foreach ($i in $itens) {
  if ($i.PSIsContainer) {
    $arquivos += Get-ChildItem -Path $i.FullName -Recurse -File
  } else {
    $arquivos += $i
  }
}
$arquivos += $imagens

$archive = [IO.Compression.ZipFile]::Open($zip, "Create")
$n = 0
try {
  foreach ($f in $arquivos) {
    $rel = $f.FullName.Substring($root.Length).TrimStart("\").Replace("\", "/")
    if ($f.DirectoryName -like "*docs\img") { $rel = "docs/img/" + $f.Name }
    [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $f.FullName, $rel, [IO.Compression.CompressionLevel]::Optimal)
    $n++
  }
} finally {
  $archive.Dispose()
}

$mb = [math]::Round((Get-Item $zip).Length / 1MB, 1)
Write-Host ("  OK: " + $zip + " (" + $n + " arquivos, " + $mb + " MB)")
