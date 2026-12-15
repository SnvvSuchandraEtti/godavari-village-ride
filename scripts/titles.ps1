$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
foreach($type in @('wide','tall','thumb')){
 $w=1280;$h=720
 if($type -eq 'tall'){$w=720;$h=1280}
 $bmp=[System.Drawing.Bitmap]::new($w,$h)
 $g=[System.Drawing.Graphics]::FromImage($bmp)
 $g.TextRenderingHint='AntiAliasGridFit'
 $g.SmoothingMode='AntiAlias'
 $rect=[Drawing.Rectangle]::new(0,0,$w,$h)
 $deg=if($type -eq 'tall'){90}else{0}
 $brush=[Drawing.Drawing2D.LinearGradientBrush]::new($rect,[Drawing.Color]::FromArgb(229,13,39,36),[Drawing.Color]::FromArgb(0,20,34,28),[single]$deg)
 $brush.SetBlendTriangularShape(0,1)
 $blend=[Drawing.Drawing2D.Blend]::new(4)
 $blend.Factors=[single[]]@(0,0.15,1,1);$blend.Positions=[single[]]@(0,0.28,0.68,1);$brush.Blend=$blend
 $g.FillRectangle($brush,$rect)
 function Add-TitleLine($text,$font,$px,$color,$x,$y){
 $ff=[Drawing.Font]::new($font,[single]$px,[Drawing.FontStyle]::Regular,[Drawing.GraphicsUnit]::Pixel)
 $b=[Drawing.SolidBrush]::new([Drawing.ColorTranslator]::FromHtml($color))
 $g.DrawString($text,$ff,$b,[single]$x,[single]$y)
 $ff.Dispose();$b.Dispose()
 }
 $y=if($type -eq 'tall'){133}else{190}
 $x=if($type -eq 'tall'){52}else{77}
 Add-TitleLine 'S T U D I O    3 6 9' 'Segoe UI' 18 '#ffcf7b' $x $y
 Add-TitleLine 'గోదావరి' 'Nirmala UI' 45 '#ffce72' ($x-3) ($y+63)
 Add-TitleLine 'GODAVARI' 'Georgia' 109 '#fff4d9' ($x-11) ($y+123)
 $tag=if($type -eq 'thumb'){'A   R I D E   T O   T H E   F I R S T   S H O W'}else{'T H E    V I L L A G E    R I D E'}
 $g.DrawLine([Drawing.Pen]::new([Drawing.Color]::FromArgb(255,245,201,115),2),$x,($y+278),($x+69),($y+278))
 Add-TitleLine $tag 'Segoe UI' 21 '#ffefcd' ($x+89) ($y+261)
 $bmp.Save((Join-Path (Get-Location) "public/$type.png"),[Drawing.Imaging.ImageFormat]::Png)
 $g.Dispose();$bmp.Dispose()
}
