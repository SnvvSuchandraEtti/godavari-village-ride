# Original sign and poster atlas. Run from project root on Windows with Nirmala UI.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$bmp=[System.Drawing.Bitmap]::new(2048,1024)
$g=[System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode='AntiAlias'
$g.TextRenderingHint='AntiAliasGridFit'
function New-Paint($c){[System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($c))}
function Add-Word($text,$x,$y,$s,$colour,$width=456){
 $ff=[System.Drawing.Font]::new('Nirmala UI',[single]$s,[System.Drawing.FontStyle]::Bold,[System.Drawing.GraphicsUnit]::Pixel)
 $sz=$g.MeasureString($text,$ff)
 $m=[Math]::Min(1.0,$width/$sz.Width)
 $state=$g.Save()
 $g.TranslateTransform($x,$y);$g.ScaleTransform($m,1)
 $brush=New-Paint $colour
 $g.DrawString($text,$ff,$brush,[single](-$sz.Width/2),[single](-$sz.Height/2))
 $g.Restore($state);$ff.Dispose();$brush.Dispose()
}
function Add-Polygon($c,$coords){
 $pts=[System.Collections.Generic.List[System.Drawing.PointF]]::new()
 for($i=0;$i -lt $coords.Length;$i+=2){$pts.Add([System.Drawing.PointF]::new($coords[$i],$coords[$i+1]))}
 $b=New-Paint $c;$g.FillPolygon($b,$pts.ToArray());$b.Dispose()
}
$signs=@(
'వెలుగుపల్లి|VELUGUPALLI|స్వాగతం|#095557',
'వరి పొలాలు|RICE FIELDS|02   /   08|#486223',
'శ్రీ రామ టీ స్టాల్|SRI RAM TEA|చాయ్|#9b3018',
'తాజా పండ్లు|FRUIT MARKET|మామిడి|#08574f',
'శ్రీ లక్ష్మి థియేటర్|SRI LAKSHMI THEATRE||#a32619',
'వెలుగు|VELUGU|నేడే విడుదల|#9d2512',
'వెలుగు|VELUGU|తొలి ఆట|#163457',
'టికెట్లు|TICKETS||#8e3126',
'నేడే విడుదల|FIRST DAY    •    FIRST SHOW||#941f1f',
'కిరాణా దుకాణం|GENERAL STORES|వెలుగుపల్లి|#28635d',
'కొబ్బరి తోట|COCONUT GROVE|03   /   08|#215745',
'సంత వీధి|MARKET STREET|04   /   08|#09625e',
'కాలువ గట్టు|CANAL ROAD|05   /   08|#235775',
'రైల్వే గేటు|RAIL CROSSING|06   /   08|#802219',
'గోదావరి తీరం|GODAVARI BANK|07   /   08|#09625e',
'శ్రీ లక్ష్మి థియేటర్|CINEMA   90 M|08   /   08|#a12517')
for($i=0;$i -lt 16;$i++){
 $te,$en,$top,$col=$signs[$i].Split('|')
 $st=$g.Save()
 $g.TranslateTransform(($i%4)*512,[Math]::Floor($i/4)*256)
 $g.SetClip([System.Drawing.Rectangle]::new(0,0,512,256))
 $g.FillRectangle((New-Paint $col),0,0,512,256)
 $g.DrawRectangle([System.Drawing.Pen]::new((New-Paint '#fce9ad'),5),10,10,492,236)
 if($i -eq 5 -or $i -eq 6){
 $ray=if($i -eq 5){'#d84d20'}else{'#235689'}
 for($k=0;$k -lt 23;$k++){
 $a=$k*6.283185/23
 Add-Polygon $ray @(155,132,(155+456*[Math]::Cos($a)),(132+456*[Math]::Sin($a)),(155+456*[Math]::Cos($a+.095)),(132+456*[Math]::Sin($a+.095)))
 }
 $g.FillEllipse((New-Paint '#ffbb3f'),44,13,204,204)
 $g.FillEllipse((New-Paint '#ffde76'),60,29,172,172)
 Add-Polygon '#1b2134' @(6,256,44,181,119,154,190,149,240,191,267,256)
 Add-Polygon '#c25f27' @(89,77,187,54,184,112,193,138,173,175,131,171,96,139)
 Add-Polygon '#292132' @(73,92,65,68,93,69,84,44,107,47,142,18,203,31,221,62,183,80,158,63,110,93,104,121)
 Add-Polygon '#231e29' @(103,122,143,143,183,130,178,169,151,177,115,158)
 Add-Polygon '#211e2c' @(106,97,194,82,177,111,136,115)
 Add-Polygon '#f35929' @(65,166,107,157,211,165,168,196,40,206)
 Add-Word $top 368 52 32 '#ffecb3' 231;Add-Word $te 372 136 77 '#ffeeac' 256;Add-Word $en 370 204 35 '#ffbe46' 232
 }else{
 if($top){Add-Word $top 256 43 34 '#ffc84e';Add-Word $te 256 119 76 '#fff5ca';Add-Word $en 256 201 42 '#ffdb74'}
 else{Add-Word $te 256 87 101 '#fff5ca';Add-Word $en 256 194 53 '#ffdb74'}
 }
 $g.Restore($st)
}
$bmp.Save((Join-Path (Get-Location) 'public/signs.png'),[System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose();$bmp.Dispose()
