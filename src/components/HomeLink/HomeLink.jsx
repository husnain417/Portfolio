import React from 'react'
import '../../styles/HomeLink.css'

const HomeLink = () => {
  const handleScrollToTop = (e) => {
    e.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <a href="#" className="home-link" onClick={handleScrollToTop}>
      Home
    </a>
  )
}

export default HomeLink
