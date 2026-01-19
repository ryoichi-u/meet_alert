# SVGからPNGへの変換方法

`icon.svg`ファイルをPNG形式に変換する方法です。

## オンラインツールを使用（最も簡単）

1. [CloudConvert](https://cloudconvert.com/svg-to-png)にアクセス
2. `icon.svg`をアップロード
3. 以下のサイズで変換：
   - 16x16px → `icon16.png`
   - 48x48px → `icon48.png`
   - 128x128px → `icon128.png`

## コマンドラインツールを使用

### ImageMagick (推奨)

```bash
# インストール
# macOS: brew install imagemagick
# Ubuntu: sudo apt-get install imagemagick

# 変換
convert -background none -resize 16x16 icons/icon.svg icons/icon16.png
convert -background none -resize 48x48 icons/icon.svg icons/icon48.png
convert -background none -resize 128x128 icons/icon.svg icons/icon128.png
```

### Inkscape

```bash
# インストール
# macOS: brew install inkscape
# Ubuntu: sudo apt-get install inkscape

# 変換
inkscape --export-type=png --export-width=16 --export-filename=icons/icon16.png icons/icon.svg
inkscape --export-type=png --export-width=48 --export-filename=icons/icon48.png icons/icon.svg
inkscape --export-type=png --export-width=128 --export-filename=icons/icon128.png icons/icon.svg
```

### rsvg-convert

```bash
# インストール
# macOS: brew install librsvg
# Ubuntu: sudo apt-get install librsvg2-bin

# 変換
rsvg-convert -w 16 -h 16 icons/icon.svg > icons/icon16.png
rsvg-convert -w 48 -h 48 icons/icon.svg > icons/icon48.png
rsvg-convert -w 128 -h 128 icons/icon.svg > icons/icon128.png
```

## または既存のアイコンを使用

時計やアラートのアイコンを以下のサイトからダウンロードすることもできます：

- [Flaticon](https://www.flaticon.com/)
- [Icons8](https://icons8.com/)
- [Material Icons](https://fonts.google.com/icons)

ダウンロードしたアイコンを各サイズ（16x16, 48x48, 128x128）に変換して配置してください。

