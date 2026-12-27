<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Coin Flip | JavaScript Lab by Ajoy Das</title>
  <meta name="description" content="Flip a virtual coin and track heads vs tails statistics in real time.">
  <meta name="keywords" content="coin flip, heads or tails, javascript coin toss">
  <meta name="author" content="Ajoy Das">
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="#1e40af">
  <link rel="canonical" href="https://codewithajoydas.in/projects/14-coin-flip/index.htm">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Coin Flip | JavaScript Lab">
  <meta property="og:description" content="Flip a virtual coin and track heads vs tails statistics in real time.">
  <meta property="og:url" content="https://codewithajoydas.in/projects/14-coin-flip/index.htm">
  <meta property="og:site_name" content="Codewithajoydas">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="Coin Flip | JavaScript Lab">
  <meta name="twitter:description" content="Flip a virtual coin and track heads vs tails statistics in real time.">
  <meta name="twitter:creator" content="@codewithajoydas">
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main class="card">
    <h1>Coin Toss</h1>
    <div id="coin" aria-live="polite">?</div>
    <p id="stats">Heads: 0 · Tails: 0</p>
    <div class="row">
      <button id="flip" type="button">Flip Coin</button>
      <button id="reset" type="button" class="alt">Reset</button>
    </div>
  </main>
  <script src="script.js"></script>
</body>
</html>
