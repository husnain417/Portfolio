import SkipLink from './components/SkipLink'
import Header from './components/Header'
import Home from './components/Home'
import Cases from './components/Cases'
import Footer from './components/Footer'
import useNavigation from './hooks/useNavigation'

export default function App() {
  useNavigation()
  return (
    <>
      <SkipLink />
      <Header />
      <Home />
      <Cases />
      <Footer />
    </>
  )
}
