import { Fragment, useEffect, useRef, useState } from 'react'
import { CONTACT } from '../data/profile'

const IDLE = { label: CONTACT.copy, status: '' }

// For pages where the clipboard API is missing or refused.
function copyByHand(text) {
  const area = document.createElement('textarea')
  area.value = text
  area.style.cssText = 'position:fixed;opacity:0'
  document.body.appendChild(area)
  area.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  area.remove()
  return ok
}

export default function Contact() {
  const [copy, setCopy] = useState(IDLE)
  const address = useRef(null)
  const timer = useRef()

  useEffect(() => () => clearTimeout(timer.current), [])

  function done(ok) {
    setCopy(ok ? { label: CONTACT.copied, status: CONTACT.copiedStatus } : { label: CONTACT.copyFailed, status: CONTACT.copyFailedStatus })
    if (!ok) {
      const range = document.createRange()
      range.selectNodeContents(address.current)
      const selection = getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopy(IDLE), 2500)
  }

  function onCopy(event) {
    const button = event.currentTarget
    const old = () => {
      const ok = copyByHand(CONTACT.email)
      button.focus()
      done(ok)
    }
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(CONTACT.email).then(() => done(true), old)
    else old()
  }

  return (
    <section className="wrap sec contact" id="contact" aria-labelledby="con-h">
      <h2 id="con-h">{CONTACT.heading}</h2>
      <div>
        <p className="say">{CONTACT.say}</p>
        <p className="mail">
          <a ref={address} href={`mailto:${CONTACT.email}`}>
            {CONTACT.email}
          </a>{' '}
          <button className="btn" type="button" id="copy" onClick={onCopy}>
            {copy.label}
          </button>
          <span className="sr" role="status" id="copied">
            {copy.status}
          </span>
        </p>
        <p className="links">
          {CONTACT.links.map((link, i) => (
            <Fragment key={link.href}>
              {i > 0 && ' '}
              <a href={link.href} target="_blank" rel="noopener">
                {link.label}
              </a>
            </Fragment>
          ))}
        </p>
      </div>
    </section>
  )
}
