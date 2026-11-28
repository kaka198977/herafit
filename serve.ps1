param([int]$Port = 5500)

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$mime = @{
  ".html"       = "text/html; charset=utf-8"
  ".css"        = "text/css; charset=utf-8"
  ".js"         = "application/javascript; charset=utf-8"
  ".json"       = "application/json; charset=utf-8"
  ".webmanifest" = "application/manifest+json; charset=utf-8"
  ".png"        = "image/png"
  ".jpg"        = "image/jpeg"
  ".jpeg"       = "image/jpeg"
  ".svg"        = "image/svg+xml"
  ".ico"        = "image/x-icon"
  ".md"         = "text/markdown; charset=utf-8"
  ".txt"        = "text/plain; charset=utf-8"
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()

Write-Host ""
Write-Host "  HeraFit rodando em: http://localhost:$Port/" -ForegroundColor Green
Write-Host "  Pressione Ctrl+C para encerrar." -ForegroundColor DarkGray
Write-Host ""

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response
    $isHead = $request.HttpMethod -eq "HEAD"

    try {
      $path = [Uri]::UnescapeDataString($request.Url.AbsolutePath)
      if ([string]::IsNullOrWhiteSpace($path) -or $path -eq "/") { $path = "/index.html" }

      $relative = $path.TrimStart("/").Replace("/", [IO.Path]::DirectorySeparatorChar)
      $full = [IO.Path]::GetFullPath((Join-Path $root $relative))
      $rootFull = [IO.Path]::GetFullPath($root)

      if (-not $full.StartsWith($rootFull, [StringComparison]::OrdinalIgnoreCase)) {
        $response.StatusCode = 403
        $response.Close()
        continue
      }

      if (Test-Path $full -PathType Leaf) {
        $ext = [IO.Path]::GetExtension($full).ToLowerInvariant()
        $response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
        $response.Headers.Add("Cache-Control", "no-store")
        $bytes = [IO.File]::ReadAllBytes($full)
        $response.ContentLength64 = $bytes.Length
        if (-not $isHead) { $response.OutputStream.Write($bytes, 0, $bytes.Length) }
        $response.Close()
      } else {
        $response.StatusCode = 404
        $msg = [Text.Encoding]::UTF8.GetBytes("404 - arquivo nao encontrado: $path")
        $response.ContentType = "text/plain; charset=utf-8"
        if (-not $isHead) { $response.OutputStream.Write($msg, 0, $msg.Length) }
        $response.Close()
      }
    } catch {
      try {
        $response.StatusCode = 500
        $response.Close()
      } catch { }
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
