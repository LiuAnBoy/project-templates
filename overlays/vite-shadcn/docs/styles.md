# 樣式

此專案使用 shadcn/ui（`radix-nova` 風格，Radix primitives 來自 `radix-ui` 套件），建立在 Tailwind CSS 4 之上。Tailwind 4 不需要設定檔，樣式都是 CSS。

## 目前的樣式

- `src/shared/styles/global.css` 依序 `@import 'tailwindcss'`、`'tw-animate-css'` 與 `'shadcn/tailwind.css'`，接著是 `@theme inline` 區塊：它只把 shadcn 的變數（`--background`、`--primary` 等）對應成 Tailwind 的顏色與圓角名稱，讓 `bg-card`、`text-muted-foreground` 這類 class 能用，不宣告任何變數的值，也沒有 `.dark` 區塊。檔案其餘部分是 `color-scheme`、`body` 的 margin、背景、文字顏色與字型，以及首頁置中用的 `.page`。它在根 layout（Next.js 的 `app/layout.tsx`，或 Vite 的 `src/main.tsx`）載入一次。
- Tailwind 透過根目錄的 `postcss.config.mjs` 以 `@tailwindcss/postcss` 執行，Next.js 與 Vite 都一樣。
- `src/shared/styles/theme.ts` 是全站樣式的唯一來源：`palette`（primary、danger、background、surface、text、textSecondary、border、borderStrong）、`radius`、`fontFamily`，以及 `cssVariables`。`cssVariables` 把這些值對應到 shadcn 的變數（`--background`、`--foreground`、`--card`、`--popover`、`--primary`、`--secondary`、`--muted`、`--accent`、`--destructive`、`--border`、`--input`、`--ring`、`--radius` 與各自的 `-foreground`）以及 `--theme-font-family`。要改設計值就改這裡，不要在 `global.css` 或元件裡重新宣告。
- `src/shared/providers/ThemeVariables.tsx` 把 `cssVariables` 以未分層的 `:root` 規則放進頁面；`global.css` 與元件讀這些變數。沒有最上層的 `src/styles/`。
- 同一個檔案也放 toast 的位置（`top-right`）、同時顯示的數量（3）與停留時間（4000 毫秒）。
- `src/shared/utils/cn.ts` 是組 class 字串的唯一入口，規則見 `rules/ui.md`。
- 色彩對比：`text` 與 `textSecondary` 在 `background`、`surface` 上都在 4.5:1 以上；`ring`（焦點環）與 `borderStrong`（表單欄位邊框）在 3:1 以上；`border` 只有 1.23:1，只當裝飾分隔線，不能是輸入框唯一的邊界。數值在 `rules/ui.md` 的 Accessibility 一節。

## 驗證

`tests/e2e/home.spec.ts` 檢查首頁標題的粗細（Card 元件給的 `font-medium`，500）、字級（Tailwind 的 `text-2xl`，24px）、顏色（`--card-foreground`，由 `palette.text` 對應而來），以及卡片背景（`bg-card`，由 `palette.surface` 經 `@theme inline` 對應而來）。移除 `global.css` 的 Tailwind 匯入、`@theme inline` 區塊或 `postcss.config.mjs` 其中一項，測試就會失敗。
