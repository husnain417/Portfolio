import { useEffect, useRef } from 'react'
import runDiagram from '../lib/diagramRun'

const Box = ({ kind, box, children }) => (
  <div className={box.own ? `${kind} own` : kind}>
    {children}
    <b>{box.title}</b>
    <span>{box.text}</span>
  </div>
)

export default function Diagram({ label, nodes, side, loop }) {
  const dia = useRef(null)
  const again = useRef(null)
  useEffect(() => runDiagram(dia.current, again.current), [])
  return (
    <>
      <div className="dia" role="img" aria-label={label} ref={dia}>
        {nodes.map((node) => (
          <Box key={node.title} kind="node" box={node} />
        ))}
        {side && <Box kind="side" box={side} />}
        {loop && (
          <Box kind="loop" box={loop}>
            <i />
          </Box>
        )}
      </div>
      <button type="button" className="btn sm again" ref={again}>
        Replay the path
      </button>
    </>
  )
}
