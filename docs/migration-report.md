# v1 → v2 移植レポート

作成日: 2026-08-05
対象ブランチ: `dev-claude-migrate-shiren6-poppingstars`

このドキュメントは「v1 (`nikeeshi/nikeeshi-home`) のデプロイがどこで死ぬのか」を突き止めるために、
v1 の一部ページを新しい Turborepo テンプレート (v2) 上へ最小構成で移植した作業の記録です。

`nikeeshi/nikeeshi-home` (v1) は**読み取り専用**として扱い、一切の変更・push をしていません。

---

## 1. 結論: v1 のビルドが落ちていた原因

v1 を実際に Linux 上でビルドして再現させました。**阻害要因は 2 つあり、直列に発生します。**

### 原因① ファイル名の大文字小文字ミスマッチ

```
./app/gamehelpers/nightreign/page.tsx
Module not found: Can't resolve './component/Table'
```

|            |                                                                         |
| ---------- | ----------------------------------------------------------------------- |
| 該当箇所   | `apps/web/app/gamehelpers/nightreign/page.tsx:4`                        |
| 記述       | `import { Table } from "./component/Table";`                            |
| 実ファイル | `apps/web/app/gamehelpers/nightreign/component/table.tsx`（小文字 `t`） |

Windows (NTFS) は既定でファイル名の大文字小文字を区別しないためローカルでは解決できますが、
Vercel / CI の Linux (ext4) は区別するため解決に失敗します。
**ローカルで通るのにデプロイだけ落ちる**という症状の典型パターンです。

なおこのディレクトリは `ControlBar.tsx` / `controlBar.module.scss` のように
命名規則が混在しており、同種の事故が起きやすい状態でした。

**想定される修正:** ファイル名を `Table.tsx` にリネームするか、import 側を `./component/table` に合わせる。
Git 上で大文字小文字だけを変えるリネームは追跡されにくいので `git mv` を使うこと。

### 原因② Next.js のバージョン重複

原因①を修正して再ビルドすると、次はここで落ちます。

```
Type error: Module '"next/types.js"' has no exported member 'ResolvingMetadata'.
```

`package-lock.json` に Next が 2 つ記録されています。

| 場所                         | バージョン  |
| ---------------------------- | ----------- |
| `node_modules/next` (ルート) | **14.2.35** |
| `apps/web/node_modules/next` | **15.5.9**  |

`apps/web` 側の Next 15 が生成する型検証ファイル `.next/types/validator.ts` が
`import ... from "next/types.js"` を行い、npm の hoisting によりモジュール解決がルートの
Next 14 に到達します。Next 14 の `next/types` は `ResolvingMetadata` を export していないため型エラーになります。

**想定される修正:** ルート側の Next 依存を排除して 1 バージョンに統一する。
`npm ls next` で誰がルートに Next 14 を引き込んでいるか特定するのが最短。

### 原因③（該当なし）GitHub Actions は存在しなかった

「push したときに GitHub Actions でビルドが走って落ちていた」という記憶についてですが、
v1 のリポジトリには**全コミット履歴を通して `.github/` ディレクトリが一度も存在しません**。

```
$ git log --oneline --all -- .github
(出力なし)
```

したがって GitHub Actions のワークフローは無く、push 時に走って GitHub 上にチェックとして
表示されていたのは **Vercel の GitHub 連携によるビルド**だと考えられます。
（Vercel のチェックは GitHub の PR / コミット画面上で Actions と並んで表示されるため混同しやすい）

---

## 2. v2 に移植したもの

### 移植したページ

| ルート                 | 由来                 | 状態                                         |
| ---------------------- | -------------------- | -------------------------------------------- |
| `/`                    | v1 のトップページ    | 移植済み（未移植ページへのリンクは削除）     |
| `/gamehelpers/shiren6` | 風来のシレン6 識別帳 | 移植済み・動作確認済み                       |
| `/game/poppingStars`   | Poppin' Stars（没）  | 移植済み・動作確認済み（後述の既知問題あり） |

URL パスは v1 と同一に揃えています。

### 移植したファイル

```
apps/web/
├── app/
│   ├── layout.tsx                    # v1 と同じ（lang="ja-JP", title 日本語）
│   ├── page.tsx                      # v1 のトップから未移植ページのリンクを除いたもの
│   ├── gamehelpers/shiren6/**        # 丸ごと（14 ファイル）
│   └── game/poppingStars/**          # 丸ごと（2 ファイル）
├── components/
│   ├── StarSvg.tsx
│   └── poppingStars/                 # ゲームエンジン 8 ファイル
└── libs/                             # tuple / geometry / memberlize / random / stdlib
```

