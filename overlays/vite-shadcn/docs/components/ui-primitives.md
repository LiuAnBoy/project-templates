# shadcn 元件

`src/shared/components/ui/` 放 shadcn CLI（`pnpm exec shadcn add <name>`）產生的元件。檔案複製進專案後就是專案自己的程式碼，所以這三個元件共用這一頁，不各自一頁；在 `src/shared/components/` 組合出來的元件才各自有文件頁。`components.json` 記錄風格（`radix-nova`）與路徑別名。

## 目前的元件

| 元件                                                                                            | 檔案         | 用途                                                                              |
| ----------------------------------------------------------------------------------------------- | ------------ | --------------------------------------------------------------------------------- |
| `Button`                                                                                        | `button.tsx` | 按鈕，`variant`（default、outline、secondary、ghost、destructive、link）與 `size` |
| `Card`、`CardHeader`、`CardTitle`、`CardDescription`、`CardAction`、`CardContent`、`CardFooter` | `card.tsx`   | 卡片容器與它的區塊                                                                |
| `Toaster`                                                                                       | `sonner.tsx` | sonner 的通知容器，由 `UiProvider` 掛載一次，固定淺色主題                         |

## 用法

```tsx
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';

function Example() {
  return (
    <Card>
      <CardHeader>
        <CardTitle role="heading" aria-level={2}>
          標題
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Button variant="outline">動作</Button>
        <Button size="icon" aria-label="關閉">
          <XIcon aria-hidden="true" />
        </Button>
      </CardContent>
    </Card>
  );
}
```

## 與 CLI 原始輸出的差異

這些差異都是 `rules/ui.md` 的規則：

- 檔案用專案的 prettier 格式化（單引號、分號）。
- 每個匯出的元件有 JSDoc。
- `button.tsx` 不匯出 `buttonVariants`，讓檔案只匯出元件，符合 `react-refresh/only-export-components`。
- `sonner.tsx` 固定 `theme="light"`，不匯入 `next-themes`。

## 注意事項

- `CardTitle` 渲染的是 `div`；它當作頁面或區塊標題時要加 `role="heading"` 與 `aria-level`，一個頁面只有一個 level 1。
- 只有圖示的 `Button` 要有 `aria-label`，圖示本身加 `aria-hidden`。
- 要改顏色、圓角或字型，改 `src/shared/styles/theme.ts`，不要在元件裡寫色碼。
- 新增元件前先讀 `rules/ui.md`，新增後再回頭確認上面的差異規則都還成立。
