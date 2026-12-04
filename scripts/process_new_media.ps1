$ff = "C:\Users\002-020\AppData\Local\CapCut\Apps\9.6.0.4097\ffmpeg.exe"

# 1. Copy Profile Badges
Copy-Item "C:\Users\002-020\Desktop\MediaForUltra\ProfileVideo\CHL\CHL.png" "public\images\creators\chl-badge.png" -Force
Copy-Item "C:\Users\002-020\Desktop\MediaForUltra\ProfileVideo\WLIFE\WLIFE.png" "public\images\creators\wlife-badge.png" -Force

# 2. Testimonial TC2 poster & TC3 video + poster
& $ff -y -ss 00:00:08 -i "C:\Users\002-020\Desktop\MediaForUltra\Testimonial\TC2_1.mp4" -vframes 1 -q:v 3 "public\images\posters\testimonial-tc2.jpg" 2>$null
& $ff -y -i "C:\Users\002-020\Desktop\MediaForUltra\Testimonial\TC3_2.mp4" -c:v h264_mf -b:v 2000k -maxrate 2600k -bufsize 4000k -c:a aac -b:a 128k -movflags +faststart "public\videos\testimonials\tc3.mp4" 2>$null
& $ff -y -ss 00:00:08 -i "C:\Users\002-020\Desktop\MediaForUltra\Testimonial\TC3_2.mp4" -vframes 1 -q:v 3 "public\images\posters\testimonial-tc3.jpg" 2>$null
Write-Output "Done TC2/TC3"

# 3. Map CHL videos
$chlMap = @(
  @{ src = "03 เทคนิคล่าคะเเนนที่น้องมอปลายต้องดู.mp4"; slug = "chl-03" },
  @{ src = "07 ไปจีนไม่รู้5คำนี้ เท่ากับซวย.mp4"; slug = "chl-07" },
  @{ src = "10 สาดไปสมาชิก!ภาษาจีนพูดยังไง!.mp4"; slug = "chl-10" },
  @{ src = "13 คนจีนพิมพ์ตัวเลขนี้แปลว่าอะไร.mp4"; slug = "chl-13" },
  @{ src = "16 อยากเป็นท็อปจีนต้องทำข้อนี้ได้!.mp4"; slug = "chl-16" },
  @{ src = "17 90 % เด็กไทย ผิดโจทย์ข้อนี้!.mp4"; slug = "chl-17" },
  @{ src = "20 ถ้าทำข้อนี้ไม่ได้ อย่าพึ่งบอกว่าเก่งจีน.mp4"; slug = "chl-20" },
  @{ src = "27 อิหยังวะ ภาษาจีนพูดยังไง.mp4"; slug = "chl-27" },
  @{ src = "28 Beyond Chinese.mp4"; slug = "chl-28" }
)

foreach ($item in $chlMap) {
  $inFile = "C:\Users\002-020\Desktop\MediaForUltra\VideoUltra\CHL\$($item.src)"
  $outVid = "public\videos\creators\$($item.slug).mp4"
  $outImg = "public\images\posters\$($item.slug).jpg"
  & $ff -y -i $inFile -vf "scale='min(720,iw)':-2" -c:v h264_mf -b:v 1300k -maxrate 1800k -bufsize 2600k -c:a aac -b:a 128k -movflags +faststart $outVid 2>$null
  & $ff -y -ss 00:00:02 -i $inFile -vframes 1 -vf "scale='min(720,iw)':-2" -q:v 3 $outImg 2>$null
  Write-Output "Encoded $($item.slug)"
}

# 4. Map WLIFE videos
$wlifeMap = @(
  @{ src = "02 ฝากครรภ์ช้าสุดห้ามเกินกี่สัปดาห์!.mp4"; slug = "wlife-02" },
  @{ src = "03 แม่ท้องมีโอกาสได้ลูกผู้หญิงมากกว่าผู้ชาย!.mp4"; slug = "wlife-03" },
  @{ src = "06 อัลตร้าซาวด์ทำไมกำหนดคลอดต่างกัน.mp4"; slug = "wlife-06a" },
  @{ src = "06 ใช้ยาคุมกำเนิดแล้วประจำเดือนไม่มา!.mp4"; slug = "wlife-06b" },
  @{ src = "09 แม่ตั้งครรภ์ท้องเริ่มป่อง ตอนอายุเท่าไหร่.mp4"; slug = "wlife-09" },
  @{ src = "11 ลูกในท้องเริ่มกลับหัว ตอนกี่เดือน.mp4"; slug = "wlife-11" },
  @{ src = "17 คนท้องทำไมชอบนอยด์.mp4"; slug = "wlife-17" },
  @{ src = "23 อัลตร้าซาวด์2 ครั้ง ที่สำคัญ ที่ต้องรู้!.mp4"; slug = "wlife-23" },
  @{ src = "26 เป็นเนื้องอกมดลูกกินน้ำมะพร้าวได้ไหม.mp4"; slug = "wlife-26" }
)

foreach ($item in $wlifeMap) {
  $inFile = "C:\Users\002-020\Desktop\MediaForUltra\VideoUltra\WLIFE\$($item.src)"
  $outVid = "public\videos\creators\$($item.slug).mp4"
  $outImg = "public\images\posters\$($item.slug).jpg"
  & $ff -y -i $inFile -vf "scale='min(720,iw)':-2" -c:v h264_mf -b:v 1300k -maxrate 1800k -bufsize 2600k -c:a aac -b:a 128k -movflags +faststart $outVid 2>$null
  & $ff -y -ss 00:00:02 -i $inFile -vframes 1 -vf "scale='min(720,iw)':-2" -q:v 3 $outImg 2>$null
  Write-Output "Encoded $($item.slug)"
}
Write-Output "ALL MEDIA ENCODED"
