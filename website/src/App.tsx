import { useEffect, useState } from 'react'
import { Navbar } from './components/Navbar'
import { HeroSection } from './components/HeroSection'
import { InteractivePlayground } from './components/InteractivePlayground'
import { GameplaySection } from './components/GameplaySection'
import { DownloadSection } from './components/DownloadSection'
import { Footer } from './components/Footer'
import { ShareCardSection } from './components/ShareCardSection'

function scrollToSection(sectionId: string) {
  const el = document.getElementById(sectionId)
  if (!el) return
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block: 'start',
  })
}

export default function App() {
  const [cardPlant, setCardPlant] = useState('example-jade')
  useEffect(() => {
    if (window.location.hash === '#share-card') {
      document.getElementById('share-card')?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])
  return (
    <div className="bg-paper-canvas min-h-screen text-[#1A2B23] selection:bg-[#1E3F32] selection:text-[#FCF9F2]">
      <Navbar onScrollTo={scrollToSection} />
      <main id="main-content">
        <HeroSection onScrollTo={scrollToSection} />
        <InteractivePlayground onMakeCard={plant => setCardPlant('example-' + plant)} />
        <GameplaySection />
        <ShareCardSection selected={cardPlant} onSelect={setCardPlant} />
        <DownloadSection />
      </main>
      <Footer onScrollTo={scrollToSection} />
    </div>
  )
}
