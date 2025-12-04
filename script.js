const API_KEY = 'b2ee379070c275a3713f7218284b819b';
const CURRENT_WEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';

const cityInput = document.getElementById('cityInput');
const weatherButton = document.getElementById('weatherBtn');
const resultsDiv = document.getElementById('results');

weatherButton.addEventListener('click', getWeather);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        getWeather();
    }
});

window.addEventListener('load', () => {
    cityInput.value = 'Szczecin';
    getWeather();
});

function getWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        console.log('No city entered');
        return;
    }

    console.log('Fetching weather for:', city);
    resultsDiv.style.display = 'none';

    getCurrentWeather(city);
    getForecast(city);
}

function getCurrentWeather(city) {
    const xmlRequest = new XMLHttpRequest();
    const url = `${CURRENT_WEATHER_URL}?q=${city}&appid=${API_KEY}&units=metric`;

    xmlRequest.open('GET', url, true);

    xmlRequest.onload = function() {
        console.log('Received response from server:', xmlRequest.status);
        if (xmlRequest.status === 200) {
            const data = JSON.parse(xmlRequest.responseText);
            console.log('Current weather data:', data);
            displayCurrentWeather(data);
        } else {
            console.error('Error fetching current weather');
        }
    };

    console.log('Sending XMLHttpRequest to:', url);
    xmlRequest.send();
}

function getForecast(city) {
    const url = `${FORECAST_URL}?q=${city}&appid=${API_KEY}&units=metric`;

    console.log('Sending Fetch request to:', url);
    fetch(url).then(response => {
            console.log('Received response from server:', response.status);
            if (!response.ok) {
                throw new Error('Error fetching forecast');
            }
            return response.json();
        }).then(data => {
            console.log('Forecast data:', data);
            displayForecast(data);
        }).catch(() => {
            console.error('Error fetching forecast');
        });
}

function displayCurrentWeather(data) {
    const icon = data.weather[0].icon;
    const city = data.name;
    const country = data.sys.country;
    const temp = Math.round(data.main.temp);
    const description = data.weather[0].description;
    const humidity = data.main.humidity;
    const windSpeed = data.wind.speed;

    document.getElementById('current-icon').src = `https://openweathermap.org/img/wn/${icon}@4x.png`;
    document.getElementById('current-icon').alt = description;
    document.getElementById('current-city').textContent = city + ', ' + country;
    document.getElementById('current-temp').textContent = temp + ' °C';
    document.getElementById('current-desc').textContent = description;
    document.getElementById('current-humidity').textContent = humidity + '%';
    document.getElementById('current-wind').textContent = windSpeed + ' m/s';

    resultsDiv.style.display = 'block';
}

function displayForecast(data) {
    const forecastList = document.getElementById('forecast-list');
    forecastList.innerHTML = '';

    const maxItems = 24;

    for (let i = 0; i < data.list.length && i < maxItems; i++) {
        const item = data.list[i];
        const timestamp = item.dt * 1000;
        const date = new Date(timestamp);
        const day = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        const time = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        const icon = item.weather[0].icon;
        const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;
        const temp = Math.round(item.main.temp);
        const description = item.weather[0].description;

        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        forecastItem.innerHTML = `
            <div class="forecast-date">${day}</div>
            <div class="forecast-time">${time}</div>
            <img src="${iconUrl}" alt="${description}" class="forecast-icon">
            <div class="forecast-temp">${temp} °C</div>
            <div class="forecast-desc">${description}</div>
        `;

        forecastList.appendChild(forecastItem);
    }
}

