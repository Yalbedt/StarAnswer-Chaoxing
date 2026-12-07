param(
    [Parameter(Mandatory=$true)]
    [ValidatePattern('^[a-p]{32}$')]
    [string]$ExtensionId
)
$ErrorActionPreference='Stop'
$bridgeDirectory=$PSScriptRoot
$hostName='cn.chaoxing_qa.bridge_launcher'
$hostExecutable=Join-Path $bridgeDirectory 'native-bridge-launcher.exe'
$manifestPath=Join-Path $bridgeDirectory ($hostName+'.json')
if(-not (Test-Path -LiteralPath $hostExecutable)){throw 'Native bridge launcher is missing.'}
$registryPath='Software\Microsoft\Edge\NativeMessagingHosts\'+$hostName
$existing=[Microsoft.Win32.Registry]::CurrentUser.OpenSubKey($registryPath)
if($existing){
    try {$previousValue=$existing.GetValue('')} finally {$existing.Dispose()}
    if($previousValue -and $previousValue -ne $manifestPath){throw 'A different native host is already registered; no changes made.'}
}
$manifest=[ordered]@{
    name=$hostName
    description='Start the existing Chaoxing QA local ChatGPT bridge'
    path=$hostExecutable
    type='stdio'
    allowed_origins=@('chrome-extension://'+$ExtensionId+'/')
}
$manifestJson=$manifest | ConvertTo-Json -Depth 4
if(Test-Path -LiteralPath $manifestPath){
    $previousManifest=Get-Content -LiteralPath $manifestPath -Raw
    if($previousManifest.Trim() -ne $manifestJson.Trim()){
        $backupPath=$manifestPath+'.before-'+[DateTime]::Now.ToString('yyyyMMdd-HHmmss-fff')
        Copy-Item -LiteralPath $manifestPath -Destination $backupPath
    }
}
[IO.File]::WriteAllText($manifestPath,$manifestJson,(New-Object Text.UTF8Encoding($false)))
$registration=[Microsoft.Win32.Registry]::CurrentUser.CreateSubKey($registryPath)
try {$registration.SetValue('',$manifestPath,[Microsoft.Win32.RegistryValueKind]::String)} finally {$registration.Dispose()}
Write-Output ('Registered Edge native launcher for extension '+$ExtensionId)
