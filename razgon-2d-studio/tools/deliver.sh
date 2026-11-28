#!/bin/bash
# mux final, split into <95 MB parts at keyframes -> ../out/
set -e
B=/home/user/er-tosik/razgon-2d-studio/projects/er-tostik/build; O=/home/user/er-tosik/out
ffmpeg -v error -y -i $B/video_silent.mp4 -i $B/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -g 48 -c:a aac -b:a 192k -movflags +faststart -shortest $B/final.mp4
rm -f $O/er_tostik_part*.mp4
ffmpeg -v error -y -i $B/final.mp4 -map 0 -c copy -f segment -segment_time 90 -reset_timestamps 1 $O/er_tostik_part%02d.mp4
ls -la $O
