import { Card, CardHeader, CardTitle } from '@/shared/components/ui/card';

/**
 * The home page: the one screen this template ships, rendered with shadcn's
 * `Card`. `CardTitle` is a `div`, so the role and level make it the page's one
 * `h1`; `text-2xl` is a Tailwind utility.
 */
export function HomePage() {
  return (
    <main className="page">
      <Card>
        <CardHeader>
          <CardTitle role="heading" aria-level={1} className="text-2xl">
            Welcome
          </CardTitle>
        </CardHeader>
      </Card>
    </main>
  );
}
