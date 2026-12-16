import { useCallback, useRef } from 'react'

/**
 * Low-friction bot protection for public forms. Visitors see and click nothing.
 * - A hidden honeypot field that people never fill but form-filling bots do.
 * - How long the form was open, so the API can refuse instant robotic submits.
 * The backend (spam_guard.py) also rate-limits by IP and email.
 */
export function useFormGuard() {
  const startedAt = useRef(Date.now())
  const honeypotRef = useRef(null)

  const guardFields = useCallback(() => {
    const fields = {
      omc_hp: honeypotRef.current?.value || '',
      form_elapsed_ms: Math.max(0, Date.now() - startedAt.current),
    }
    return fields
  }, [])

  const resetGuard = useCallback(() => {
    startedAt.current = Date.now()
    if (honeypotRef.current) honeypotRef.current.value = ''
  }, [])

  return { honeypotRef, guardFields, resetGuard }
}

const hiddenStyle = {
  position: 'absolute',
  left: '-10000px',
  top: 'auto',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
}

export function HoneypotField({ inputRef, id }) {
  return (
    <div aria-hidden="true" style={hiddenStyle}>
      <label htmlFor={id}>Leave this field empty</label>
      <input
        ref={inputRef}
        id={id}
        type="text"
        name="omc_hp"
        tabIndex={-1}
        autoComplete="off"
        defaultValue=""
      />
    </div>
  )
}
