# Gera plateia.html a partir de index.html.
# Rodar sempre que o index.html mudar:  .\atualizar-plateia.cmd
param()

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$src = Join-Path $root "index.html"
$dst = Join-Path $root "plateia.html"

$html = [IO.File]::ReadAllText($src, [Text.Encoding]::UTF8)

# 1) título próprio
$html = $html.Replace(
  "<title>HeraFit — Treinos, Dietas e Esportes</title>",
  "<title>HeraFit — modo plateia</title>"
)

# 2) troca o bloco de flags (modo demonstração) pelas flags da plateia
$oldBlock = @'
  <script>
    /* Modo plateia: abra com ?demo=1 — vitrine com dados de exemplo, sem salvar nada. */
    (function () {
      if (!/(?:^|[?&])(?:demo|plateia)=1(?:&|$)/.test(location.search)) return;
      window.HERAFIT_DEMO = true;
      window.HERAFIT_STORAGE_KEY = "herafit.demo.v1";
    })();
  </script>
'@
$newBlock = @'
  <script>
    /* Versão da plateia: vitrine com dados de exemplo, nada é salvo,
       e a IA avançada usa a chave fornecida em js/ai-publica.js. */
    window.HERAFIT_DEMO = true;
    window.HERAFIT_PLATEIA = true;
    window.HERAFIT_STORAGE_KEY = "herafit.demo.v1";
  </script>
'@
if (-not $html.Contains($oldBlock)) {
  Write-Host "ERRO: bloco de flags do index.html nao encontrado." -ForegroundColor Red
  exit 1
}
$html = $html.Replace($oldBlock, $newBlock)

# 3) carrega a configuração pública da IA antes do módulo de IA
$needle = '  <script src="js/ai.js"></script>'
if (-not $html.Contains($needle)) {
  Write-Host "ERRO: nao encontrei <script src=`"js/ai.js`">." -ForegroundColor Red
  exit 1
}
$html = $html.Replace($needle, '  <script src="js/ai-publica.js"></script>' + "`r`n" + $needle)

[IO.File]::WriteAllText($dst, $html, (New-Object Text.UTF8Encoding($false)))
Write-Host "plateia.html gerado a partir de index.html." -ForegroundColor Green
Write-Host "Lembre de preencher js/ai-publica.js com a chave que a plateia vai usar." -ForegroundColor DarkGray
