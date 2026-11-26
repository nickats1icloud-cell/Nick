import { useEffect, useState } from 'react'

/**
 * Πληκτρολόγιο πάνω στο γραφείο. Ακούει τα πραγματικά πλήκτρα (`e.code`) και
 * «πατάει» το αντίστοιχο πλήκτρο — δεν κάνει preventDefault, οπότε η πληκτρολόγηση
 * στη φόρμα της οθόνης δουλεύει κανονικά.
 *
 * Κάθε πλήκτρο: [code, ετικέτα, πλάτος σε μονάδες πλήκτρου].
 */
const ROWS = [
  [['Escape', 'Esc', 1], ['Digit1', '1', 1], ['Digit2', '2', 1], ['Digit3', '3', 1], ['Digit4', '4', 1],
    ['Digit5', '5', 1], ['Digit6', '6', 1], ['Digit7', '7', 1], ['Digit8', '8', 1], ['Digit9', '9', 1],
    ['Digit0', '0', 1], ['Minus', '-', 1], ['Equal', '=', 1], ['Backspace', '⌫', 2]],
  [['Tab', 'Tab', 1.5], ['KeyQ', 'Q', 1], ['KeyW', 'W', 1], ['KeyE', 'E', 1], ['KeyR', 'R', 1],
    ['KeyT', 'T', 1], ['KeyY', 'Y', 1], ['KeyU', 'U', 1], ['KeyI', 'I', 1], ['KeyO', 'O', 1],
    ['KeyP', 'P', 1], ['BracketLeft', '[', 1], ['BracketRight', ']', 1], ['Backslash', '\\', 1.5]],
  [['CapsLock', 'Caps', 1.75], ['KeyA', 'A', 1], ['KeyS', 'S', 1], ['KeyD', 'D', 1], ['KeyF', 'F', 1],
    ['KeyG', 'G', 1], ['KeyH', 'H', 1], ['KeyJ', 'J', 1], ['KeyK', 'K', 1], ['KeyL', 'L', 1],
    ['Semicolon', ';', 1], ['Quote', "'", 1], ['Enter', 'Enter', 2.25]],
  [['ShiftLeft', 'Shift', 2.25], ['KeyZ', 'Z', 1], ['KeyX', 'X', 1], ['KeyC', 'C', 1], ['KeyV', 'V', 1],
    ['KeyB', 'B', 1], ['KeyN', 'N', 1], ['KeyM', 'M', 1], ['Comma', ',', 1], ['Period', '.', 1],
    ['Slash', '/', 1], ['ShiftRight', 'Shift', 2.75]],
  [['ControlLeft', 'Ctrl', 1.5], ['MetaLeft', '◆', 1.25], ['AltLeft', 'Alt', 1.25], ['Space', '', 6.5],
    ['AltRight', 'Alt', 1.25], ['ArrowLeft', '←', 1], ['ArrowDown', '↓', 1], ['ArrowRight', '→', 1],
    ['ControlRight', 'Ctrl', 1]],
]

export default function Keyboard() {
  const [down, setDown] = useState(() => new Set())

  useEffect(() => {
    const press = (e) =>
      setDown((s) => {
        if (s.has(e.code)) return s
        const n = new Set(s)
        n.add(e.code)
        return n
      })
    const release = (e) =>
      setDown((s) => {
        if (!s.has(e.code)) return s
        const n = new Set(s)
        n.delete(e.code)
        return n
      })
    const clear = () => setDown(new Set())
    window.addEventListener('keydown', press)
    window.addEventListener('keyup', release)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', press)
      window.removeEventListener('keyup', release)
      window.removeEventListener('blur', clear)
    }
  }, [])

  return (
    <div className="desk__keyboard" aria-hidden="true">
      <div className="desk__keys">
        {ROWS.map((row, i) => (
          <div key={i} className="desk__krow">
            {row.map(([code, label, w]) => (
              <span
                key={code}
                className={`desk__key${down.has(code) ? ' desk__key--down' : ''}`}
                style={{ flexGrow: w }}
              >
                {label}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
