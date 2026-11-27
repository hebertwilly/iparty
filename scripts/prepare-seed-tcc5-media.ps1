param([string]$AssetsDir)

$ErrorActionPreference = 'Stop'
$workspace = Split-Path $PSScriptRoot -Parent
if (!$AssetsDir) {
    $AssetsDir = Join-Path $workspace 'seed-assets'
    if (!(Test-Path -LiteralPath $AssetsDir -PathType Container)) {
        $AssetsDir = Join-Path $workspace 'docs/seed-assests'
    }
}
$sourceRoot = (Resolve-Path -LiteralPath $AssetsDir).Path
$output = Join-Path $workspace '.tools/tcc5-v1-media'
New-Item -ItemType Directory -Path $output -Force | Out-Null
Add-Type -AssemblyName System.Drawing

$utf8 = [System.Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = $utf8
$plan = & node (Join-Path $PSScriptRoot 'seed-tcc5.mjs') --media-plan
if ($LASTEXITCODE -ne 0) { throw 'Falha ao ler o manifesto de mídia.' }
$entries = ConvertFrom-Json -InputObject ($plan -join [Environment]::NewLine)
foreach ($entry in $entries) {
    if ($entry.id -notmatch '^[a-z0-9-]+$' -or [IO.Path]::GetFileName($entry.source) -ne $entry.source) {
        throw 'Identificador ou arquivo de mídia inválido.'
    }
    if (!(Test-Path -LiteralPath (Join-Path $sourceRoot $entry.source) -PathType Leaf)) {
        throw "Imagem ausente: $($entry.source)"
    }
}

$jpeg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg' | Select-Object -First 1
$encoder = [Drawing.Imaging.EncoderParameters]::new(1)
$encoder.Param[0] = [Drawing.Imaging.EncoderParameter]::new([Drawing.Imaging.Encoder]::Quality, [long]84)
try {
    $manifest = @(foreach ($entry in $entries) {
        $source = Join-Path $sourceRoot $entry.source
        $destination = Join-Path $output ($entry.id + '.jpg')
        $image = [Drawing.Image]::FromFile($source)
        try {
            $scale = [Math]::Min(1.0, [double]$entry.maxEdge / [Math]::Max($image.Width, $image.Height))
            $width = [int][Math]::Round($image.Width * $scale)
            $height = [int][Math]::Round($image.Height * $scale)
            $bitmap = [Drawing.Bitmap]::new($width, $height)
            try {
                $graphics = [Drawing.Graphics]::FromImage($bitmap)
                try {
                    $graphics.Clear([Drawing.Color]::White)
                    $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                    $graphics.DrawImage($image, 0, 0, $width, $height)
                } finally { $graphics.Dispose() }
                $bitmap.Save($destination, $jpeg, $encoder)
            } finally { $bitmap.Dispose() }
        } finally { $image.Dispose() }
        $bytes = (Get-Item -LiteralPath $destination).Length
        if ($bytes -gt 5MB) { throw "Imagem preparada acima de 5 MiB: $($entry.id)" }
        [PSCustomObject]@{
            id = $entry.id
            source = $entry.source
            output = $entry.id + '.jpg'
            width = $width
            height = $height
            bytes = $bytes
            sha256 = (Get-FileHash -LiteralPath $destination -Algorithm SHA256).Hash.ToLowerInvariant()
        }
    })
    [IO.File]::WriteAllText((Join-Path $output 'manifest.json'), (ConvertTo-Json -InputObject $manifest -Depth 4), $utf8)
    Write-Output "$($manifest.Count) imagens preparadas em .tools/tcc5-v1-media."
} finally { $encoder.Dispose() }
