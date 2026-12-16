export interface WeatherResult {
  tempC: number;
  label: string;
}

const WEATHER_CODE_LABELS: Record<number, string> = {
  0: "Ensoleillé",
  1: "Peu nuageux",
  2: "Variable",
  3: "Couvert",
  45: "Brouillard",
  48: "Brouillard",
  51: "Bruine",
  61: "Pluie légère",
  63: "Pluie",
  80: "Averses",
  95: "Orage",
};

export async function fetchDestinationWeather(destination: string): Promise<WeatherResult | null> {
  if (!destination.trim()) return null;
  const query = destination.split(",")[0].trim();

  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=fr&format=json`
    );
    if (!geoRes.ok) return null;
    const geoData = await geoRes.json();
    const loc = geoData?.results?.[0];
    if (!loc) return null;

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,weather_code&timezone=auto`
    );
    if (!weatherRes.ok) return null;
    const weatherData = await weatherRes.json();
    const temp = weatherData?.current?.temperature_2m;
    const code = weatherData?.current?.weather_code;
    if (typeof temp !== "number") return null;

    return {
      tempC: Math.round(temp),
      label: WEATHER_CODE_LABELS[code] || "Clair",
    };
  } catch {
    return null;
  }
}
