# Other people's work in Band Studio

Band Studio as a whole is under the [GNU AGPL 3.0](LICENSE). These parts keep their own terms:

| What | Where | Terms |
|---|---|---|
| Xiaomi and Amazfit protocols and record layouts, after [Gadgetbridge](https://codeberg.org/Freeyourgadget/Gadgetbridge) and [miband-hack](https://github.com/ptrinh/miband-hack) by Phil Trinh | `web/link.js`, `web/zepp.js`, `src/` | AGPL 3.0 |
| Faces by [Hassan Shakil](https://github.com/hassan-xsf/watchfaces), scaled for other screens by `web/port.js` and `web/calm.js`, and his face viewer layer | `assets/h`, `web/shim.lua` | MIT |
| Pairing steps after [miband11-probe](https://github.com/Berkayr/miband11-probe) (Berkayr) and [Freeband](https://github.com/cobanov/freeband) (Mert Cobanov) | `web/pair.js` | MIT |
| Watch updates: the question to Xiaomi and the order of the transfer, after [Gadgetbridge](https://codeberg.org/Freeyourgadget/Gadgetbridge), OpenWear by UntrustedTech and probewatch by cperales; the code is our own | `web/update.js`, `web/link.js`, `web/pair.js` | AGPL 3.0, GPL 3.0 |
| How a widget asks the home screen for its blur, learned from [Blur Widget Demo](https://github.com/thatjoshguy67/blur-widget-demo) by Josh Skinner (Samsung, MIT) and [OpenMiuiHome](https://github.com/NEORUAA/OpenMiuiHome) by NEORUAA (Xiaomi); the code is our own | `tools/apk.py`, `src/app/bandnotes/Widget.java` | No code copied |
| [fengari](https://github.com/fengari-lua/fengari) | `assets/fengari.js` | MIT |
| [Inter](https://github.com/rsms/inter) | `fonts/` | SIL Open Font License 1.1 |
| Planet maps by [Solar System Scope](https://www.solarsystemscope.com/textures), based on NASA data; lit, recolored and rendered as globes | `assets/w`, `assets/t` | CC BY 4.0 |
| Moon and Mars height maps by [Planet Pixel Emporium](https://planetpixelemporium.com), James Hastings-Trew; only the finished renders are here | `assets/w`, `assets/t` | See its site |
| Skies from [Poly Haven](https://polyhaven.com) | `assets/w`, `assets/t` | CC0 |
| Weather by [Open-Meteo](https://open-meteo.com) | fetched by the app | CC BY 4.0 |
| Maps by [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors | fetched by the app | ODbL |

The full MIT and font notices are in [`web/licenses.txt`](web/licenses.txt), which the app shows under Licenses.

Band Studio is unofficial. Xiaomi, Redmi, Mi Fitness, Amazfit and Zepp are names of their owners.
