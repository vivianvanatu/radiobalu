[CmdletBinding()]
param([switch]$Apply,[string]$Account)
$ErrorActionPreference='Stop'
$root=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$gcloud=(Get-Command gcloud.cmd -ErrorAction SilentlyContinue)
if(-not $gcloud){$gcloud=Get-Command gcloud -ErrorAction Stop}
$gcloud=$gcloud.Source
$node=Join-Path $root '.tools/node22/node.exe'
if(-not(Test-Path -LiteralPath $node)){$node=(Get-Command node -ErrorAction Stop).Source}
$utf8=New-Object System.Text.UTF8Encoding($false)
$toolsPath=Join-Path $root '.tools'
[IO.Directory]::CreateDirectory($toolsPath)|Out-Null
function Invoke-Gcloud([string[]]$Arguments,[switch]$Json) {
 $nativeArgs=@($Arguments)
 if($Account){$nativeArgs+=('--account='+$Account)}
 $result=& $gcloud @nativeArgs
 if($LASTEXITCODE -ne 0){throw ('Google Cloud command failed: '+($Arguments[0..([Math]::Min(2,$Arguments.Length-1))] -join ' '))}
 if($Json){return (($result -join "`n")|ConvertFrom-Json)}
 return $result
}
Push-Location $root
try {
 # All inspection must succeed before the first cloud mutation.
 $project=Invoke-Gcloud -Arguments @('projects','describe','radiobalu-abaa4','--format=json') -Json
 if($project.projectId -ne 'radiobalu-abaa4' -or -not $project.projectNumber){throw 'Selected project inspection failed'}
 $repo=Invoke-RestMethod -Uri 'https://api.github.com/repos/vivianvanatu/radiobalu' -Headers @{'User-Agent'='RadioBalu-OIDC-setup'}
 if($repo.full_name -ne 'vivianvanatu/radiobalu' -or [string]$repo.id -ne '1036527295' -or [string]$repo.owner.id -ne '108132884'){throw 'GitHub repository identity changed; refusing setup'}
 $planText=& $node scripts/google-oidc-plan.mjs ([string]$project.projectNumber)
 if($LASTEXITCODE -ne 0){throw 'Could not prepare identity configuration'}
 $plan=$planText -join "`n"|ConvertFrom-Json
 $planPath=Join-Path $toolsPath 'radio-oidc-plan.json'
 [IO.File]::WriteAllText($planPath,($plan|ConvertTo-Json -Depth 20),$utf8)
 if(-not $Apply){
  Write-Output 'Read-only inspection succeeded. Planned authentication setup:'
  $plan.commands|ForEach-Object {Write-Output ($_.kind+': gcloud '+($_.args -join ' '))}
  Write-Output 'Use -Apply to create the connection. No application deployment or DNS change is included.'
  return
 }
 foreach($step in $plan.commands){
  if($step.kind -eq 'account'){
   $existing=@(Invoke-Gcloud -Arguments @('iam','service-accounts','list','--project=radiobalu-abaa4','--format=json') -Json)|Where-Object {$_.email -eq $plan.accountEmail}
   if($existing){if($existing.disabled){throw 'The deploy account is disabled'};continue}
  }
  if($step.kind -eq 'pool'){
   $existing=@(Invoke-Gcloud -Arguments @('iam','workload-identity-pools','list','--location=global','--project=radiobalu-abaa4','--format=json') -Json)|Where-Object {$_.name -eq $plan.poolName}
   if($existing){if($existing.state -ne 'ACTIVE' -or $existing.disabled){throw 'The production identity pool is not active'};continue}
  }
  if($step.kind -eq 'provider'){
   $existing=@(Invoke-Gcloud -Arguments @('iam','workload-identity-pools','providers','list',('--workload-identity-pool='+$plan.pool),'--location=global','--project=radiobalu-abaa4','--format=json') -Json)|Where-Object {$_.name -eq $plan.providerName}
   if($existing){
    $providerPath=Join-Path $toolsPath 'radio-oidc-existing-provider.json'
    [IO.File]::WriteAllText($providerPath,($existing|ConvertTo-Json -Depth 20),$utf8)
    & $node scripts/google-oidc-plan.mjs --verify-provider $providerPath $planPath
    if($LASTEXITCODE -ne 0){throw 'Existing provider configuration is incompatible'}
    continue
   }
  }
  Write-Output ('Configuring authentication: '+$step.kind)
  Invoke-Gcloud -Arguments @($step.args)|Out-Null
 }
 $provider=Invoke-Gcloud -Arguments @('iam','workload-identity-pools','providers','describe',$plan.provider,('--workload-identity-pool='+$plan.pool),'--location=global','--project=radiobalu-abaa4','--format=json') -Json
 $providerPath=Join-Path $toolsPath 'radio-oidc-existing-provider.json'
 [IO.File]::WriteAllText($providerPath,($provider|ConvertTo-Json -Depth 20),$utf8)
 & $node scripts/google-oidc-plan.mjs --verify-provider $providerPath $planPath
 if($LASTEXITCODE -ne 0){throw 'Created provider verification failed'}
 $policy=Invoke-Gcloud -Arguments @('iam','service-accounts','get-iam-policy',$plan.accountEmail,'--project=radiobalu-abaa4','--format=json') -Json
 $binding=@($policy.bindings)|Where-Object {$_.role -eq 'roles/iam.workloadIdentityUser' -and @($_.members) -contains $plan.member -and -not $_.condition}
 if(-not $binding){throw 'Expected service-account impersonation binding was not found'}
 $variablePath=Join-Path $toolsPath 'google-oidc-variables.json'
 [IO.File]::WriteAllText($variablePath,($plan.variables|ConvertTo-Json),$utf8)
 Write-Output 'Google authentication connection configured. Add these public values to GitHub environment radio-production:'
 $plan.variables|Format-List
 Write-Output 'No service-account key, app deployment, DNS change or project-wide deploy role was created. GitHub token exchange still needs an Actions authentication check.'
} finally {Pop-Location}