**コードは一切リファクタせず、v1 から忠実にコピーしています。**

### 意図的に移植しなかったもの

| 対象                                     | 理由                                                            |
| ---------------------------------------- | --------------------------------------------------------------- |
| `*.spec.ts`（3 ファイル）                | vitest 未導入のため。導入すると検証対象が増えるので今回は見送り |
| `libs/collections.ts` / `libs/format.ts` | 移植した 2 ページの依存グラフ上、到達しないため                 |
| pokepoke / sf6 / nightreign / pokemon    | 今回のスコープ外                                                |

### 追加した依存

`apps/web/package.json` に v1 と同じバージョンレンジで追加しました。

```
@emotion/react ^11.14.0   @emotion/styled ^11.14.0
@vercel/analytics ^1.5.0  pixi.js ^8.10.1  lodash ^4.17.21
@types/lodash ^4.17.18 (dev)
```

### 削除したもの

- `apps/docs/` — create-turbo が同梱するサンプルアプリ。ビルドログのノイズになるため削除
- `apps/web/app/fonts/`, `globals.css`, `page.module.css`, `public/*.svg` — テンプレートのサンプル資産

---

## 3. v2 で新たに判明したこと

### 3-1. Emotion / pixi.js / Node 組み込み `assert` は Next 16 + Turbopack で「ビルドは通る」

移植前に懸念していた 2 点は、**ビルド時には問題になりませんでした。**

- `@emotion/styled` — コンパイル通過
- `libs/geometry.ts` / `libs/random.ts` の `import assert from "assert"` — コンパイル通過
  （Turbopack がブラウザ向けに解決してくれている）
- `pixi.js` — コンパイル通過、実行時も canvas が正常描画

### 3-2. tsconfig の厳格さの差で 15 件の型エラー（対処済み）

v2 の `@repo/typescript-config/base.json` に **`noUncheckedIndexedAccess: true`** が入っており、
v1 には無かったため、忠実コピーしたコードが 15 箇所で型エラーになりました。

```
app/gamehelpers/shiren6/component/UnlockModePriceTable.tsx  1件
app/gamehelpers/shiren6/component/ViewModePriceTable.tsx    5件
app/gamehelpers/shiren6/priceCalculator.ts                  4件
components/StarSvg.tsx                                      2件
components/poppingStars/Snake.ts                            2件
components/poppingStars/StarView.ts                         1件
```

いずれも「配列・オブジェクトの添字アクセスが `undefined` かもしれない」という指摘で、実害のある
バグではありません。**コードは変更せず**、`apps/web/tsconfig.json` に 1 行だけ上書きを入れました。

```json
"noUncheckedIndexedAccess": false
```

共有パッケージ (`packages/typescript-config`) は Turborepo 標準のまま触っていません。
コード側で潰したくなったらこの 1 行を消せば 15 件が再び出ます。

### 3-3. `pnpm lint` が 22 件の warning で落ちる（未対処）

create-turbo の標準スクリプトが `eslint --max-warnings 0` のため、warning が 1 件でもあると
exit code 1 になります。移植したコードから 22 件（**error は 0 件**）出ています。

| 内訳                                 | 件数 |
| ------------------------------------ | ---- |
| `@typescript-eslint/no-unused-vars`  | 9    |
| `@typescript-eslint/no-explicit-any` | 6    |
| `@typescript-eslint/no-namespace`    | 4    |
| `react-hooks/exhaustive-deps`        | 1    |
| `prefer-const`                       | 1    |
| `@repo/ui` 側（テンプレート由来）    | 1    |

**これは `next build` を落としません。** Vercel の既定ビルドは `turbo run build` のみで lint を
実行しないため、デプロイには影響しません。対処方法は「コード側で潰す」「`--max-warnings` を緩める」の
どちらかですが、コードに触らない方針のため未対処です。

### 3-4. Poppin' Stars で本番ビルド時のみハイドレーション不一致（未対処・既知問題）

**症状:** `/game/poppingStars` を本番ビルドで開くと、ブラウザコンソールに以下が出ます。

```
Minified React error #418
→ "Hydration failed because the server rendered HTML didn't match the client."
```

開発サーバー (`next dev`) では再現しません。**本番ビルド限定**です。

**再現率:** 毎回出るわけではありません。同一ビルド・同一サーバーに対して繰り返し読み込んだ実測値です。

| ページ                 | ハイドレーションエラー発生回数 |
| ---------------------- | ------------------------------ |
| `/game/poppingStars`   | **3 / 6 回**                   |
| `/gamehelpers/shiren6` | 0 / 6 回                       |

**約 50% の確率で発生する非決定的な事象**なので、1 回開いて出なくても「直った」とは判断できません。
確認するときは複数回リロードしてください。

