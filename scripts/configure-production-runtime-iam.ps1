[CmdletBinding()]
param([switch]$Apply)
$ErrorActionPreference='Stop'
$gcloud=(Get-Command gcloud.cmd -ErrorAction Stop).Source
$project='radiobalu-abaa4'
$runtime='serviceAccount:radio-functions@radiobalu-abaa4.iam.gserviceaccount.com'
$deploy='serviceAccount:radio-github-deploy@radiobalu-abaa4.iam.gserviceaccount.com'
$commands=@(
 ,@('projects','add-iam-policy-binding',$project,('--member='+$runtime),'--role=roles/datastore.user','--condition=None')
 ,@('projects','add-iam-policy-binding',$project,('--member='+$runtime),'--role=roles/firebaseauth.viewer','--condition=None')
 ,@('projects','add-iam-policy-binding',$project,('--member='+$deploy),'--role=roles/firebasestorage.viewer','--condition=None')
 ,@('storage','buckets','add-iam-policy-binding','gs://radiobalu-abaa4.firebasestorage.app',('--member='+$runtime),'--role=roles/storage.objectUser')
)
foreach($secret in @('RADIO_SHARE_PRIVATE_KEY','RADIO_CURSOR_KEY','RADIO_SUBMISSION_HMAC_KEY')){
 $commands+=,@('secrets','add-iam-policy-binding',$secret,('--project='+$project),('--member='+$runtime),'--role=roles/secretmanager.secretAccessor','--condition=None')
 $commands+=,@('secrets','add-iam-policy-binding',$secret,('--project='+$project),('--member='+$deploy),'--role=roles/secretmanager.viewer','--condition=None')
}
if(-not $Apply){
 Write-Output 'Proposed missing IAM grants only; no cloud changes made:'
 foreach($arguments in $commands){Write-Output ('gcloud '+($arguments -join ' '))}
 return
}
# Apply only after the owner approves this exact scoped plan.
$number=& $gcloud projects describe $project --format='value(projectNumber)' --quiet --billing-project=radiobalu-abaa4
if($LASTEXITCODE -ne 0 -or $number -ne '565036617862'){throw 'Production project verification failed'}
foreach($arguments in $commands){
 & $gcloud @arguments --quiet --format=none --billing-project=radiobalu-abaa4
 if($LASTEXITCODE -ne 0){throw ('IAM setup stopped at '+($arguments[0..2] -join ' '))}
}
Write-Output 'Missing scoped runtime/data and deployment-metadata permissions applied.'
