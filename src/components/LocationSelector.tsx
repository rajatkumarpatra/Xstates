import { useEffect, useState } from 'react'

const API_BASE = 'https://location-selector.labs.crio.do'

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal })
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export function LocationSelector() {
  const [countries, setCountries] = useState<string[]>([])
  const [states, setStates] = useState<string[]>([])
  const [cities, setCities] = useState<string[]>([])

  const [country, setCountry] = useState('')
  const [state, setState] = useState('')
  const [city, setCity] = useState('')

  const [countriesLoading, setCountriesLoading] = useState(true)
  const [statesLoading, setStatesLoading] = useState(false)
  const [citiesLoading, setCitiesLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const ac = new AbortController()
    setCountriesLoading(true)
    setError(null)
    fetchJson<string[]>(`${API_BASE}/countries`, ac.signal)
      .then(setCountries)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setError('Could not load countries.')
      })
      .finally(() => setCountriesLoading(false))
    return () => ac.abort()
  }, [])

  useEffect(() => {
    if (!country) {
      setStates([])
      setState('')
      setCities([])
      setCity('')
      return
    }

    setState('')
    setCity('')
    setCities([])

    const ac = new AbortController()
    setStatesLoading(true)
    setError(null)
    const url = `${API_BASE}/country=${encodeURIComponent(country)}/states`
    fetchJson<string[]>(url, ac.signal)
      .then(setStates)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setStates([])
        setError('Could not load states.')
      })
      .finally(() => setStatesLoading(false))

    return () => ac.abort()
  }, [country])

  useEffect(() => {
    if (!country || !state) {
      setCities([])
      setCity('')
      return
    }

    setCity('')
    const ac = new AbortController()
    setCitiesLoading(true)
    setError(null)
    const url = `${API_BASE}/country=${encodeURIComponent(country)}/state=${encodeURIComponent(state)}/cities`
    fetchJson<string[]>(url, ac.signal)
      .then(setCities)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setCities([])
        setError('Could not load cities.')
      })
      .finally(() => setCitiesLoading(false))

    return () => ac.abort()
  }, [country, state])

  const stateSelectDisabled = !country || countriesLoading || statesLoading
  const citySelectDisabled = !country || !state || statesLoading || citiesLoading

  const selectionComplete = Boolean(country && state && city)

  return (
    <div className="location-selector">
      <h1 className="location-selector__title">Select Location</h1>

      <div className="location-selector__row">
        <label className="location-selector__label" htmlFor="select-country">
          Select Country
        </label>
        <select
          id="select-country"
          className="location-selector__select"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          disabled={countriesLoading}
        >
          <option value="">Select Country</option>
          {countries.map((countryName) => (
            <option key={countryName} value={countryName}>
              {countryName}
            </option>
          ))}
        </select>
      </div>

      <div className="location-selector__row">
        <label className="location-selector__label" htmlFor="select-state">
          Select State
        </label>
        <select
          id="select-state"
          className="location-selector__select"
          value={state}
          onChange={(e) => setState(e.target.value)}
          disabled={stateSelectDisabled}
        >
          <option value="">Select State</option>
          {states.map((stateName) => (
            <option key={stateName} value={stateName}>
              {stateName}
            </option>
          ))}
        </select>
      </div>

      <div className="location-selector__row">
        <label className="location-selector__label" htmlFor="select-city">
          Select City
        </label>
        <select
          id="select-city"
          className="location-selector__select"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          disabled={citySelectDisabled}
        >
          <option value="">Select City</option>
          {cities.map((cityName) => (
            <option key={cityName} value={cityName}>
              {cityName}
            </option>
          ))}
        </select>
      </div>

      {error ? <p className="location-selector__error">{error}</p> : null}

      {selectionComplete ? (
        <p className="location-selector__result">
          You selected {city}, {state}, {country}
        </p>
      ) : null}
    </div>
  )
}