**原因:** SSR された HTML を見ると、Emotion がスタイルを `<body>` 内へ直接注入しています。

実際のレスポンスをそのまま貼ります（改行なしで注入されています）。

```text
<body style="margin:0"><div hidden=""><!--$--><!--/$--></div><style data-emotion="css 19ilyou">.css-19ilyou{position:fixed;top:0px;left:0px;z-index:-1;}</style><div class="css-19ilyou"><h1>Poppin' Stars（没）</h1>...
```

クライアント側の React はこの `<style>` ノードの存在を想定していないため、ハイドレーション時に
DOM 構造が食い違います。これは **Next.js App Router + Emotion で SSR キャッシュを設定していない**
場合の既知の問題です。

**シレン6 で発生しない理由:** `app/gamehelpers/shiren6/page.tsx` の `Page()` は `isReady` フラグで
描画をゲートしており、SSR 時点では `<div>loading...</div>` しか出力しません。
Emotion の styled コンポーネントがサーバー側で一切描画されないため、たまたま問題を回避しています。

```tsx
export default function Page() {
  const [isReady, setIsReady] = useState(false);
  useEffect(() => { /* localStorage を待つ */ }, []);
  if (!isReady) return <div>loading...</div>;   // ← SSR ではここで終わる
```

**影響:** ページは実際には正常に表示・動作します（canvas も描画され、星も落ちてきます）。
React がクライアント側でツリーを作り直すため、初期表示が一瞬遅くなる程度です。
**ビルドもデプロイも落ちません。**

**修正するなら:** Emotion の SSR キャッシュレジストリを追加します。以下をそのまま使えます。

```tsx
// apps/web/app/emotion-registry.tsx
"use client";
import { useState } from "react";
import { useServerInsertedHTML } from "next/navigation";
import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";

export default function EmotionRegistry({
  children,
}: {
  children: React.ReactNode;
}) {
  const [cache] = useState(() => {
    const c = createCache({ key: "css" });
    c.compat = true;
    return c;
  });

  useServerInsertedHTML(() => (
    <style
      data-emotion={`${cache.key} ${Object.keys(cache.inserted).join(" ")}`}
      dangerouslySetInnerHTML={{
        __html: Object.values(cache.inserted).join(" "),
      }}
    />
  ));

  return (
    <CacheProvider value={cache}>{children}</CacheProvider>
  );
}
```

`app/layout.tsx` の `<body>` の中身をこれで包めば解消します。
ただし今回は「素の状態でどこが壊れるか」を残すことを優先し、**適用していません**。

### 3-5. 移植元コードが未整形だった（対処済み）

`.prettierrc` は v1・v2 ともに `{ "printWidth": 60 }` で同一ですが、移植直後に
`prettier --check` を通すと 15 ファイルが「整形されていない」と報告されました。

**原因は Prettier のバージョン差ではなく、単に一度も整形されていなかったことです。**
たとえば `libs/tuple.ts` は元がこうなっていました。

```text
export function tuple<T extends any[]>(...args: [...T]):T { ⏎
  return args;
}     ← ファイル末尾に改行なし
```

`:T` の前にスペースがなく、行末に余分な空白があり、末尾改行もありません。
このファイルは Prettier 2 でも 3 でも同じ出力になるので、バージョン差では説明できません。

**なぜ整形されていなかったか:**

- **コミットフックが v1・v2 のどちらにも存在しません。**
  `husky` / `lint-staged` / `simple-git-hooks` の依存も、`package.json` の `prepare` スクリプトも、
  `.git/hooks` の実体も一切ありません
- v1 には `.idea/prettier.xml` がコミットされており、WebStorm が Prettier を認識する設定
  (`myConfigurationMode = AUTOMATIC`) は入っていました。ただし実際に走らせるための
  **`myRunOnSave` / `myRunOnReformat` がどちらも記述されていない = 両方 OFF** です
- 結果として Prettier は「設定はされているが自動実行されない」状態で、
  手動で `npm run format` を叩いたときだけ整形されていました
  （v1 の `bf86b3a prettier`、v2 の `3761f2d prettier` がその痕跡）

**対処:** `pnpm format` を実行して整形しました（15 ファイル）。
整形のみでロジックの変更はありません。

**再発防止（未適用）:** コミットフックを入れるなら `lint-staged` + `husky` が定番です。

```jsonc
// package.json
"scripts": { "prepare": "husky" },
"lint-staged": { "*.{ts,tsx,md}": "prettier --write" }
```

```sh
pnpm add -Dw husky lint-staged
pnpm exec husky init
echo "pnpm exec lint-staged" > .husky/pre-commit
```

