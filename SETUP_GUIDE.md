# Google Meet Alert 拡張機能セットアップガイド

このガイドでは、Google Meet Alert拡張機能のセットアップ方法を説明します。

## 前提条件

- Google Chrome ブラウザ
- Googleアカウント
- Google Cloud Platformアカウント（無料）

## セットアップ手順

### ステップ1: Google Cloud Platformでプロジェクトを作成

1. [Google Cloud Console](https://console.cloud.google.com/)にアクセス
2. 新しいプロジェクトを作成
   - プロジェクト名: `meet-alert`（任意）
3. 作成したプロジェクトを選択

### ステップ2: Google Calendar APIを有効化

1. 左メニューから「APIとサービス」→「ライブラリ」を選択
2. 検索ボックスに「Google Calendar API」と入力
3. 「Google Calendar API」を選択し、「有効にする」をクリック

### ステップ3: OAuth同意画面を設定

1. 左メニューから「APIとサービス」→「OAuth同意画面」を選択
2. ユーザータイプで「外部」を選択（個人利用の場合）→「作成」
3. 必須項目を入力：
   - アプリ名: `Google Meet Alert`
   - ユーザーサポートメール: あなたのメールアドレス
   - デベロッパーの連絡先情報: あなたのメールアドレス
4. 「保存して次へ」をクリック
5. スコープの画面では、「スコープを追加または削除」をクリック
   - `https://www.googleapis.com/auth/calendar.readonly` を追加
6. 「保存して次へ」をクリック
7. テストユーザーに自分のメールアドレスを追加
8. 「保存して次へ」をクリック

### ステップ4: OAuth クライアント IDを作成

1. 左メニューから「APIとサービス」→「認証情報」を選択
2. 「認証情報を作成」→「OAuthクライアントID」をクリック
3. アプリケーションの種類：「Chromeアプリ」を選択
4. 名前: `Meet Alert Extension`
5. アプリケーションID: 一時的に `abcdefghijklmnopqrstuvwxyzabcdef` と入力
   - これは後で実際の拡張機能IDに置き換えます
6. 「作成」をクリック
7. 表示された「クライアントID」をコピーして保存

### ステップ5: 拡張機能にクライアントIDを設定

1. `manifest.json`ファイルを開く
2. `oauth2.client_id`の値を、先ほどコピーしたクライアントIDに置き換える

```json
"oauth2": {
  "client_id": "YOUR_CLIENT_ID.apps.googleusercontent.com",
  "scopes": [
    "https://www.googleapis.com/auth/calendar.readonly"
  ]
}
```

### ステップ6: アイコンファイルを作成

1. `icons/`フォルダに以下のサイズのアイコン画像を配置：
   - `icon16.png` (16x16px)
   - `icon48.png` (48x48px)
   - `icon128.png` (128x128px)

簡単にアイコンを作成する方法：
- オンラインツールを使用: [favicon.io](https://favicon.io/) または [favicon-generator.org](https://www.favicon-generator.org/)
- 時計やアラームのアイコンを選択し、黄色や赤のアクセントカラーを追加

または、プレースホルダーとして単色の画像を作成することもできます。

### ステップ7: Chromeに拡張機能をインストール

1. Google Chromeを開く
2. `chrome://extensions/`にアクセス
3. 右上の「デベロッパーモード」をONにする
4. 「パッケージ化されていない拡張機能を読み込む」をクリック
5. この拡張機能のフォルダ（`meet_alert`）を選択
6. 拡張機能IDをコピー（例: `abcdefghijklmnopqrstuvwxyzabcdef`）

### ステップ8: OAuth クライアント IDを更新

1. [Google Cloud Console](https://console.cloud.google.com/)に戻る
2. 「APIとサービス」→「認証情報」を選択
3. 先ほど作成したOAuthクライアントIDをクリック
4. 「アプリケーションID」を、ステップ7でコピーした拡張機能IDに更新
5. 「保存」をクリック

### ステップ9: 拡張機能のkeyを設定（オプションだが推奨）

拡張機能のIDを固定するため、以下の手順を実行します：

1. 拡張機能をパッケージ化：
   - `chrome://extensions/`で「パック」をクリック
   - 拡張機能のルートディレクトリを選択
   - 秘密鍵ファイルのフィールドは空欄のまま
   - 「パック」をクリック
   
2. `.pem`ファイルが生成されるので、安全な場所に保管

3. `.pem`ファイルから公開鍵を生成し、`manifest.json`に追加：
   ```
   openssl rsa -in /path/to/key.pem -pubout -outform DER | openssl base64 -A
   ```
   
4. 生成された文字列を`manifest.json`の`key`フィールドに追加：
   ```json
   {
     "manifest_version": 3,
     "key": "生成された公開鍵",
     ...
   }
   ```

### ステップ10: 拡張機能をリロードして完了

1. `chrome://extensions/`で拡張機能の「更新」ボタンをクリック
2. Google Meetのページにアクセス
3. 拡張機能アイコンをクリックして「Googleアカウントで認証」を実行
4. 会議に参加すると、自動的にカレンダーから終了時刻を取得

## 使い方

### 自動モード（推奨）

1. Google Meetの会議に参加
2. 拡張機能が自動的にGoogleカレンダーから会議の終了時刻を取得
3. 残り5分で黄色の枠、2分で赤色の枠が画面に表示されます

### 手動モード

カレンダーに予定がない場合：

1. 拡張機能のアイコンをクリック
2. 「手動設定」セクションで終了時刻または残り時間を指定
3. 「タイマーを開始」をクリック

## トラブルシューティング

### 認証できない

- OAuth同意画面でテストユーザーに自分のメールアドレスが追加されているか確認
- Google Cloud Consoleで Calendar API が有効になっているか確認
- クライアントIDが正しく設定されているか確認

### 会議が検出されない

- Googleカレンダーに会議の予定が登録されているか確認
- 予定にGoogle Meetのリンクが含まれているか確認
- 手動設定モードで終了時刻を指定してください

### アラートが表示されない

- ブラウザのコンソール（F12）でエラーを確認
- 拡張機能が有効になっているか確認
- ページをリロードしてみてください

## セキュリティとプライバシー

- この拡張機能はカレンダーの読み取り権限のみを要求します
- データは外部に送信されず、ローカルでのみ処理されます
- 認証トークンはChromeの安全なストレージに保存されます

## サポート

問題が発生した場合は、以下を確認してください：
- ブラウザのコンソール（F12 → Console）でエラーメッセージを確認
- 拡張機能の背景ページ（chrome://extensions/ → 詳細 → サービスワーカー）でログを確認

