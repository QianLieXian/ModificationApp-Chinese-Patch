$ErrorActionPreference='Stop'
$node=(Get-Command node.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1).Source
if(!$node -or [int](& $node -p "process.versions.node.split('.')[0]") -lt 24){
 if((Read-Host 'Node.js 24+ required. Download portable Node.js 24.14.0 from nodejs.org? [y/N]') -ne 'y'){throw 'Please install Node.js 24 or later.'}
 $node=Join-Path $PSScriptRoot 'node.exe'
 [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
 Invoke-WebRequest -UseBasicParsing 'https://nodejs.org/dist/v24.14.0/win-x64/node.exe' -OutFile $node
 if((Get-FileHash -LiteralPath $node).Hash -ne '63c259c81e5d472b5f11c8d506070130cb04a1ecf84b80377a34ed6ec9048088'){throw 'Node.js verification failed.'}
}
& $node "$PSScriptRoot\install.js" (Split-Path -LiteralPath $env:PATCH_FILE)
if($LASTEXITCODE){throw 'Patch failed.'}
