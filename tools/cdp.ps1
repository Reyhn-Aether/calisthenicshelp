# Drive headless Chrome over the DevTools Protocol with mobile device emulation.
#   cdp.ps1 -Width 360 -Steps steps.txt -Out <dir>
# Steps file, one per line:
#   nav <url>          navigate and wait for load
#   reload             reload and wait for load
#   wait <ms>
#   eval <file.js>     evaluate an async expression from a file; prints its JSON result
#   js <expression>    evaluate an inline expression; prints its JSON result
#   shot <name>        full-page screenshot to <Out>/<name>-<Width>.png
param([int]$Width = 360, [int]$Height = 800, [string]$Steps, [string]$Out, [int]$Port = 9333)

$ErrorActionPreference = 'Stop'
$chrome = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$profile = Join-Path $Out "profile-$Width-$(Get-Random)"
$proc = Start-Process $chrome -PassThru -ArgumentList @(
  '--headless=new', '--disable-gpu', "--remote-debugging-port=$Port", "--user-data-dir=$profile",
  '--no-first-run', '--no-default-browser-check', 'about:blank')

$ws = $null
try {
  $target = $null
  for ($i = 0; $i -lt 50 -and -not $target; $i++) {
    Start-Sleep -Milliseconds 200
    try { $target = (Invoke-RestMethod "http://127.0.0.1:$Port/json") | Where-Object { $_.type -eq 'page' } | Select-Object -First 1 } catch {}
  }
  if (-not $target) { throw 'Chrome did not start' }

  $ws = New-Object System.Net.WebSockets.ClientWebSocket
  $ws.Options.KeepAliveInterval = [TimeSpan]::FromSeconds(30)
  $ws.ConnectAsync([Uri]$target.webSocketDebuggerUrl, [Threading.CancellationToken]::None).Wait()
  $script:id = 0
  $script:events = New-Object System.Collections.ArrayList

  function Receive-Message {
    $buffer = New-Object byte[] 1048576
    $ms = New-Object System.IO.MemoryStream
    do {
      $seg = New-Object ArraySegment[byte] -ArgumentList @(, $buffer)
      $r = $ws.ReceiveAsync($seg, [Threading.CancellationToken]::None).Result
      $ms.Write($buffer, 0, $r.Count)
    } while (-not $r.EndOfMessage)
    [Text.Encoding]::UTF8.GetString($ms.ToArray())
  }

  function Send-Cdp([string]$method, $params = @{}) {
    $script:id++
    $msg = @{ id = $script:id; method = $method; params = $params } | ConvertTo-Json -Depth 20 -Compress
    $bytes = [Text.Encoding]::UTF8.GetBytes($msg)
    $seg = New-Object ArraySegment[byte] -ArgumentList @(, $bytes)
    $ws.SendAsync($seg, [System.Net.WebSockets.WebSocketMessageType]::Text, $true, [Threading.CancellationToken]::None).Wait()
    while ($true) {
      $text = Receive-Message
      $obj = $text | ConvertFrom-Json
      if ($obj.id -eq $script:id) {
        if ($obj.error) { throw "CDP $method failed: $($obj.error.message)" }
        return $obj.result
      }
      [void]$script:events.Add($obj)
    }
  }

  function Wait-Load {
    $deadline = (Get-Date).AddSeconds(20)
    while ((Get-Date) -lt $deadline) {
      $hit = $script:events | Where-Object { $_.method -eq 'Page.loadEventFired' } | Select-Object -First 1
      if ($hit) { $script:events.Remove($hit); return }
      $text = Receive-Message
      [void]$script:events.Add(($text | ConvertFrom-Json))
    }
    throw 'Timed out waiting for load'
  }

  function Invoke-Js([string]$expr) {
    $res = Send-Cdp 'Runtime.evaluate' @{ expression = $expr; awaitPromise = $true; returnByValue = $true }
    if ($res.exceptionDetails) { return "EXCEPTION: $($res.exceptionDetails.exception.description)" }
    return ($res.result.value | ConvertTo-Json -Depth 20 -Compress)
  }

  [void](Send-Cdp 'Page.enable')
  [void](Send-Cdp 'Runtime.enable')
  [void](Send-Cdp 'Log.enable')
  [void](Send-Cdp 'Emulation.setDeviceMetricsOverride' @{ width = $Width; height = $Height; deviceScaleFactor = 2.625; mobile = $true })
  [void](Send-Cdp 'Emulation.setTouchEmulationEnabled' @{ enabled = $true; maxTouchPoints = 5 })
  [void](Send-Cdp 'Emulation.setUserAgentOverride' @{ userAgent = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' })

  foreach ($line in Get-Content $Steps) {
    if (-not $line.Trim() -or $line.StartsWith('#')) { continue }
    $verb, $arg = $line.Split(' ', 2)
    switch ($verb) {
      'nav' { [void](Send-Cdp 'Page.navigate' @{ url = $arg }); Wait-Load }
      'reload' { [void](Send-Cdp 'Page.reload' @{ ignoreCache = $true }); Wait-Load }
      'wait' { Start-Sleep -Milliseconds ([int]$arg) }
      'eval' { Write-Output "[$Width] $arg => $(Invoke-Js (Get-Content -Raw $arg))" }
      'js' { Write-Output "[$Width] js => $(Invoke-Js $arg)" }
      'shot' {
        $m = Send-Cdp 'Page.getLayoutMetrics'
        $h = [int][Math]::Ceiling($m.cssContentSize.height)
        $shot = Send-Cdp 'Page.captureScreenshot' @{ format = 'png'; captureBeyondViewport = $true; clip = @{ x = 0; y = 0; width = $Width; height = [Math]::Min($h, 4000); scale = 1 } }
        [IO.File]::WriteAllBytes((Join-Path $Out "$arg-$Width.png"), [Convert]::FromBase64String($shot.data))
        Write-Output "[$Width] shot $arg-$Width.png"
      }
    }
  }
  # Console errors and exceptions seen along the way.
  $errs = $script:events | Where-Object { $_.method -eq 'Runtime.exceptionThrown' -or ($_.method -eq 'Log.entryAdded' -and $_.params.entry.level -eq 'error') -or ($_.method -eq 'Runtime.consoleAPICalled' -and $_.params.type -in @('error', 'warning')) }
  foreach ($e in $errs) {
    $desc = if ($e.method -eq 'Runtime.exceptionThrown') { $e.params.exceptionDetails.exception.description } elseif ($e.method -eq 'Log.entryAdded') { $e.params.entry.text + ' ' + $e.params.entry.url } else { ($e.params.args | ForEach-Object { if ($null -ne $_.value) { $_.value } else { $_.description } }) -join ' ' }
    Write-Output "[$Width] CONSOLE $($e.method): $desc"
  }
} finally {
  if ($ws) { try { $ws.Dispose() } catch {} }
  Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
  Start-Sleep -Milliseconds 300
  Remove-Item -Recurse -Force $profile -ErrorAction SilentlyContinue
}
