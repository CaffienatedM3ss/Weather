const forecastModal = document.querySelector("#weather-modal");
const weatherCards = document.querySelectorAll(".weather-card");
const modalTitle = document.querySelector("#modal-title");
const forecastStatus = document.querySelector("#forecast-status");
const forecastList = document.querySelector("#forecast-list");

const locations = [
    {
        name: "Lakeland, FL",
        latitude: 28.0395,
        longitude: -81.9498
    },
    {
        name: "New York, NY",
        latitude: 40.7128,
        longitude: -74.0060
    },
    {
        name: "Seattle, WA",
        latitude: 47.6062,
        longitude: -122.3321
    },
    {
        name: "Denver, CO",
        latitude: 39.7392,
        longitude: -104.9903
    }
];

const baseURL = "https://api.open-meteo.com/v1/forecast";

let forecastRequest = 0;

function getWeatherInfo(code) {
    switch (code) {
        case 0:
        case 1:
            return {
                icon: "sun",
                description: "Clear"
            };

        case 2:
            return {
                icon: "cloud-sun",
                description: "Partly Cloudy"
            };

        case 3:
            return {
                icon: "cloud",
                description: "Cloudy"
            };

        case 45:
        case 48:
            return {
                icon: "cloud-fog",
                description: "Fog"
            };

        case 51:
        case 53:
        case 55:
            return {
                icon: "cloud-drizzle",
                description: "Light Rain"
            };

        case 61:
        case 63:
        case 80:
        case 81:
            return {
                icon: "cloud-rain",
                description: "Rain"
            };

        case 65:
        case 82:
            return {
                icon: "cloud-rain-wind",
                description: "Heavy Rain"
            };

        case 56:
        case 57:
        case 66:
        case 67:
            return {
                icon: "cloud-hail",
                description: "Icy Rain"
            };

        case 71:
        case 73:
        case 75:
        case 77:
        case 85:
        case 86:
            return {
                icon: "cloud-snow",
                description: "Snow"
            };

        case 95:
        case 96:
        case 99:
            return {
                icon: "cloud-lightning",
                description: "Thunderstorm"
            };

        default:
            return {
                icon: "circle-help",
                description: "Unknown"
            };
    }
}

async function getCurrentWeather(location) {
    const url = `${baseURL}?latitude=${location.latitude}` +
        `&longitude=${location.longitude}` +
        `&current=temperature_2m,weather_code` +
        `&temperature_unit=fahrenheit` +
        `&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to retrieve current weather");
    }

    const data = await response.json();

    return data;
}

async function getForecast(location) {
    const url = `${baseURL}?latitude=${location.latitude}` +
        `&longitude=${location.longitude}` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max` +
        `&temperature_unit=fahrenheit` +
        `&wind_speed_unit=mph` +
        `&timezone=auto` +
        `&forecast_days=7`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to retrieve forecast");
    }

    const data = await response.json();

    return data;
}

function loadWeatherCards() {
    weatherCards.forEach(async (card, index) => {
        const location = locations[index];

        const title = card.querySelector(".card-title");
        const subtitle = card.querySelector(".card-subtitle");
        const icon = card.querySelector(".card-icon");

        title.textContent = location.name;
        subtitle.textContent = "Loading weather...";
        card.dataset.location = location.name;

        icon.innerHTML = `
            <i data-lucide="loader-circle"
               class="h-14 w-14 animate-spin"
               aria-hidden="true">
            </i>
        `;

        lucide.createIcons();

        try {
            const data = await getCurrentWeather(location);

            const temperature = Math.round(
                data.current.temperature_2m
            );

            const weatherInfo = getWeatherInfo(
                data.current.weather_code
            );

            subtitle.textContent =
                `${weatherInfo.description} - ${temperature}°F`;

            icon.innerHTML = `
                <i data-lucide="${weatherInfo.icon}"
                   class="h-14 w-14"
                   aria-hidden="true">
                </i>
            `;

        } catch (error) {
            subtitle.textContent = "Weather unavailable";

            icon.innerHTML = `
                <i data-lucide="circle-help"
                   class="h-14 w-14"
                   aria-hidden="true">
                </i>
            `;

            console.error(error);
        }

        lucide.createIcons();
    });
}

function formatDate(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            month: "short",
            day: "numeric"
        }
    );
}

async function loadForecast(location) {
    const requestId = ++forecastRequest;

    modalTitle.textContent = `Forecast for ${location.name}`;

    forecastList.innerHTML = "";

    forecastStatus.textContent = "Loading forecast...";
    forecastStatus.classList.remove("hidden");

    try {
        const data = await getForecast(location);

        if (requestId !== forecastRequest) {
            return;
        }

        const daily = data.daily;

        for (let i = 0; i < daily.time.length; i++) {
            const date = formatDate(daily.time[i]);

            const high = Math.round(
                daily.temperature_2m_max[i]
            );

            const low = Math.round(
                daily.temperature_2m_min[i]
            );

            const wind = Math.round(
                daily.wind_speed_10m_max[i]
            );

            const weatherInfo = getWeatherInfo(
                daily.weather_code[i]
            );

            forecastList.innerHTML += `
                <li class="flex items-center gap-4 py-4">

                    <div class="flex h-14 w-14 shrink-0
                                items-center justify-center
                                rounded-xl bg-sky-50
                                text-sky-600">

                        <i data-lucide="${weatherInfo.icon}"
                           class="h-8 w-8"
                           aria-hidden="true">
                        </i>

                    </div>

                    <div class="flex-1">

                        <p class="font-bold text-slate-900">
                            ${date}
                        </p>

                        <p class="text-sm text-slate-500">
                            ${weatherInfo.description}
                        </p>

                    </div>

                    <div class="text-right">

                        <p class="font-bold">

                            <span class="text-red-600">
                                ${high}°F
                            </span>

                            /

                            <span class="text-sky-600">
                                ${low}°F
                            </span>

                        </p>

                        <p class="flex items-center
                                  justify-end gap-1
                                  text-sm text-slate-500">

                            <i data-lucide="wind"
                               class="h-4 w-4"
                               aria-hidden="true">
                            </i>

                            ${wind} mph

                        </p>

                    </div>

                </li>
            `;
        }

        forecastStatus.classList.add("hidden");

        lucide.createIcons();

    } catch (error) {
        if (requestId !== forecastRequest) {
            return;
        }

        forecastStatus.textContent =
            "Unable to load the weather forecast.";

        console.error(error);
    }
}

// Open the dialog when any card's
// "7-day forecast" button is clicked.
document.querySelectorAll(".card-link").forEach((button, index) => {
    button.addEventListener("click", () => {

        const location = locations[index];

        // Load data into the modal
        loadForecast(location);

        forecastModal.showModal();
    });
});

// The browser also lets users close a native dialog with Escape.
document.querySelector("#close-modal").addEventListener("click", () => {
    forecastModal.close();
});

// Close the dialog when the user clicks outside its box.
forecastModal.addEventListener("click", event => {
    const bounds = forecastModal.getBoundingClientRect();

    const outside = event.clientX < bounds.left ||
                    event.clientX > bounds.right ||
                    event.clientY < bounds.top ||
                    event.clientY > bounds.bottom;

    if (outside) forecastModal.close();
});

// Render the static Lucide icon placeholders as SVGs.
lucide.createIcons();

// Load the current weather when the page opens.
loadWeatherCards();