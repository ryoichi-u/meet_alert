#!/bin/bash

# Google Meet Alert - アイコン作成スクリプト
# ImageMagickを使用してシンプルなプレースホルダーアイコンを作成

# ImageMagickがインストールされているか確認
if ! command -v convert &> /dev/null; then
    echo "ImageMagickがインストールされていません。"
    echo "macOSの場合: brew install imagemagick"
    echo "Ubuntuの場合: sudo apt-get install imagemagick"
    echo ""
    echo "または、オンラインツールでアイコンを作成してください："
    echo "- https://favicon.io/"
    echo "- https://www.favicon-generator.org/"
    exit 1
fi

# iconsディレクトリを作成
mkdir -p icons

# 16x16のアイコンを作成
convert -size 16x16 xc:none \
  -fill "#667eea" -draw "circle 8,8 8,2" \
  -fill white -draw "circle 8,8 8,6" \
  -fill "#667eea" -draw "line 8,8 8,4" \
  -fill "#667eea" -draw "line 8,8 11,8" \
  icons/icon16.png

# 48x48のアイコンを作成
convert -size 48x48 xc:none \
  -fill "#667eea" -draw "circle 24,24 24,4" \
  -fill white -draw "circle 24,24 24,8" \
  -fill "#667eea" -draw "line 24,24 24,10" \
  -fill "#667eea" -draw "line 24,24 34,24" \
  -strokewidth 2 -stroke "#667eea" -fill none \
  -draw "circle 24,24 24,6" \
  icons/icon48.png

# 128x128のアイコンを作成
convert -size 128x128 xc:none \
  -fill "#667eea" -draw "circle 64,64 64,10" \
  -fill white -draw "circle 64,64 64,20" \
  -fill "#667eea" -strokewidth 4 -draw "line 64,64 64,24" \
  -fill "#667eea" -draw "line 64,64 90,64" \
  -strokewidth 6 -stroke "#667eea" -fill none \
  -draw "circle 64,64 64,16" \
  icons/icon128.png

echo "アイコンファイルを作成しました："
echo "- icons/icon16.png"
echo "- icons/icon48.png"
echo "- icons/icon128.png"

