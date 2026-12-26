import type { Page } from '../pages';

export function ComingNext({ page }: { page: Page }) {
  return (
    <section className="coming">
      <h1>{page.label}</h1>
      <p>{page.text} It is not ready yet.</p>
      <a href="#/">Back to the photos</a>
    </section>
  );
}
