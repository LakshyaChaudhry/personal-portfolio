import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { cableCar, STREET } from '@/components/art/cableCar'
import LandmarkPage from '@/components/site/LandmarkPage'
import { experienceRows } from '@/data/projects'
import { Ride } from '@/lib/ride'

const roles = experienceRows.flatMap(({ id, home }) => (home === undefined ? [] : [{ id, ...home }]))
/** Newest first. The last stop, at the foot of the hill, is everything before these roles. */
const stops = [...roles.map((role) => role.title), 'Projects and earlier roles']
const last = stops.length - 1

const layout = {
  '--middle': `${STREET.middle * 100}%`,
  '--short-middle': `${STREET.shortMiddle * 100}%`,
  '--gap': `${STREET.gap * 100}vw`,
  '--rise': `${STREET.gap * STREET.slope * 100}vw`,
  '--stops': stops.length,
} as CSSProperties
const at = (index: number) => ({ '--stop': index }) as CSSProperties

const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** A pause this long means a new swipe. A long swipe moves on once per `SWIPE_MS`. */
const SWIPE_PAUSE_MS = 150
const SWIPE_MS = 900
const SWIPE_PX = 40

/** The climb plays the first time Work is opened, once per page load. */
let climbed = false

export default function WorkPage() {
  const listRef = useRef<HTMLOListElement>(null)
  const routeRef = useRef<HTMLElement>(null)
  // Coming back from the projects page, the car is still at that stop.
  const back = useLocation().state?.from === 'projects'
  const [{ ride, rider, scene }] = useState(() => {
    const ride = new Ride(last, !climbed && !prefersStill(), back ? last : 0)
    const rider = {
      get place() {
        return ride.place
      },
      redraw: () => {},
    }
    return { ride, rider, scene: cableCar(rider) }
  })
  const [stop, setStop] = useState(ride.stop)
  const wake = useRef(() => {})

  // Moves the car and the list together, and rests once they arrive.
  useEffect(() => {
    climbed = true
    let frame = 0
    let before: number | null = null
    const show = () => {
      listRef.current?.style.setProperty('--place', ride.place.toFixed(4))
      setStop(ride.stop)
    }
    const move = (now: number) => {
      ride.advance(prefersStill() ? Infinity : Math.min(60, before === null ? 16 : now - before))
      before = now
      show()
      if (ride.resting) {
        frame = 0
        before = null
        rider.redraw()
      } else frame = requestAnimationFrame(move)
    }
    wake.current = () => {
      if (frame === 0) frame = requestAnimationFrame(move)
    }
    show()
    wake.current()
    return () => cancelAnimationFrame(frame)
  }, [ride, rider])

  const goTo = useCallback(
    (index: number) => {
      ride.goTo(index)
      setStop(ride.stop)
      wake.current()
    },
    [ride],
  )

  useEffect(() => {
    // Any input ends the first climb. A click on a stop has already ended it by going there.
    const skip = () => {
      if (!ride.climbing) return false
      ride.skip()
      setStop(ride.stop)
      return true
    }
    const onKey = (event: KeyboardEvent) => {
      if (skip() || event.altKey || event.metaKey || event.ctrlKey) return
      if (event.key === 'ArrowLeft') goTo(ride.stop + 1)
      else if (event.key === 'ArrowRight') goTo(ride.stop - 1)
    }
    let lastWheel = -Infinity
    let movedAt = -Infinity
    const onWheel = (event: WheelEvent) => {
      const paused = event.timeStamp - lastWheel > SWIPE_PAUSE_MS
      lastWheel = event.timeStamp
      if (skip()) {
        movedAt = event.timeStamp
        return
      }
      const page = document.documentElement
      const push = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? -event.deltaX : event.deltaY
      // Where the page itself scrolls, leave the wheel to it.
      if (event.ctrlKey || page.scrollHeight > page.clientHeight + 1 || Math.abs(push) < 4) return
      if (!paused && event.timeStamp - movedAt < SWIPE_MS) return
      movedAt = event.timeStamp
      goTo(ride.stop + Math.sign(push))
    }
    // Sideways swipes, for tablets. Where the roles are a plain list there is nothing to swipe.
    let touch: Touch | null = null
    const onTouchStart = (event: TouchEvent) => {
      touch = event.touches.length === 1 ? event.touches[0] : null
    }
    const onTouchEnd = (event: TouchEvent) => {
      if (touch === null || routeRef.current?.offsetParent === null) return
      const [x, y] = [event.changedTouches[0].clientX - touch.clientX, event.changedTouches[0].clientY - touch.clientY]
      if (Math.abs(x) > SWIPE_PX && Math.abs(x) > Math.abs(y) * 1.5) goTo(ride.stop + Math.sign(x))
    }
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('click', skip)
    window.addEventListener('touchmove', skip, { passive: true })
    window.addEventListener('keydown', onKey)
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('click', skip)
      window.removeEventListener('touchmove', skip)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('wheel', onWheel)
    }
  }, [ride, goTo])

  return (
    <LandmarkPage name="work" title="Work" scene={scene}>
      <ol ref={listRef} style={layout}>
        {roles.map((role, i) => (
          <li key={role.id} data-entry data-here={i === stop || undefined} style={at(i)}>
            <h2>
              {i === stop && role.href ? (
                <a href={role.href}>{role.title}</a>
              ) : (
                <button type="button" onClick={() => goTo(i)}>
                  {role.title}
                </button>
              )}
            </h2>
            <p>{role.role}</p>
            {role.note && <p className="note">{role.note}</p>}
            <p>
              <time>{role.period}</time>
            </p>
          </li>
        ))}
        <li data-entry data-here={stop === last || undefined} style={at(last)}>
          <h2>
            <Link to="/projects">{stops[last]}</Link>
          </h2>
        </li>
      </ol>
      {/* Every stop at a glance, oldest on the left like the street. */}
      <nav ref={routeRef} className="route" aria-label="Stops" style={{ ...layout, '--stop': stop } as CSSProperties}>
        {stops.map((_, i) => {
          const index = last - i
          return (
            <button key={index} type="button" aria-current={index === stop || undefined} onClick={() => goTo(index)}>
              <span>{index === last ? 'Projects' : stops[index]}</span>
            </button>
          )
        })}
      </nav>
    </LandmarkPage>
  )
}
