// Opt-in local QA panel: ?audit=1. Excluded from production bundles.
import axe from 'axe-core'
const panel = document.createElement('aside')
panel.setAttribute('aria-label', 'Development accessibility checks')
panel.style.cssText = 'position:fixed;bottom:12px;right:12px;z-index:1000;padding:12px;background:#fffaf0;color:#253e33;border:2px solid #526252;max-width:min(420px,calc(100vw - 24px));font:12px monospace'
const run = document.createElement('button')
run.textContent = 'Run accessibility check'
run.style.cssText = 'padding:10px;background:#253e33;color:#fffaf0;min-height:44px'
const output = document.createElement('pre')
output.id = 'a11y-report'
output.style.cssText = 'max-height:240px;overflow:auto;white-space:pre-wrap'
run.onclick = async () => {
  output.textContent = 'Running…'
  panel.style.visibility = 'hidden'
  const results = await axe.run(document.getElementById('root'), { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21aa','wcag22aa'] } })
  panel.style.visibility = 'visible'
  output.textContent = JSON.stringify({ violations: results.violations.map(v => ({ id:v.id, help:v.help, nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary})) })), incomplete:results.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})) }, null, 2)
}
panel.append(run, output)
document.body.append(panel)
