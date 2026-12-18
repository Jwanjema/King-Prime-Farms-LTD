import SectionHead from "@/components/SectionHead";
import Slideshow from "@/components/Slideshow";
import { galleryItems } from "@/data/site";

export const metadata = { title: "Gallery" };

export default function Gallery() {
  return (
    <>
      <div className="page-hero tex-pine">
        <div className="wrap">
          <div className="eyebrow tag">In the field</div>
          <h1>Gallery</h1>
          <p className="lead">Cattle, sheep and goats, straight from the pens — the operation in pictures.</p>
        </div>
      </div>

      <section>
        <div className="wrap">
          <SectionHead
            eyebrow="Photo & video"
            title="Around the farm"
            sub="Real shots from our pens, unedited. Use the arrows, or pick a frame below."
          />
          <Slideshow items={galleryItems} />
          <div className="gallery-videos">
            <figure>
              <video controls playsInline preload="metadata" aria-label="Around the farm, video one">
                <source src="/videos/gallery/farm-446596.mp4" type="video/mp4" />
                <a href="/videos/gallery/farm-446596.mp4">Watch the farm video</a>
              </video>
              <figcaption>Around the farm</figcaption>
            </figure>
            <figure>
              <video controls playsInline preload="metadata" aria-label="Around the farm, video two">
                <source src="/videos/gallery/farm-446600.mp4" type="video/mp4" />
                <a href="/videos/gallery/farm-446600.mp4">Watch the farm video</a>
              </video>
              <figcaption>Life in the pens</figcaption>
            </figure>
          </div>
        </div>
      </section>
    </>
  );
}
