import type { Metadata } from 'next';
import { Pixelify_Sans } from 'next/font/google';
import RoomLab from '../components/lab/RoomLab';

const pixel = Pixelify_Sans({ subsets: ['latin'], variable: '--font-pixel' });

export const metadata: Metadata = {
  title: 'Carlos Rojas | 3D room',
  description: 'A 3D model of my studio in Austin. Click things to see my projects.',
  // Still being built, so keep it out of search results for now.
  robots: { index: false, follow: false },
};

export default function Room() {
  return (
    <main className={pixel.variable}>
      <RoomLab />
    </main>
  );
}
