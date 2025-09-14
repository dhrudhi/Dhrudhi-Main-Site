import Header from '@/components/navigation/Header';
import Hero from '@/components/sections/Hero';
import Apps from '@/components/sections/Apps';
import About from '@/components/sections/About';
import Contact from '@/components/sections/Contact';
import Footer from '@/components/sections/Footer';

export default function Home() {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <div id="hero">
          <Hero />
        </div>
        <div id="apps">
          <Apps />
        </div>
        <div id="about">
          <About />
        </div>
        <div id="contact">
          <Contact />
        </div>
        <Footer />
      </main>
    </>
  );
}
