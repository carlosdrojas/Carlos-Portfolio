'use client';

import { useState } from 'react';
import Image from 'next/image';
import { projects } from '../../data/projects';
import { Socials } from './Contact';

const photos = [
  ['/profile.jpg', 'At UT Austin'],
  ['/Carlos_image.jpeg', 'Inside the EER'],
  ['/stack-pic-2.jpeg', 'UT club rugby'],
  ['/stack-pic-4.jpg', 'Back at the bench'],
  ['/stack-pic-3.jpg', 'Texas barbecue'],
];

export default function Hero() {
  const [index, setIndex] = useState(0);
  return (
    <section className="ink-hero">
      <div>
        <h1>Hey, I’m Carlos Rojas.</h1>
        <p>
          I’m from Laredo, Texas. I study electrical and computer engineering at <strong>UT Austin</strong>.
        </p>
        <p>
          Last summer I worked on <a href="#amazon">Amazon Photos</a> in Seattle. This fall I built the AWS
          platform for the next version of <a href="#experience">Debatable</a>.
        </p>
        <p>
          Hiring? The{' '}
          {/* Full load on purpose: Work reads ?category= from the URL on mount. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/?category=reports#work">{projects.filter((p) => p.report).length} engineering reports</a> show how I test, debug and
          check my work.
        </p>
        <Socials />
      </div>
      <figure>
        <button
          type="button"
          className="photo-stack"
          aria-label="Show next photo"
          title="Next photo"
          onClick={() => setIndex((index + 1) % photos.length)}
        >
          {[2, 1, 0].map((offset) => {
            const [src, alt] = photos[(index + offset) % photos.length];
            return (
              <Image
                key={src}
                src={src}
                alt={offset ? '' : alt}
                width={520}
                height={520}
                priority={!offset}
              />
            );
          })}
        </button>
        <figcaption aria-live="polite">
          {photos[index][1]} &nbsp; {index + 1} / {photos.length}
        </figcaption>
      </figure>
    </section>
  );
}
