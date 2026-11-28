# Publica o HeraFit no GitHub Pages (site estatico, sem build).
# Primeira vez:
#   .\publicar.cmd -Repo https://github.com/SEU-USUARIO/herafit.git
# Depois:
#   .\publicar.cmd
param(
  [string]$Repo = "",
  [string]$Branch = "main",
  [string]$Mensagem = "",
  [switch]$SemPush
)

$ErrorActionPreference = "Continue"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $root) { $root = (Get-Location).Path }
Set-Location $root

function Info($t) { Write-Host $t -ForegroundColor DarkGray }
function Ok($t) { Write-Host $t -ForegroundColor Green }
function Aviso($t) { Write-Host $t -ForegroundColor Yellow }
function Erro($t) { Write-Host $t -ForegroundColor Red }

# 1) plateia.html sempre em sincronia com o index.html
$atualizar = Join-Path $root "atualizar-plateia.ps1"
if (Test-Path $atualizar) {
  Write-Host "Sincronizando plateia.html com index.html..."
  & $atualizar | Out-Host
}

# 2) git instalado?
$git = $null
$cmd = Get-Command git -ErrorAction SilentlyContinue
if ($cmd) {
  $git = $cmd.Source
} else {
  foreach ($c in @(
      "$env:LOCALAPPDATA\Programs\PortableGit\cmd\git.exe",
      (Join-Path $root ".tools\PortableGit\cmd\git.exe"),
      "C:\Program Files\Git\cmd\git.exe",
      "$env:LOCALAPPDATA\Programs\Git\cmd\git.exe",
      "C:\Program Files (x86)\Git\cmd\git.exe"
    )) {
    if ($c -and (Test-Path $c)) { $git = $c; break }
  }
}
if (-not $git) {
  Erro "Git nao encontrado."
  Info "Instale uma vez com:  winget install --id Git.Git -e --source winget"
  Info "Depois feche e reabra o terminal e rode este script de novo."
  exit 1
}

# 3) repositorio local
if (-not (Test-Path (Join-Path $root ".git"))) {
  Write-Host "Criando repositorio git local (branch $Branch)..."
  & $git init -b $Branch | Out-Null
  if ($LASTEXITCODE -ne 0) {
    & $git init | Out-Null
    & $git symbolic-ref HEAD "refs/heads/$Branch" | Out-Null
  }
}

# 4) ajustes locais do repositorio (nao mexe no git global da maquina)
& $git config core.autocrlf false

# usa o Git Credential Manager que vem junto do Git (login pelo navegador, sem senha)
$baseGit = Split-Path (Split-Path $git -Parent) -Parent
foreach ($rel in @("ucrt64\bin\git-credential-manager.exe", "mingw64\bin\git-credential-manager.exe")) {
  $gcm = Join-Path $baseGit $rel
  if (Test-Path $gcm) {
    # zera a lista herdada (o Git for Windows traz "helper-selector") e usa so o GCM
    & $git config --local --unset-all credential.helper 2>$null
    & $git config --local --add credential.helper '""'
    & $git config --local --add credential.helper ("!'" + $gcm.Replace("\", "/") + "'")
    break
  }
}

function Perguntar($rotulo, $padrao) {
  if ([Console]::IsInputRedirected) { return $padrao }
  $valor = Read-Host "$rotulo [$padrao]"
  if ([string]::IsNullOrWhiteSpace($valor)) { return $padrao }
  return $valor.Trim()
}

if (-not (& $git config user.name)) {
  $nome = Perguntar "Seu nome para os commits" "HeraFit"
  & $git config user.name $nome
  Info "user.name local: $nome"
}
if (-not (& $git config user.email)) {
  $email = Perguntar "Seu e-mail para os commits" "herafit@exemplo.com"
  & $git config user.email $email
  Info "user.email local: $email"
}

# 5) remote
if ($Repo) {
  if ((& $git remote) -contains "origin") {
    & $git remote set-url origin $Repo
  } else {
    & $git remote add origin $Repo
  }
  Ok "Remote origin: $Repo"
}

$remoto = $null
if ((& $git remote) -contains "origin") { $remoto = (& $git remote get-url origin) }
if (-not $remoto -and -not $SemPush) {
  Aviso "Nenhum remote configurado. Rode de novo passando -Repo https://github.com/USUARIO/herafit.git"
  $SemPush = $true
}

# 6) commit
& $git add -A
if ((& $git status --porcelain)) {
  if (-not $Mensagem) { $Mensagem = "HeraFit - publicacao " + (Get-Date -Format "yyyy-MM-dd HH:mm") }
  & $git commit -m $Mensagem 2>&1 | ForEach-Object { Write-Host ([string]$_) }
  Ok "Commit criado: $Mensagem"
} else {
  Info "Nada novo para commitar."
}

# 7) push
if (-not $SemPush) {
  Write-Host "Enviando para o GitHub (se pedir login, autorize no navegador)..."
  & $git push -u origin $Branch 2>&1 | ForEach-Object { Write-Host ([string]$_) }
  if ($LASTEXITCODE -ne 0) {
    Erro "O push falhou. Confira se o repositorio existe e se voce tem permissao nele."
    exit 1
  }
  Ok "Enviado."
}

# 8) links
$urlPages = $null
if ($remoto -and ($remoto -match "github\.com[:/](?<user>[^/]+)/(?<repo>[^/]+?)(?:\.git)?/?$")) {
  $user = $Matches["user"]
  $repo = $Matches["repo"]
  if ($repo -ieq "$user.github.io") {
    $urlPages = "https://$user.github.io/"
  } else {
    $urlPages = "https://$user.github.io/$repo/"
  }
}

Write-Host ""
if ($urlPages) {
  Ok "  Site:          $urlPages"
  Ok "  Plateia (QR):  ${urlPages}plateia.html"
  Ok "  Apresentacao:  ${urlPages}apresentacao.html"
  Ok "  Versao admin:  ${urlPages}index.html"
} else {
  Info "  Configure o remote (git remote add origin ...) para ver os links."
}
Write-Host ""
Info "  Primeira vez no GitHub? Ative o Pages uma unica vez em:"
Info "  Settings > Pages > Source: Deploy from a branch > Branch: $Branch / (root) > Save"
Info "  O link fica no ar em 1 a 2 minutos depois do push."
Write-Host ""
Aviso "  Lembrete: js/ai-publica.js vai para o repositorio publico com a chave da plateia."
Aviso "  Use uma chave de teste com limite de uso e revogue depois da apresentacao."
Write-Host ""
exit 0