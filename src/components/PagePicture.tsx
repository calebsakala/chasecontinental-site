interface PagePictureProps {
  src: string;
  /** What the picture shows. Left empty when it only sets the mood. */
  alt?: string;
}

/** A page's own picture, under its title and never behind it: a title over a busy photo can't be read. */
const PagePicture = ({ src, alt = "" }: PagePictureProps) => (
  <div className="mx-auto max-w-6xl px-5 pb-12 pt-10 sm:px-8 md:pb-16 md:pt-12">
    <img src={src} alt={alt} className="aspect-[4/3] w-full rounded-window object-cover sm:aspect-[21/9]" />
  </div>
);

export default PagePicture;
