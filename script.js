const apiKey = "3f97d235c2904a98991121806261406";

const cityInput = document.getElementById("cityInput");
const suggestions = document.getElementById("suggestions");

let selectedIndex = -1;
let cities = [];

cityInput.addEventListener("input", async () => {

    const query = cityInput.value.trim();

    if(query.length < 2){
        suggestions.innerHTML = "";
        return;
    }

    const response = await fetch(
        `https://api.weatherapi.com/v1/search.json?key=${apiKey}&q=${query}`
    );

    cities = await response.json();

    renderSuggestions();
});

cityInput.addEventListener("keydown", (e) => {

    const items =
        document.querySelectorAll(".suggestion-item");

    if(!items.length) return;

    if(e.key === "ArrowDown"){
        e.preventDefault();

        selectedIndex =
            Math.min(selectedIndex + 1, items.length - 1);

        updateSelection(items);
    }

    if(e.key === "ArrowUp"){
        e.preventDefault();

        selectedIndex =
            Math.max(selectedIndex - 1, 0);

        updateSelection(items);
    }

    if(e.key === "Enter"){

        if(selectedIndex >= 0){

            cityInput.value =
                items[selectedIndex].dataset.city;

            suggestions.innerHTML = "";
        }

        getWeather();
    }
});

function renderSuggestions(){

    suggestions.innerHTML = "";

    selectedIndex = -1;

    cities.forEach(city => {

        const div =
            document.createElement("div");

        div.classList.add("suggestion-item");

        div.dataset.city = city.name;

        div.innerText =
            `${city.name}, ${city.region}, ${city.country}`;

        div.onclick = () => {

            cityInput.value = city.name;

            suggestions.innerHTML = "";
        };

        suggestions.appendChild(div);
    });
}

function updateSelection(items){

    items.forEach(item =>
        item.classList.remove("selected")
    );

    items[selectedIndex].classList.add("selected");

    items[selectedIndex].scrollIntoView({
        block:"nearest"
    });
}

async function getWeather(){

    const city = cityInput.value.trim();

    if(!city){
        alert("Enter a city");
        return;
    }

    fetchWeather(city);
}

function getCurrentLocation(){

    if(!navigator.geolocation){

        alert("Geolocation not supported");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position)=>{

            const lat =
                position.coords.latitude;

            const lon =
                position.coords.longitude;

            fetchWeather(`${lat},${lon}`);
        },
        ()=>{
            alert("Unable to get location");
        }
    );
}

async function fetchWeather(query){

    try{

        document.getElementById(
            "weatherResult"
        ).innerHTML =
            "<p style='text-align:center'>Loading...</p>";

        const response = await fetch(
            `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${query}&aqi=yes`
        );

        const data = await response.json();

        if(data.error){

            document.getElementById(
                "weatherResult"
            ).innerHTML =
                `<p>${data.error.message}</p>`;

            return;
        }

        displayWeather(data);

    }catch(err){

        document.getElementById(
            "weatherResult"
        ).innerHTML =
            "<p>Unable to fetch weather.</p>";
    }
}

function displayWeather(data){

    document.getElementById(
        "weatherResult"
    ).innerHTML = `

    <div class="weather-card">

        <h2>
            ${data.location.name},
            ${data.location.country}
        </h2>

        <img
            src="https:${data.current.condition.icon}"
            alt="weather icon"
        >

        <div class="temp">
            ${data.current.temp_c}°C
        </div>

        <p>
            ${data.current.condition.text}
        </p>

        <div class="weather-info">

            <p>
                💧 Humidity:
                ${data.current.humidity}%
            </p>

            <p>
                🌬 Wind:
                ${data.current.wind_kph} km/h
            </p>

            <p>
                🌡 Feels Like:
                ${data.current.feelslike_c}°C
            </p>

            <p>
                🕒 Local Time:
                ${data.location.localtime}
            </p>

        </div>

    </div>
    `;
}