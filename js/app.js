$(function () {
  "use strict";

  // Coordinate di Lodi, Italia
  var LAT = 45.3143;
  var LON = 9.5034;

  var API_URL =
    "https://api.open-meteo.com/v1/forecast" +
    "?latitude=" + LAT +
    "&longitude=" + LON +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max" +
    "&timezone=Europe%2FRome" +
    "&forecast_days=6";

  // Mappa dei codici meteo WMO -> icona emoji + descrizione in italiano
  var WEATHER_CODES = {
    0: { icon: "☀️", desc: "Cielo sereno" },
    1: { icon: "🌤️", desc: "Prevalentemente sereno" },
    2: { icon: "⛅", desc: "Parzialmente nuvoloso" },
    3: { icon: "☁️", desc: "Nuvoloso" },
    45: { icon: "🌫️", desc: "Nebbia" },
    48: { icon: "🌫️", desc: "Nebbia con brina" },
    51: { icon: "🌦️", desc: "Pioviggine leggera" },
    53: { icon: "🌦️", desc: "Pioviggine moderata" },
    55: { icon: "🌦️", desc: "Pioviggine intensa" },
    61: { icon: "🌧️", desc: "Pioggia debole" },
    63: { icon: "🌧️", desc: "Pioggia moderata" },
    65: { icon: "🌧️", desc: "Pioggia forte" },
    66: { icon: "🌧️", desc: "Pioggia gelata debole" },
    67: { icon: "🌧️", desc: "Pioggia gelata forte" },
    71: { icon: "🌨️", desc: "Neve debole" },
    73: { icon: "🌨️", desc: "Neve moderata" },
    75: { icon: "❄️", desc: "Neve forte" },
    77: { icon: "❄️", desc: "Granelli di neve" },
    80: { icon: "🌦️", desc: "Rovesci deboli" },
    81: { icon: "🌦️", desc: "Rovesci moderati" },
    82: { icon: "⛈️", desc: "Rovesci violenti" },
    85: { icon: "🌨️", desc: "Rovesci di neve deboli" },
    86: { icon: "🌨️", desc: "Rovesci di neve forti" },
    95: { icon: "⛈️", desc: "Temporale" },
    96: { icon: "⛈️", desc: "Temporale con grandine debole" },
    99: { icon: "⛈️", desc: "Temporale con grandine forte" }
  };

  var DAY_NAMES = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];

  var state = {
    unit: "C", // "C" o "F"
    data: null,
    expandedIndex: null
  };

  function weatherInfo(code) {
    return WEATHER_CODES[code] || { icon: "❓", desc: "Condizioni sconosciute" };
  }

  function cToF(celsius) {
    return celsius * 9 / 5 + 32;
  }

  function formatTemp(celsius) {
    var value = state.unit === "C" ? celsius : cToF(celsius);
    return Math.round(value) + "°" + state.unit;
  }

  function formatUpdatedAt() {
    var d = new Date();
    var pad = function (n) { return n < 10 ? "0" + n : n; };
    return "Aggiornato alle " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  }

  function renderCurrent(data) {
    var current = data.current;
    var info = weatherInfo(current.weather_code);

    $("#current-icon").text(info.icon);
    $("#current-temp").text(formatTemp(current.temperature_2m));
    $("#current-desc").text(info.desc);
    $("#feels-like").text(formatTemp(current.apparent_temperature));
    $("#humidity").text(Math.round(current.relative_humidity_2m) + "%");
    $("#wind").text(Math.round(current.wind_speed_10m) + " km/h");
    $("#precipitation").text(current.precipitation.toFixed(1) + " mm");
    $("#updated-at").text(formatUpdatedAt());
  }

  function renderForecast(data) {
    var daily = data.daily;
    var $grid = $("#forecast-grid");
    $grid.empty();

    // Salta il giorno 0 (oggi, già mostrato nella sezione "attuale")
    for (var i = 1; i < daily.time.length; i++) {
      var date = new Date(daily.time[i] + "T00:00:00");
      var dayName = DAY_NAMES[date.getDay()];
      var info = weatherInfo(daily.weather_code[i]);
      var maxT = daily.temperature_2m_max[i];
      var minT = daily.temperature_2m_min[i];
      var precipProb = daily.precipitation_probability_max[i];
      var windMax = daily.wind_speed_10m_max[i];

      var $card = $('<article class="forecast-card"></article>').attr("data-index", i);

      var $top = $(
        '<div class="forecast-card-top">' +
          '<div>' +
            '<div class="forecast-day">' + dayName + '</div>' +
            '<div class="forecast-temps"><span class="max">' + formatTemp(maxT) + '</span> / ' + formatTemp(minT) + '</div>' +
          '</div>' +
          '<div class="forecast-icon">' + info.icon + '</div>' +
        '</div>'
      );

      var $details = $(
        '<div class="forecast-details">' +
          '<div class="forecast-details-grid">' +
            '<div class="detail-item"><span class="detail-label">Condizioni</span><span class="detail-value">' + info.desc + '</span></div>' +
            '<div class="detail-item"><span class="detail-label">Pioggia</span><span class="detail-value">' + Math.round(precipProb) + '%</span></div>' +
            '<div class="detail-item"><span class="detail-label">Vento max</span><span class="detail-value">' + Math.round(windMax) + ' km/h</span></div>' +
          '</div>' +
        '</div>'
      );

      $card.append($top).append($details);
      $grid.append($card);
    }

    if (state.expandedIndex !== null) {
      $grid.find('.forecast-card[data-index="' + state.expandedIndex + '"]').addClass("expanded");
    }
  }

  function render(data) {
    renderCurrent(data);
    renderForecast(data);
  }

  function fetchWeather() {
    $("#refresh-btn").addClass("spinning");
    $("#updated-at").text("Caricamento dati in corso...");

    $.getJSON(API_URL)
      .done(function (data) {
        state.data = data;
        render(data);
      })
      .fail(function () {
        $("#updated-at").text("Errore nel caricamento dei dati meteo");
        $("#current-desc").text("Impossibile contattare il servizio meteo, riprova più tardi.");
      })
      .always(function () {
        setTimeout(function () {
          $("#refresh-btn").removeClass("spinning");
        }, 700);
      });
  }

  // Interattività: toggle unità di misura °C / °F
  $("#unit-c").on("click", function () {
    if (state.unit === "C") return;
    state.unit = "C";
    $("#unit-c").addClass("active");
    $("#unit-f").removeClass("active");
    if (state.data) render(state.data);
  });

  $("#unit-f").on("click", function () {
    if (state.unit === "F") return;
    state.unit = "F";
    $("#unit-f").addClass("active");
    $("#unit-c").removeClass("active");
    if (state.data) render(state.data);
  });

  // Interattività: refresh manuale dei dati
  $("#refresh-btn").on("click", function () {
    fetchWeather();
  });

  // Interattività: espansione dei dettagli forecast al click
  $("#forecast-grid").on("click", ".forecast-card", function () {
    var index = $(this).data("index");
    var isExpanded = $(this).hasClass("expanded");

    $(".forecast-card").removeClass("expanded");

    if (!isExpanded) {
      $(this).addClass("expanded");
      state.expandedIndex = index;
    } else {
      state.expandedIndex = null;
    }
  });

  fetchWeather();

  // Aggiornamento automatico ogni 5 minuti (in linea con la frequenza di
  // aggiornamento dei dati sorgente di Open-Meteo)
  setInterval(fetchWeather, 5 * 60 * 1000);
});
