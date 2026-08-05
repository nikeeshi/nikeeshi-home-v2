# nikeeshi-home-v2

nikeeshi のホームページ。`npx create-turbo@latest` のテンプレートをベースにした Turborepo モノレポ。

旧サイト（[`nikeeshi/nikeeshi-home`](https://github.com/nikeeshi/nikeeshi-home)）のデプロイが
通らなくなったため、新しいテンプレート上に作り直しているもの。

## 構成

```
apps/
└── web/                    Next.js 16 アプリ（サイト本体）
packages/
├── ui/                     共有 React コンポーネント（現状未使用）
├── eslint-config/          ESLint 設定
└── typescript-config/      tsconfig
```

| ルート                 | 内容                 |
| ---------------------- | -------------------- |
| `/`                    | トップページ         |
| `/gamehelpers/shiren6` | 風来のシレン6 識別帳 |
| `/game/poppingStars`   | Poppin' Stars（没）  |

## 開発

Node.js 20.9 以上、pnpm 9 が必要。

```sh
pnpm install
pnpm dev          # http://localhost:3000
```

```sh
pnpm build        # 全パッケージをビルド
pnpm check-types  # 型チェック
pnpm lint         # ESLint（※現状 warning 22 件で失敗する。docs/migration-report.md 3-3 参照）
pnpm format       # Prettier
```

特定のパッケージだけ動かす場合はフィルタを使う。

```sh
pnpm exec turbo dev --filter=web
pnpm exec turbo build --filter=web
```

## ドキュメント

| ファイル                                               | 内容                                                                           |
| ------------------------------------------------------ | ------------------------------------------------------------------------------ |
| [`docs/migration-report.md`](docs/migration-report.md) | v1 のデプロイが落ちていた原因の調査結果、v2 への移植内容、既知の問題、残タスク |
| [`docs/deploy-proposal.md`](docs/deploy-proposal.md)   | Vercel の設定手順（未適用）と GitHub Actions CI の提案                         |

## デプロイ

**未設定。** Vercel プロジェクトの作成とドメイン設定が必要。
手順は [`docs/deploy-proposal.md`](docs/deploy-proposal.md) を参照。

## Turborepo について

- [Tasks](https://turborepo.com/docs/crafting-your-repository/running-tasks)
- [Caching](https://turborepo.com/docs/crafting-your-repository/caching)
- [Remote Caching](https://turborepo.com/docs/core-concepts/remote-caching)
- [Filtering](https://turborepo.com/docs/crafting-your-repository/running-tasks#using-filters)
- [Configuration Options](https://turborepo.com/docs/reference/configuration)
- [CLI Usage](https://turborepo.com/docs/reference/command-line-reference)
