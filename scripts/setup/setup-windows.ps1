$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

function Assert-Command {
    param([Parameter(Mandatory = $true)][string]$Name)

    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "Comando obrigatório não encontrado: $Name"
    }
}

Assert-Command -Name "node"
Assert-Command -Name "npm"

if (-not (Get-Command "cargo" -ErrorAction SilentlyContinue)) {
    Assert-Command -Name "winget"

    Write-Host "Instalando Rustup pelo catálogo oficial do winget..."
    winget install `
        --id Rustlang.Rustup `
        --exact `
        --accept-package-agreements `
        --accept-source-agreements

    $machinePath = [Environment]::GetEnvironmentVariable("Path", "Machine")
    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    $env:Path = "$machinePath;$userPath"
}

Assert-Command -Name "cargo"
Assert-Command -Name "rustup"

Write-Host "Selecionando o toolchain Rust estável para MSVC..."
rustup default stable-msvc

Write-Host "Instalando dependências npm..."
npm install --cache .npm-cache

Write-Host "Gerando ícones do aplicativo..."
npm run generate:icons

Write-Host "Validando dados e fundação..."
npm run validate:data
npm run test:foundation
npm test

Write-Host "Gerando build web..."
npm run build

Write-Host "Gerando build Tauri para Windows..."
npm run tauri build
