# クイックスタートガイド

Google Meet Alert拡張機能を最速で動作させるための手順です。

## ⚡ 5分でセットアップ

### ステップ1: Google Cloud Platformの設定（2分）

1. [Google Cloud Console](https://console.cloud.google.com/)を開く
2. 新規プロジェクト作成 → プロジェクト名: `meet-alert`
3. 「APIとサービス」→「ライブラリ」→「Google Calendar API」を検索して有効化
4. 「APIとサービス」→「OAuth同意画面」
   - ユーザータイプ: 外部
   - アプリ名: `Google Meet Alert`
   - メールアドレス入力
   - スコープ追加: `https://www.googleapis.com/auth/calendar.readonly`
   - テストユーザーに自分のメールを追加
5. 「APIとサービス」→「認証情報」→「OAuthクライアントID作成」
   - タイプ: Chromeアプリ
   - アプリケーションID: 一時的に `temp123456789` と入力
   - **クライアントID**をコピー

### ステップ2: manifest.jsonの編集（1分）

`manifest.json`を開いて、以下を置き換え:

```json
"oauth2": {
  "client_id": "ここにコピーしたクライアントIDを貼り付け",
  ...
}
```

### ステップ3: アイコンファイルの準備（1分）

#### オプションA: オンラインで作成（推奨）
1. [favicon.io](https://favicon.io/favicon-generator/)にアクセス
2. 絵文字「⏰」または「🔔」を選択
3. ダウンロードして解凍
4. 以下をリネームして`icons/`フォルダに配置:
   - `favicon-16x16.png` → `icon16.png`
   - `favicon-48x48.png` → `icon48.png`
   - `android-chrome-192x192.png`をリサイズして → `icon128.png`

#### オプションB: SVGから変換（ImageMagickが必要）
```bash
cd /Users/uenoryouichi/workspace/meet_alert
# iconsディレクトリにicon.svgが既に用意されています
convert -background none -resize 16x16 icons/icon.svg icons/icon16.png
convert -background none -resize 48x48 icons/icon.svg icons/icon48.png
convert -background none -resize 128x128 icons/icon.svg icons/icon128.png
```

### ステップ4: Chromeにインストール（1分）

1. Chrome で`chrome://extensions/`を開く
2. 右上「デベロッパーモード」をON
3. 「パッケージ化されていない拡張機能を読み込む」
4. `/Users/uenoryouichi/workspace/meet_alert`フォルダを選択
5. **拡張機能ID**（例: `abcdefghijklmnopqrstuvwxyzabcdef`）をコピー

### ステップ5: クライアントIDを更新（30秒）

1. [Google Cloud Console](https://console.cloud.google.com/)に戻る
2. 「APIとサービス」→「認証情報」
3. 作成したOAuthクライアントを編集
4. アプリケーションIDをステップ4でコピーした**拡張機能ID**に変更
5. 保存

### ステップ6: 動作確認（30秒）

1. `chrome://extensions/`で拡張機能を一度リロード
2. [Google Meet](https://meet.google.com/)にアクセス
3. 拡張機能アイコンをクリック
4. 「Googleアカウントで認証」をクリック
5. 権限を許可

## 🎉 完了！

これで準備完了です。Google Meetの会議に参加すると：

1. 自動的にカレンダーから終了時刻を取得
2. 残り5分で黄色の枠線が表示
3. 残り2分で赤色の枠線が表示

カレンダーに予定がない場合は、拡張機能のポップアップから手動で時刻を設定できます。

## 🔧 トラブルシューティング

### 認証できない
→ OAuth同意画面でテストユーザーに自分のメールが追加されているか確認

### 会議が検出されない
→ カレンダーに予定があるか確認、または手動設定を使用

### アイコンエラーが出る
→ 一旦アイコンなしでも動作します。後からアイコンを追加してリロードすればOK

## 📚 詳細情報

- 完全なセットアップ手順: `SETUP_GUIDE.md`
- 実装の詳細: `IMPLEMENTATION_SUMMARY.md`
- プロジェクト概要: `README.md`

