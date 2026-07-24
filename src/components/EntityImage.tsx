import type { ImageReference } from "../domain/common";

interface EntityImageProps {
  image: ImageReference;
}

export function EntityImage({ image }: EntityImageProps) {
  const source = image.localPath ?? image.remoteUrl;

  if (!source) {
    return (
      <div className="entity-image placeholder" role="img" aria-label={image.alt}>
        ◇
      </div>
    );
  }

  return <img className="entity-image" src={source} alt={image.alt} />;
}
