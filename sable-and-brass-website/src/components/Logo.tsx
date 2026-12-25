import { business } from '../config';
import { getMonogram } from '../lib/brand';

type LogoProps = {
  onClick?: () => void;
  large?: boolean;
};

export function Logo({ onClick, large = false }: LogoProps) {
  const nameParts = business.name.split('&');
  const hasAmpersand = nameParts.length > 1;
  const firstPart = nameParts[0].trim();
  const lastPart = nameParts.slice(1).join('&').trim();

  return (
    <a
      href="#home"
      className={`logo ${large ? 'logo--large' : ''}`.trim()}
      aria-label={`${business.fullName} — back to top`}
      onClick={onClick}
    >
      <span className="logo__mark" aria-hidden="true">
        <span className="logo__mark-inner">{getMonogram(business.name)}</span>
      </span>
      <span className="logo__type">
        <span className="logo__name">
          {hasAmpersand ? (
            <>
              {firstPart} <em>&amp;</em> {lastPart}
            </>
          ) : (
            business.name
          )}
        </span>
        <span className="logo__sub">{business.descriptor}</span>
      </span>
    </a>
  );
}
