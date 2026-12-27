<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Countdown Timer | JavaScript Lab by Ajoy Das</title>
  <meta name="description" content="Set any number of seconds and run a clean high-contrast countdown timer.">
  <meta name="keywords" content="countdown timer, javascript timer, seconds countdown">
  <meta name="author" content="Ajoy Das">
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="#1e40af">
  <link rel="canonical" href="https://codewithajoydas.in/projects/20-countdown-timer/index.htm">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Countdown Timer | JavaScript Lab">
  <meta property="og:description" content="Set any number of seconds and run a clean high-contrast countdown timer.">
  <meta property="og:url" content="https://codewithajoydas.in/projects/20-countdown-timer/index.htm">
  <meta property="og:site_name" content="Codewithajoydas">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="Countdown Timer | JavaScript Lab">
  <meta name="twitter:description" content="Set any number of seconds and run a clean high-contrast countdown timer.">
  <meta name="twitter:creator" content="@codewithajoydas">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main class="box">
    <h1>Countdown</h1>
    <div id="display" aria-live="polite">00:60</div>
    <div class="row">
      <input id="secs" type="number" min="1" value="60" aria-label="Seconds">
      <button id="start" type="button">Start</button>
      <button id="stop" type="button" class="alt">Stop</button>
    </div>
  </main>
  <script src="script.js"></script>
</body>
</html>
