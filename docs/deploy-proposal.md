# デプロイ設定 提案書

作成日: 2026-08-05

この提案書は **未適用** です。Vercel プロジェクトの作成・ドメイン設定は
nikeeshi 本人の操作が必要なため、手順と推奨値だけをまとめています。

前提として、この構成で `pnpm install --frozen-lockfile` → `pnpm build` が
Linux 上で通ることは確認済みです（`docs/migration-report.md` の 4 章）。

---

## 1. Vercel プロジェクトの設定

### 1-1. 構成の前提

このリポジトリは Turborepo の pnpm workspace です。

```
nikeeshi-home-v2/
├── pnpm-workspace.yaml
├── turbo.json
├── apps/web/          ← デプロイ対象の Next.js アプリ
└── packages/
    ├── ui/            ← apps/web から workspace:* で参照
    ├── eslint-config/
    └── typescript-config/
```

`apps/web` は `packages/*` を `workspace:*` で参照しているので、
**`apps/web` だけを切り出してビルドすることはできません。** リポジトリ全体が必要です。

### 1-2. 推奨設定

Vercel の Project Settings → General で以下を設定します。

| 項目             | 設定値                   | 補足                                                                                                                                       |
| ---------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Framework Preset | **Next.js**              |                                                                                                                                            |
| Root Directory   | **`apps/web`**           | 設定時に表示される **「Include files outside of the Root Directory」を ON** にすること。OFF だと `packages/*` が参照できずビルドが落ちます |
| Build Command    | 空欄（自動検出に任せる） | Root Directory を `apps/web` にすると Vercel が Turborepo を検出し `turbo run build --filter=web...` 相当を実行します                      |
| Install Command  | 空欄（自動検出に任せる） | `pnpm-lock.yaml` があるので pnpm が自動選択され、`--frozen-lockfile` 付きで実行されます                                                    |
| Output Directory | 空欄                     | Next.js プリセットが `.next` を認識します                                                                                                  |
| Node.js Version  | **22.x**                 | Next 16 は 20.9.0 以上が必須。ルート `package.json` の `engines.node` も `>=20.9.0` に修正済み                                             |

### 1-3. うまくいかない場合の代替設定

Root Directory の自動検出で問題が出たら、Root Directory を**リポジトリルート（空欄）**にして
以下を明示指定する方法もあります。

| 項目             | 設定値                              |
| ---------------- | ----------------------------------- |
| Root Directory   | 空欄（リポジトリルート）            |
| Build Command    | `pnpm turbo run build --filter=web` |
| Install Command  | `pnpm install --frozen-lockfile`    |
| Output Directory | `apps/web/.next`                    |

こちらのほうが挙動が読みやすい反面、Vercel の Next.js 最適化（ISR やイメージ最適化の自動配線）が
効きにくいことがあります。まずは 1-2 を試すことを推奨します。

### 1-4. ビルドのスキップ設定（任意）

Project Settings → Git → **Ignored Build Step** に以下を入れると、
`apps/web` とその依存パッケージに変更が無いコミットではビルドをスキップできます。

```sh
npx turbo-ignore
```

今は `apps/web` 1 つだけなので効果は薄いですが、アプリが増えたら有効です。

### 1-5. `@vercel/analytics` について

`apps/web/app/gamehelpers/shiren6/page.tsx` が `@vercel/analytics/react` の `<Analytics />` を
描画しています。Vercel にデプロイすると `/_vercel/insights/script.js` が自動で配信されるため、
**追加設定は不要**です。

ローカルや Vercel 以外の環境では、このスクリプトが 404 になりコンソールにエラーが出ますが、
ページの動作には影響しません。Vercel ダッシュボードの Analytics タブから有効化すると
実際に計測が始まります。

### 1-6. ドメイン

v1 (`nikeeshi-home`) とは別リポジトリなので、**Vercel 上も別プロジェクトになり、
デフォルトでは別ドメイン**が割り当てられます。

- v1 と同じカスタムドメインを使いたい場合は、**v1 プロジェクトからドメインを外してから**
  v2 プロジェクトに付け替える必要があります（同一ドメインを 2 プロジェクトに同時割当はできません）
- 切り替え前に v2 のプレビュー URL で全ページの動作確認をしてから付け替えるのが安全です
- v1 を残しつつ試すなら、`v2.<ドメイン>` のようなサブドメインを先に当てる方法もあります

---

## 2. GitHub Actions の CI 提案（未適用）

**現在このリポジトリに `.github/` はありません。** 追加しない方針とのことなので、
必要になったときにそのまま置けるファイルを以下に用意します。

v1 で「push すると落ちる」原因の切り分けに時間がかかった背景には、
**ローカル (Windows) と本番 (Linux) の差分を早期に検出する仕組みが無かった**ことがあります。
CI を入れる最大の利点は、大文字小文字ミスマッチのような OS 依存の破綻を push 時点で捕まえられることです。

### 2-1. 提案するワークフロー

`.github/workflows/ci.yml` として保存すれば動きます。

```yaml
name: CI

on:
  push:
    branches: ["**"]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: pnpm

      - name: Install
        run: pnpm install --frozen-lockfile

      - name: Type check
        run: pnpm check-types

      - name: Build
        run: pnpm build

      # lint は現状 warning 22 件で落ちるため、解消するまでコメントアウト
      # 詳細は docs/migration-report.md の 3-3 を参照
      # - name: Lint
      #   run: pnpm lint
```

### 2-2. 導入する場合の注意

- **`ubuntu-latest` で回すこと。** Windows ランナーだと大文字小文字ミスマッチを検出できず、
  CI を入れる意味が半減します
- `pnpm install --frozen-lockfile` にすること。`pnpm install` だと lockfile が勝手に更新され、
  「CI では通るがローカルでは落ちる」という逆の事故が起きます
- **lint は当面外しておく**のが現実的です。有効にすると warning 22 件で即赤になります
  （`docs/migration-report.md` 3-3 参照）
- Vercel の GitHub 連携によるビルドとは**別物**として両方走ります。重複が気になる場合は、
  CI 側を `pull_request` のみに絞ると回数を減らせます

### 2-3. 大文字小文字問題を CI 無しで防ぐ方法（おまけ）

Git 側の設定でも部分的に防げます。ローカル (Windows) で以下を設定すると、
大文字小文字だけが違うファイルの追加を Git が拒否するようになります。

```sh
git config core.ignorecase false
```

ただし既存リポジトリで後から設定すると既存ファイルの扱いが変わるため、
**新規クローン時に設定するのが安全**です。CI のほうが確実なので、あくまで補助として。

---

## 3. デプロイまでのチェックリスト

- [ ] このブランチ (`dev-claude-migrate-shiren6-poppingstars`) をレビューする
- [ ] `main` にマージする
- [ ] Vercel で新規プロジェクトを作成し、`nikeeshi/nikeeshi-home-v2` を連携する
- [ ] 1-2 の設定を入れる（特に Root Directory と「Include files outside of the Root Directory」）
- [ ] Node.js Version を 22.x にする
- [ ] 初回デプロイを実行し、プレビュー URL で 3 ルートを確認する
  - [ ] `/`
  - [ ] `/gamehelpers/shiren6`（発見済みアイテムの登録 → リロードで localStorage が復元されるか）
  - [ ] `/game/poppingStars`（canvas に星が落ちてくるか）
- [ ] ドメインを決める（1-6）
- [ ] Vercel Analytics を有効化する（任意）
