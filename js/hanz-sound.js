const hanzSounds = {
  click: new Audio("./assets/sounds/hanz_click.wav"),
  navigation: new Audio("./assets/sounds/hanz_navigation.wav"),
  confirm: new Audio("./assets/sounds/hanz_confirm.wav")
};

Object.values(hanzSounds).forEach(audio => {
  audio.preload = "auto";
  audio.volume = 1.0;
});

async function hanzPlaySound(name) {
  const audio = hanzSounds[name];
  if (!audio) return false;

  try {
    audio.pause();
    audio.currentTime = 0;
    await audio.play();
    return true;
  } catch (error) {
    console.warn("HANZ audio:", error);
    return false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const button = document.getElementById("hanzTestSoundButton");
  const status = document.getElementById("hanzSoundStatus");

  if (!button || !status) return;

  button.addEventListener("click", async () => {
    button.disabled = true;
    status.textContent = "Status: Menguji tiga file WAV...";

    const results = [];
    for (const name of ["click", "navigation", "confirm"]) {
      results.push(await hanzPlaySound(name));
      await new Promise(resolve => setTimeout(resolve, 350));
    }

    button.disabled = false;
    status.textContent = results.every(Boolean)
      ? "Status: Ketiga suara berhasil diputar."
      : "Status: Ada audio gagal diputar. Periksa volume media Chrome.";
  });
});
