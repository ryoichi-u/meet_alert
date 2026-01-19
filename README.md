# Google Meet Alert Extension

Google Meetの会議終了5分前・2分前に画面に視覚的なアラートを表示するChrome拡張機能です。

## 機能

- **自動時刻取得**: Google Calendar APIから会議の終了時刻を自動取得
- **視覚的アラート**:
  - 残り5分: 画面の枠を黄色に表示
  - 残り2分: 画面の枠を赤色に表示
- **手動設定モード**: カレンダー予定がない場合の手動タイマー設定

## セットアップ

### 1. Google Cloud Platformでの設定

1. [Google Cloud Console](https://console.cloud.google.com/)にアクセス
2. 新しいプロジェクトを作成
3. 「APIとサービス」→「認証情報」を選択
4. 「認証情報を作成」→「OAuthクライアントID」を選択
5. アプリケーションの種類として「Chrome拡張機能」を選択
6. 拡張機能のIDを入力（後で更新可能）
7. クライアントIDをコピー
8. `manifest.json`の`oauth2.client_id`を更新

### 2. Calendar APIの有効化

1. Google Cloud Consoleで「APIとサービス」→「ライブラリ」を選択
2. 「Google Calendar API」を検索して有効化

### 3. 拡張機能のインストール

1. Chromeで`chrome://extensions/`を開く
2. 「デベロッパーモード」を有効化
3. 「パッケージ化されていない拡張機能を読み込む」をクリック
4. このディレクトリを選択

## 使い方

1. Google Meetの会議に参加
2. 拡張機能が自動的にカレンダーから終了時刻を取得
3. 残り時間が5分、2分になると自動でアラート表示
4. カレンダー予定がない場合は、拡張機能のアイコンをクリックして手動設定

## ファイル構成

```
meet_alert/
├── manifest.json           # 拡張機能の設定
├── background/
│   ├── service_worker.js  # バックグラウンド処理
│   ├── auth.js           # OAuth認証
│   └── calendar_api.js   # Calendar API通信
├── content/
│   ├── content.js        # Meet画面操作
│   └── alert.css         # アラート表示スタイル
├── popup/
│   ├── popup.html        # ポップアップUI
│   ├── popup.js          # ポップアップロジック
│   └── popup.css         # ポップアップスタイル
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## 注意事項

- この拡張機能は個人利用を想定しています
- Google Workspace管理者によって拡張機能のインストールが制限されている場合があります
- Calendar APIの利用にはユーザーの同意が必要です

