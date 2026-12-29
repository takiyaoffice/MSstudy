# SC-401 MASTER

Microsoft SC-401(Administering Information Security in Microsoft 365)の学習用PWAです。無料・ログイン不要・オフライン対応で、学習データは端末内だけに保存します。Microsoftの公式アプリではありません。

## 使い方

```bash
npm install
npm run dev        # 開発サーバー
npm run validate   # 問題データの検査
npm run build      # 型チェックと本番ビルド(dist/)
npm run preview    # 本番ビルドの確認
```

`dist/` をHTTPSの静的ホスティングに置き、iPhoneのSafariで開いて「共有 → ホーム画面に追加」を選ぶと、アプリのように使えます。

## 構成

| 場所 | 内容 |
| --- | --- |
| `src/data/exam.ts` | 出題分野・配分・模擬試験の問題数と制限時間 |
| `src/data/questions/` | 分野ごとの問題データ |
| `src/data/cases.ts` | ケーススタディの本文 |
| `src/data/refs.ts` | Microsoft Learnの参照先と確認日 |
| `src/lib/` | 出題・採点・保存・集計 |
| `src/screens/` | 各画面 |

試験ガイドが変わったら `exam.ts` を、製品仕様が変わったら該当する問題と `refs.ts` の確認日を更新します。問題IDは学習履歴のキーなので、公開後は変更・再利用しないでください。

問題は公式の学習目標と公開ドキュメントに基づくオリジナルで、実際の試験問題は含みません。
