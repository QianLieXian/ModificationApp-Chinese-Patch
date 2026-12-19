$ErrorActionPreference='Stop'
$zip=Join-Path $env:TEMP ([guid]::NewGuid().ToString()+'.zip')
$files=Get-ChildItem -LiteralPath "$PSScriptRoot\android" -File
foreach($f in $files){if($f.Extension -notin '.js','.gd','.b64','.rpy','.ps1','.json'){throw $f.Name}}
Compress-Archive -LiteralPath $files.FullName -DestinationPath $zip
$data=[Convert]::ToBase64String([IO.File]::ReadAllBytes($zip))
$template=[IO.File]::ReadAllText("$PSScriptRoot\android-template.txt").TrimEnd() -replace '\r?\n',"`r`n"
[IO.File]::WriteAllText("$PSScriptRoot\ModificationApp-Android-ZH-CN.bat",$template+"`r`n"+$data,[Text.Encoding]::ASCII)

