import Link from 'next/link';

export function Socials() {
  return (
    <div className="ink-socials">
      <a href="mailto:rojasdamiancarlos@gmail.com">Email</a>
      <a href="https://github.com/carlosdrojas">GitHub</a>
      <a href="https://www.linkedin.com/in/carlos-d-rojas/">LinkedIn</a>
    </div>
  );
}

export default function Contact() {
  return (
    <footer id="contact" className="ink-row">
      <Socials />
      <div className="ink-socials">
        <Link href="/room" prefetch={false}>3D room</Link>
        <a href="#home">Back to top</a>
      </div>
    </footer>
  );
}
