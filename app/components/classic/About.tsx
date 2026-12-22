import Image from 'next/image';

export default function About() {
  return (
    <section id="about">
      <h2>After class</h2>
      <p>
        I played center for UT club rugby, usually in the 12 or 13 jersey. Lately I’ve been learning guitar
        and running a homelab. If I’m still up soldering at 2 a.m., there’s probably a white Monster on the
        desk and <em>Eternal Atake</em> on repeat.
      </p>
      <div className="photo-strip">
        <Image src="/stack-pic-2.jpeg" alt="UT club rugby" width={450} height={350} />
        <Image src="/stack-pic-4.jpg" alt="Breadboard and laptop" width={450} height={350} />
        <Image src="/stack-pic-3.jpg" alt="Texas barbecue" width={450} height={350} />
      </div>
    </section>
  );
}
