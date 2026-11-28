param([int]$Port = 5500)

# Servidor estatico para a rede local: a plateia abre pelo celular.
# Usa TcpListener (nao exige permissao de URL nem administrador).

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$mime = @{
  ".html"        = "text/html; charset=utf-8"
  ".css"         = "text/css; charset=utf-8"
  ".js"          = "application/javascript; charset=utf-8"
  ".json"        = "application/json; charset=utf-8"
  ".webmanifest" = "application/manifest+json; charset=utf-8"
  ".png"         = "image/png"
  ".jpg"         = "image/jpeg"
  ".jpeg"        = "image/jpeg"
  ".svg"         = "image/svg+xml"
  ".ico"         = "image/x-icon"
  ".md"          = "text/markdown; charset=utf-8"
  ".txt"         = "text/plain; charset=utf-8"
}

function Get-LanIp {
  try {
    $ips = [System.Net.Dns]::GetHostAddresses([System.Net.Dns]::GetHostName()) |
      Where-Object { $_.AddressFamily -eq "InterNetwork" -and -not [System.Net.IPAddress]::IsLoopback($_) -and $_.ToString() -notlike "169.254.*" }
    if (-not $ips) { return $null }
    $pref = $ips | Where-Object { $_.ToString() -match "^(192\.168|10\.|172\.(1[6-9]|2[0-9]|3[01]))\." }
    if ($pref) { return ($pref | Select-Object -First 1).ToString() }
    return ($ips | Select-Object -First 1).ToString()
  } catch { return $null }
}

$ip = Get-LanIp
$listener = New-Object System.Net.Sockets.TcpListener ([System.Net.IPAddress]::Any), $Port
try { $listener.Start() } catch {
  Write-Host "Nao consegui abrir a porta $Port. Feche outro servidor nessa porta e tente de novo." -ForegroundColor Red
  exit 1
}

Write-Host ""
Write-Host "  HeraFit na rede (plateia)" -ForegroundColor Green
Write-Host ""
if ($ip) {
  Write-Host "  Plateia (QR):   http://${ip}:$Port/plateia.html" -ForegroundColor White
  Write-Host "  Apresentacao:   http://${ip}:$Port/apresentacao.html" -ForegroundColor White
  Write-Host "  Admin (voce):   http://${ip}:$Port/index.html" -ForegroundColor DarkGray
  Write-Host ""
  Write-Host "  No deck, aperte Q para mostrar o QR code para a plateia." -ForegroundColor DarkGray
} else {
  Write-Host "  Nao encontrei o IP da rede. Use ipconfig para descobrir." -ForegroundColor Yellow
}
Write-Host ""
Write-Host "  Se o celular nao abrir: permita o PowerShell na rede privada pelo" -ForegroundColor DarkGray
Write-Host "  aviso do Windows Firewall (ou execute rede.cmd como administrador)." -ForegroundColor DarkGray
Write-Host "  Ctrl+C encerra." -ForegroundColor DarkGray
Write-Host ""

try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $client.ReceiveTimeout = 4000
      $client.SendTimeout = 8000
      $stream = $client.GetStream()
      $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 8192, $true)
      $requestLine = $reader.ReadLine()
      if ([string]::IsNullOrWhiteSpace($requestLine)) { continue }
      $parts = $requestLine.Split(" ")
      $method = $parts[0]
      $target = if ($parts.Length -gt 1) { $parts[1] } else { "/" }
      while ($true) {
        $h = $reader.ReadLine()
        if ($null -eq $h -or $h -eq "") { break }
      }

      $path = $target.Split("?")[0]
      $path = [Uri]::UnescapeDataString($path)
      if ([string]::IsNullOrWhiteSpace($path) -or $path -eq "/") { $path = "/index.html" }

      $relative = $path.TrimStart("/").Replace("/", [IO.Path]::DirectorySeparatorChar)
      $full = [IO.Path]::GetFullPath((Join-Path $root $relative))
      $rootFull = [IO.Path]::GetFullPath($root)

      $isHead = $method -eq "HEAD"
      if (-not $full.StartsWith($rootFull, [StringComparison]::OrdinalIgnoreCase)) {
        $body = [Text.Encoding]::UTF8.GetBytes("403")
        $head = "HTTP/1.1 403 Forbidden`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
      } elseif (Test-Path $full -PathType Leaf) {
        $ext = [IO.Path]::GetExtension($full).ToLowerInvariant()
        $type = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
        $body = [IO.File]::ReadAllBytes($full)
        $head = "HTTP/1.1 200 OK`r`nContent-Type: $type`r`nContent-Length: $($body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
      } else {
        $body = [Text.Encoding]::UTF8.GetBytes("404 - arquivo nao encontrado: $path")
        $head = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
      }

      $headBytes = [Text.Encoding]::ASCII.GetBytes($head)
      $stream.Write($headBytes, 0, $headBytes.Length)
      if (-not $isHead) { $stream.Write($body, 0, $body.Length) }
      $stream.Flush()
    } catch {
      # conexao interrompida: segue para a proxima
    } finally {
      $client.Close()
    }
  }
} finally {
  $listener.Stop()
}