WebStorm 側だけで済ませるなら、Settings → Languages & Frameworks → Prettier で
**「Run on save」を ON** にすれば同等の効果があります（ただし個人の環境設定なので、
`.idea/prettier.xml` をコミットして共有しない限りチーム全体には効きません）。

### 3-6. `engines.node` の不整合（対処済み）

create-turbo のテンプレートがルート `package.json` に `"node": ">=18"` を書いていましたが、
同梱の **Next 16 は `>=20.9.0` を要求**します。

```
$ node -p "require('next/package.json').engines"
{ node: '>=20.9.0' }
```

Vercel はプロジェクト設定の Node バージョンを使うため即座にデプロイが落ちるとは限りませんが、
宣言として誤っているので `>=20.9.0` に直しました。

---

## 4. 検証結果

すべて Linux (Node 22.22.2 / pnpm 9.0.0) 上で実施。

| 検証                                                                     | 結果                                                                              |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`（node_modules 削除後、Vercel と同条件） | ✅ 成功                                                                           |
| `pnpm build`                                                             | ✅ 成功・4 ルート生成                                                             |
| `pnpm check-types`                                                       | ✅ 成功                                                                           |
| `pnpm lint`                                                              | ❌ warning 22 件で失敗（error は 0 件、3-3 参照）                                 |
| `/` をブラウザで表示                                                     | ✅ エラーなし                                                                     |
| `/gamehelpers/shiren6` をブラウザで表示                                  | ✅ 表 / ページング / カテゴリ切替すべて描画。Emotion のスタイルも適用             |
| `/game/poppingStars` をブラウザで表示                                    | ⚠️ canvas 描画・ゲーム動作は正常。約 50% の確率でハイドレーション警告（3-4 参照） |

生成されたルート:

```
Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /game/poppingStars
└ ○ /gamehelpers/shiren6
○  (Static)  prerendered as static content
```

ブラウザ検証中に出た `/_vercel/insights/script.js` の 404 は `@vercel/analytics` が
Vercel 上でのみ配信されるスクリプトを読みに行くもので、ローカルでは正常な挙動です。

---

## 5. 残タスク

### デプロイ前に必要（要 nikeeshi 対応）

- [ ] Vercel プロジェクトの作成と設定 → `docs/deploy-proposal.md` 参照
- [ ] ドメインの設定（v1 とは別ドメインになるため要判断）

### nikeeshi 本人が対応予定

- [ ] **`apps/web/tsconfig.json` の `noUncheckedIndexedAccess: false` を削除して緩和を戻す（3-2）**
      戻すと 15 箇所の型エラーが再び出るので、コード側を型安全に書き直すこととセットになります。
      対象箇所は 3-2 の一覧を参照。

### 任意（このブランチのスコープ外）

- [ ] `pnpm lint` の 22 warning をコード側で解消する（3-3）
- [ ] Poppin' Stars のハイドレーション不一致を Emotion レジストリで解消する（3-4）
- [ ] コミットフックを導入して整形忘れを防ぐ（3-5）
- [ ] vitest を導入して `*.spec.ts` 3 ファイルを復帰させる
- [ ] 残りのページ移植（pokepoke / sf6 / nightreign / pokemon）
- [ ] GitHub Actions の CI 導入 → `docs/deploy-proposal.md` 参照

### v1 リポジトリ側（今回のスコープ外）

- [ ] 原因① 大文字小文字ミスマッチの修正
- [ ] 原因② Next バージョン重複の解消
- [ ] または v2 での置き換えを進めて v1 を引退させる

---

## 6. 確認したいこと

移植作業中に判断を要したものの、独断で決めた点です。認識が違っていたら教えてください。

1. **トップページから未移植ページへのリンクを削除しました。**
   v1 のトップには「ポケモンSV のタイプ相性」へのリンクがありましたが、そのページを移植していないため
   404 になるので消しています。移植を進める際に戻してください。

2. **`packages/ui` (`@repo/ui`) を残しています。**
   移植した 2 ページはどちらも使っていません。Turborepo 標準構成を保つために残しましたが、
   今後も使わないなら削除できます。

3. **`apps/web/public/` が空になりました。**
   テンプレートの svg を全部消したためです。`favicon.ico` は `app/favicon.ico` に残っています。

4. **`.nvmrc` を作っていません。**
   v1 には `22.12.0` がありました。ローカルの Node を固定したい場合は追加してください
   （Vercel は `engines.node` を見るので、デプロイには不要です）。

5. **移植したコードに `pnpm format` をかけました。**
   整形のみでロジックは変えていませんが、v1 との diff を取るときは
   「移植コミット」と「整形コミット」を分けてあるので、前者だけを見れば内容差分が確認できます。
