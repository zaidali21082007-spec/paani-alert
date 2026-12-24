export const KARACHI_COORDS = {
  lat: 24.8607,
  lng: 67.0011,
};

/**
 * Fetch next 24-hour hourly precipitation for the given coordinates (defaults to Karachi)
 * from Open-Meteo and classify the rain/flood-risk alert status.
 */
export async function fetchKarachiRainAlert(
  lat = KARACHI_COORDS.lat,
  lng = KARACHI_COORDS.lng
) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(lat));
  url.searchParams.set('longitude', String(lng));
  url.searchParams.set('hourly', 'precipitation');
  url.searchParams.set('forecast_hours', '24');
  url.searchParams.set('timezone', 'Asia/Karachi');

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`Weather service returned HTTP ${response.status}`);
  }

  const data = await response.json();
  const times = data?.hourly?.time;
  const precipitations = data?.hourly?.precipitation;

  if (!Array.isArray(times) || !Array.isArray(precipitations)) {
    throw new Error('Unexpected response format from Open-Meteo.');
  }

  const next24Hours = precipitations.slice(0, 24).map((mm, idx) => ({
    time: times[idx],
    precipitation: typeof mm === 'number' ? mm : 0,
  }));

  const maxPrecipitation = next24Hours.reduce(
    (max, item) => (item.precipitation > max ? item.precipitation : max),
    0
  );

  let status = 'No significant rain expected.';
  let level = 'clear';

  if (maxPrecipitation > 10) {
    status = 'Heavy rain expected';
    level = 'heavy';
  } else if (maxPrecipitation > 1) {
    status = 'Light rain possible';
    level = 'light';
  }

  return {
    status,
    level,
    maxPrecipitation,
    hourly: next24Hours,
    fetchedAt: new Date().toISOString(),
  };
}
