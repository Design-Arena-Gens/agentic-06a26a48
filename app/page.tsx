'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'

const ARABIC_TEXT = [
  '?????? ??????? ???????????? ??????????',
  '???? ??????? ??????? ????????',
  '?????? ????????',
  '??????? ????????',
  '???? ????? ???????????? ???????????',
  '??????? ?????????? ??? ??????? ????????',
  '???? ?????????? ??????????',
]

export default function Page() {
  const [supported, setSupported] = useState<boolean>(false)
  const [speaking, setSpeaking] = useState<boolean>(false)
  const [paused, setPaused] = useState<boolean>(false)
  const [voiceReady, setVoiceReady] = useState<boolean>(false)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
  const arabicVoiceRef = useRef<SpeechSynthesisVoice | null>(null)

  const fullText = useMemo(() => ARABIC_TEXT.join('\n'), [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const has = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
    setSupported(has)
    if (!has) return

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices()
      // Prefer Arabic voices, then Farsi, else any voice that claims ar-*
      const preferred = voices.find(v => /^ar(-|$)/i.test(v.lang))
        || voices.find(v => /^fa(-|$)/i.test(v.lang))
        || voices.find(v => /Arabic/i.test(v.name))
        || null
      arabicVoiceRef.current = preferred ?? null
      setVoiceReady(true)
    }

    loadVoices()
    if (typeof window !== 'undefined') {
      window.speechSynthesis.onvoiceschanged = loadVoices
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = null
      }
    }
  }, [])

  const handleSpeak = () => {
    if (!supported) return
    // Stop any ongoing speech
    window.speechSynthesis.cancel()

    const u = new SpeechSynthesisUtterance(fullText)
    u.lang = arabicVoiceRef.current?.lang || 'ar-SA'
    if (arabicVoiceRef.current) u.voice = arabicVoiceRef.current
    u.rate = 0.95
    u.pitch = 1
    u.onstart = () => { setSpeaking(true); setPaused(false) }
    u.onend = () => { setSpeaking(false); setPaused(false); utteranceRef.current = null }
    u.onerror = () => { setSpeaking(false); setPaused(false); utteranceRef.current = null }

    utteranceRef.current = u
    window.speechSynthesis.speak(u)
  }

  const handlePause = () => {
    if (!supported) return
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause()
      setPaused(true)
    }
  }

  const handleResume = () => {
    if (!supported) return
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume()
      setPaused(false)
    }
  }

  const handleStop = () => {
    if (!supported) return
    window.speechSynthesis.cancel()
    setSpeaking(false)
    setPaused(false)
  }

  return (
    <div className="container">
      <div className="card">
        <h1>???? ?????</h1>
        <div className="subtitle">????? ?????? ?? ?????? (???? ???? ?? ????)</div>

        {!supported && (
          <div className="alert">?????? ??? ?? ????? ??? ?? ????? ???????? ???????.</div>
        )}
        {supported && !voiceReady && (
          <div className="subtitle">?? ??? ???????? ??????</div>
        )}

        <blockquote className="quran" dir="rtl" lang="ar">
          {ARABIC_TEXT.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </blockquote>

        <div className="buttons">
          <button onClick={handleSpeak} disabled={!supported}>???</button>
          <button className="secondary" onClick={handlePause} disabled={!supported || !speaking || paused}>???</button>
          <button className="secondary" onClick={handleResume} disabled={!supported || !paused}>?????</button>
          <button className="secondary" onClick={handleStop} disabled={!supported || !speaking}>????</button>
        </div>

        <footer>
          ??? ???? ???? ?? ?????? ??? ????? ?????? ????? ????? ???? ??? ?????? ????.
        </footer>
      </div>
    </div>
  )
}
