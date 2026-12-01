import { BrandMonogram } from './BrandLogo';

export function BrandLoadingScreen({
  exiting = false,
}: {
  exiting?: boolean;
}) {
  return (
    <div
      className="vuna-splash"
      data-exiting={exiting ? 'true' : 'false'}
      role="status"
      aria-label="Loading"
    >
      <div className="vuna-splash-glow" />
      <BrandMonogram
        variant="light"
        className="vuna-splash-logo"
      />
    </div>
  );
}
