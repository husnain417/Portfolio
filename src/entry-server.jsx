import React from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { CASES } from './data/cases'

export const caseIds = CASES.map((page) => page.id)

export const render = () =>
  renderToString(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
