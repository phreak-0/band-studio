<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/banner-dark.png">
    <img src="images/banner-light.png" alt="Band Studio: watch faces and a full companion app for Xiaomi and Amazfit watches" width="100%">
  </picture>
</p>

<p align="center">
  <a href="../../releases/latest"><img src="images/download.png" alt="Download for Android" width="230"></a><br>
  <sub>Version 12.2 · Android 10 or later</sub>
</p>

<table>
  <tr>
    <td width="25%"><img src="images/phone-home.png" alt="Home screen with steps, sleep, heart rate and blood oxygen"></td>
    <td width="25%"><img src="images/phone-history.png" alt="Steps for one day, with a calendar of the month"></td>
    <td width="25%"><img src="images/phone-face.png" alt="The Saturn face, previewed live before installing"></td>
    <td width="25%"><img src="images/phone-workouts.png" alt="Workouts list with distance and time"></td>
  </tr>
  <tr>
    <td align="center"><b>Your day</b></td>
    <td align="center"><b>Your history</b></td>
    <td align="center"><b>Live previews</b></td>
    <td align="center"><b>Workouts</b></td>
  </tr>
</table>

## Features

- **Watch faces:** more than 120 on the Smart Band 9 Pro, sent over Bluetooth without Mi Fitness. You can also make your own.
- **Several watches:** switch between them, each with its own data.
- **Updates:** the app looks for new versions by itself and installs them when you tap Update. It can also update Xiaomi watches that connect like the Smart Band 9 Pro, which is experimental and not tried on a real watch yet.
- **Widgets:** steps, heart rate, sleep, battery and more on your home screen, in light, dark or glass. On Xiaomi and Samsung phones the glass asks the home screen to blur your wallpaper, which is new and still needs testing.
- **Health:** steps, sleep, heart rate, blood oxygen, stress and standing, with a calendar of every saved day.
- **Workouts:** run, walk, ride or hike, with a map of your route.
- **On your wrist:** notifications, calls, music, weather in °C or °F, and Find my phone.

Music control is for Xiaomi watches only. Older and cheaper models get still faces and no games.

<img src="images/faces.png" alt="Twelve watch faces, including Saturn, Black Hole, Earth, Neon Sign, Lazy Cat and Pixel Pet" width="100%">

<img src="images/widgets.png" alt="Two home screens with Band Studio widgets in blurred glass" width="100%">

## Supported watches

<img src="images/watches.png" alt="Faces on a Smart Band 10, Smart Band 9 Pro, Redmi Watch 5, Amazfit GTR 4 and Amazfit Bip 6" width="100%">

**Tested on a real watch:** Smart Band 9 Pro and Redmi Watch 5 Active

**Known problem:** on the Redmi Watch 5, faces from version 11.4 and older install but stay black ([#1](../../issues/1)). Version 11.5 builds them in another way, but nobody has tried it on a real one yet

Every other model has only been checked in a simulator, so please [report](../../issues) how yours works.

<details>
<summary><b>Not tested yet</b></summary>

**Xiaomi and Redmi:** Smart Band 7, 7 Pro, 8, 8 Pro, 9, 10, 10 Pro and 11 · Redmi Smart Band Pro · Redmi Watch 4, 5 Lite and 6 · Watch S3, S4 and S5

**Amazfit:** Active, Active Edge, Active 2, Active 2 Square, Active Max and Active 3 Premium · Balance and Balance 2 · Band 7 · Bip 5, Bip 5 Unity, Bip 6 and Bip Max · Cheetah, Cheetah Square and Cheetah Pro · Falcon · GTR 3, GTR 3 Pro, GTR 4 and GTR Mini · GTS 3, GTS 4 and GTS 4 Mini · T-Rex 2, T-Rex 3, T-Rex 3 Pro and T-Rex Ultra

</details>

## Install

1. Download the APK from the [latest release](../../releases/latest) and open it on your phone.
2. Follow the setup to connect your watch. It needs the watch's own key, which setup helps you find.
3. Pick a face and tap **Install on band**.

Pairing by QR code is in beta and has only been shown to work on a Smart Band 11. Google Play Protect may block the install, because the app can read notifications to show them on your watch.

## Build

You need Java 17, Python 3 and the Android SDK (platform 34 and build-tools).

```sh
ANDROID_HOME=~/Android/Sdk KEYSTORE=my-key.p12 KEYPASS=my-password ./build.sh
```

The app is JavaScript in `web/`, the Android part is Java in `src/`, and the faces are Lua in `web/band.lua`.

## Star history

## Star History

<a href="https://www.star-history.com/?type=date&repos=phreak-0%2Fband-studio">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=phreak-0/band-studio&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=phreak-0/band-studio&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=phreak-0/band-studio&type=date&legend=top-left" />
 </picture>
</a>

## Thanks to

- [Gadgetbridge](https://codeberg.org/Freeyourgadget/Gadgetbridge) and [miband-hack](https://github.com/ptrinh/miband-hack) for the watch protocols (AGPL 3.0)
- [Hassan Shakil](https://github.com/hassan-xsf/watchfaces) for 59 wonderful faces (MIT), scaled by Band Studio for screens other than the 9 Pro's
- [miband11-probe](https://github.com/Berkayr/miband11-probe) and [Freeband](https://github.com/cobanov/freeband) for the pairing steps (MIT)
- [Solar System Scope](https://www.solarsystemscope.com/textures) for planet maps (CC BY 4.0), based on NASA data
- [Planet Pixel Emporium](https://planetpixelemporium.com) for Moon and Mars height maps
- [Poly Haven](https://polyhaven.com) for the skies (CC0)
- [Open-Meteo](https://open-meteo.com) for weather (CC BY 4.0) and [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors for maps
- [Inter](https://github.com/rsms/inter) for the lettering (OFL) and [fengari](https://github.com/fengari-lua/fengari) for live previews (MIT)

## License

[GNU AGPL 3.0](LICENSE). Parts by others keep their own terms, listed in [THIRD-PARTY.md](THIRD-PARTY.md).

<sub>Unofficial: not made, approved or supported by Xiaomi, Amazfit, Zepp or Apple. Use it at your own risk. Health numbers are not medical advice, and the values in the pictures are samples.</sub>
