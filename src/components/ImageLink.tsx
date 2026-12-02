import '../styles/ImageLink.css';

export interface ImageLinkProps {
  icon: string;
  url: string;
  alternativeName: string;
  className?: string;
}

export default function ImageLink({ className, icon, url, alternativeName }: ImageLinkProps) {
  const pathToAsset = `/assets/${icon}`;
  return (
    <div className={className}>
      <a href={url} aria-label={alternativeName}>
        <span className="imageLink" aria-hidden="true" style={{ maskImage: `url(${pathToAsset})` }} />
      </a>
    </div>
  )
}
