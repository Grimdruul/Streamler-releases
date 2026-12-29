<img src="assets/icon.svg" width="72" height="72" alt="Streamler" align="right">

# Streamler

**Stream like you mean it.** · **Етерь на повну.**

<img src="assets/flags/gb.svg" height="14" alt=""> English · [<img src="assets/flags/ua.svg" height="14" alt=""> Українською ↓](#-українською)

<a href="https://grimdruul.github.io/Streamler-releases/?lang=en"><img src="assets/demo/hero.gif" alt="A key pressed on the tablet changes the scene in OBS; a donation shows on stream" width="880"></a>

<a href="https://grimdruul.github.io/Streamler-releases/?lang=en#demo"><img src="assets/demo/try-en.png" height="44" alt="Try in your browser"></a>&nbsp;&nbsp;<a href="https://github.com/Grimdruul/Streamler-releases/releases/latest"><img src="assets/demo/get-en.png" height="44" alt="Download for Windows"></a>

**Streamler** is a dashboard for streaming on Twitch with everything in one place: the chat with moderation, OBS controls,
overlays, rewards, Monobank donations, a voice that reads donations and the chat, music requests, a giveaway, a spinner, counters and more, on a
tablet, a phone or a second monitor. The program runs on your Windows PC; the dashboard opens in the browser, on that PC or on another device in your home network.

This repository holds **only the releases** (the program itself is developed elsewhere).

**[⬇ Download the latest version](https://github.com/Grimdruul/Streamler-releases/releases/latest)** — the file
`Streamler-<version>.zip`.

## The whole panel in a minute

https://github.com/user-attachments/assets/588342d5-c8aa-4a1b-ae14-9c20e9655bd0

<sub>GitHub starts it muted: turn the sound on in the player.</sub>

## What it does

<table>
<tr>
<td width="50%" valign="top"><b>OBS on keys</b><br><img src="assets/demo/obs.gif" alt="OBS on keys" width="100%"></td>
<td width="50%" valign="top"><b>Chat and moderation</b><br><img src="assets/demo/chat.gif" alt="Chat and moderation" width="100%"></td>
</tr>
<tr>
<td width="50%" valign="top"><b>Monobank donations</b><br><img src="assets/demo/donation.gif" alt="Monobank donations" width="100%"></td>
<td width="50%" valign="top"><b>Music from the chat</b><br><img src="assets/demo/music.gif" alt="Music from the chat" width="100%"></td>
</tr>
<tr>
<td width="50%" valign="top"><b>Text to speech</b><br><img src="docs/media/voice-en.webp" alt="A chat message is being read by the voice, «Stop» and «Next» under it" width="100%"></td>
<td width="50%" valign="top"><b>How the voice works</b><br><br>It reads donations and chat messages: with a sign or for a reward. In Ukrainian and English.<br><br>Offline voices work on your PC, free. Google's voices need your own key: Streamler counts the characters and stays within the free amount.</td>
</tr>
</table>

## Why Streamler

Starting to stream should be simple. Today a newcomer puts everything together piece by piece before the very first stream:
a bot in one service, alerts in another, music in a third. Streamler brings it together in one program.

**Our mission:** to help streaming and content creation grow by making the start simple for everyone.

What we believe in:

- **Everything in one place.** Chat, OBS, donations, text to speech, music, rewards and overlays, all in one panel.
- **An easy start.** Install it, sign in to Twitch, connect OBS, and you can go live.
- **Free and open.** No paid features, for monetised streams too, and the code is open to everyone.
- **No extra middlemen.** Streamler runs on your PC. It needs no server of ours and no extra account.
- **Your data is yours.** We collect no analytics and do not see how you use the program. Streamler talks only to the services
  it needs to work.
  [What is kept and how to delete it](https://grimdruul.github.io/Streamler-releases/privacy.html?lang=en).
- **Made to Twitch's rules.** The official sign-in and the official API, without your password. Viewers' data stays on your PC.
  Streamler is an independent open-source program; the streamer is responsible for what is on their stream (music, prizes, content).
- **The game and the people, not the windows.** The panel is at hand, on a tablet, a phone or a second
  monitor, and does not take you away from your viewers.

**Streamler grows with its streamers.** Some already use it all the time and tell us what is missing: that is how key folders
and the panel without the chat came about. Missing something? Tell us on [Discord](https://discord.gg/UXQdsu6BWs).

## Install

1. **Before unpacking:** right-click the downloaded zip → **Properties** → tick **Unblock** at the bottom → **OK**.
2. Unpack it into a folder you can write to, e.g. `D:\Streamler` (not `C:\Program Files`).
3. Start **Streamler.exe**: its icon appears in the tray next to the clock. The icon's menu → **Start the server**; allow
   **Private networks** when Windows asks about the firewall. **Address for tablets** shows what to open on the tablet,
   **Pair a device** gives the PIN.
4. If Windows says «Windows protected your PC»: **More info** → **Run anyway** (the program is not signed).

Needs Windows 10 or 11 (64-bit) and .NET Framework 4.8 (part of Windows). Node.js comes with Streamler.

## Updates

Your data (settings, sign-ins, sounds, statistics, paired tablets) is in `data\` next to `Streamler.exe`; an update never
touches it. Once a day the tray checks for a new version by itself; then its menu says **● Update to …** (a dot on the
icon too). The click shows what is new; **Update** downloads the files while the server works, then asks: stop the server and
update (about a minute), or at the next start. On air the server is never stopped. A backup of your data is made
first (`data\backups\`).

## The files of a release

| File | What it is |
|---|---|
| `Streamler-<version>.zip` | everything: **download this one** |
| `app-<version>.zip` | everything but Node.js: what the tray downloads for an update |
| `node-<version>.zip` | Node.js alone: downloaded only when its version changes |
| `Streamler-sources-<version>.zip` | the source code of this version (GNU GPL 3): not needed to use the program |
| `Streamler-voice-engine.bin` | the engine of the offline voices (in the release 1.2.0): Streamler downloads it by itself |
| `latest.json`, `latest.json.sig` | what the tray reads: the version, the parts with their SHA-256, what is new; signed (the tray refuses anything unsigned) |

## Support Streamler

Streamler is free, monetised streams included, and stays free. If it helps your streams and you would like to thank the
author, you can buy him a coffee — entirely voluntary, nothing in the program depends on it.

<a href="https://ko-fi.com/streamler"><img src="assets/kofi-en.png" height="44" alt="Support Streamler on Ko-fi"></a>

## For streamers

If Streamler helps your streams, you can tell your viewers: a ready panel for your Twitch channel (Ukrainian and English,
purple and dark) with the text and the link — **[⬇ Streamler-Twitch-kit.zip](https://github.com/Grimdruul/Streamler-releases/raw/main/assets/twitch/Streamler-Twitch-kit.zip)**.
The README inside says how to add it under your stream. Entirely voluntary.

<a href="https://github.com/Grimdruul/Streamler-releases/raw/main/assets/twitch/Streamler-Twitch-kit.zip"><img src="assets/twitch/streamler-panel-en-purple.png" width="320" alt="Download the Streamler panels for Twitch"></a> <a href="https://github.com/Grimdruul/Streamler-releases/raw/main/assets/twitch/Streamler-Twitch-kit.zip"><img src="assets/twitch/streamler-panel-en-dark.png" width="320" alt="Download the Streamler panels for Twitch"></a>

Click a panel to download the kit.

## How it is made

- **The program on the PC:** Node.js and TypeScript. The only third-party npm package is ONNX Runtime for the offline voices, with espeak-ng
  preparing the pronunciation; both are downloaded only when you turn the voices on.
- **The panel:** a web page in plain JavaScript, no frameworks. It opens in the browser, nothing to install on the tablet.
- **The tray menu, the updater and the player's window:** C#, the player on Microsoft WebView2.
- **Tests:** more than 700 automatic ones for the logic and more than 90 for the panel in a real browser, with Playwright. The code is
  also checked by TypeScript and ESLint, and a new version is tried by hand.
- **Licences:** before the code was opened, the source files were scanned with ScanCode for code of others.
- **How we work:** decisions first, then small changes in Git, each in its own branch and pull request on GitHub.
- **AI and the human:** yes, the code is written with an AI, Claude (Anthropic). The idea, the decisions and the testing are the author's. He has
  a technical background and experience from before the days of AI: developing as a programmer, testing projects as a QA and leading them.
  More than 175 hours of his work have gone into Streamler so far, including tests on live streams.
  Can you vibe-code the same thing yourself? Yes, you can. Just be ready to spend at least as much time to reach the same quality and stability.

## Licence and source code

Streamler is free software under the [GNU GPL 3 or later](https://www.gnu.org/licenses/gpl-3.0.html), without any warranty. You may study, change
and share it on the terms of the licence; the source code of each
version is the file **`Streamler-sources-<version>.zip`** next to it in **[Releases](https://github.com/Grimdruul/Streamler-releases/releases)** (GitHub's own «Source code» files there hold only
this page and the site). The idea, decisions and testing are Grimdruul's, the code was written with Claude (Anthropic). A modified version needs a name and a logo of its own. The licence covers the versions from 1.0.12 on.

## Contact

- Site: https://grimdruul.github.io/Streamler-releases/?lang=en
- Twitch: https://www.twitch.tv/streamler_app/about
- Discord: https://discord.gg/UXQdsu6BWs
- Mail: streamlersupport@gmail.com
- Brand book (colours, fonts, logo, sizes): [Streamler-brandbook.pdf](assets/brand/Streamler-brandbook.pdf)
- Presentation (10 slides): [Streamler-presentation-en.pdf](https://grimdruul.github.io/Streamler-releases/Streamler-presentation-en.pdf)

---

## <img src="assets/flags/ua.svg" height="14" alt=""> Українською

[<img src="assets/flags/gb.svg" height="14" alt=""> English ↑](#streamler)

**Streamler** — панель для етерів на Twitch, де все в одному місці: чат із модерацією, керування OBS, оверлеї, нагороди,
донати Monobank, озвучка донатів і чату, замовлення музики, розіграш, спінер, лічильники та інше — на планшеті, телефоні чи другому моніторі.
Програма працює на вашому ПК з Windows, а панель відкривається в браузері: на цьому ж ПК або на іншому пристрої в домашній мережі.

Тут лише **релізи** (сама програма розробляється окремо).

**[⬇ Завантажити останню версію](https://github.com/Grimdruul/Streamler-releases/releases/latest)** — файл
`Streamler-<версія>.zip`.

<a href="https://grimdruul.github.io/Streamler-releases/?lang=uk#demo"><img src="assets/demo/try-uk.png" height="44" alt="Спробувати в браузері"></a>&nbsp;&nbsp;<a href="https://github.com/Grimdruul/Streamler-releases/releases/latest"><img src="assets/demo/get-uk.png" height="44" alt="Завантажити для Windows"></a>

### Увесь пульт за хвилину

https://github.com/user-attachments/assets/588342d5-c8aa-4a1b-ae14-9c20e9655bd0

<sub>GitHub вмикає відео без звуку: увімкніть його в плеєрі.</sub>

### Що вміє

<table>
<tr>
<td width="50%" valign="top"><b>OBS клавішами</b><br><img src="assets/demo/obs.gif" alt="OBS клавішами" width="100%"></td>
<td width="50%" valign="top"><b>Чат і модерація</b><br><img src="assets/demo/chat.gif" alt="Чат і модерація" width="100%"></td>
</tr>
<tr>
<td width="50%" valign="top"><b>Донати Monobank</b><br><img src="assets/demo/donation.gif" alt="Донати Monobank" width="100%"></td>
<td width="50%" valign="top"><b>Музика з чату</b><br><img src="assets/demo/music.gif" alt="Музика з чату" width="100%"></td>
</tr>
<tr>
<td width="50%" valign="top"><b>Озвучка</b><br><img src="docs/media/voice-uk.webp" alt="Голос читає повідомлення чату, під ним «Стоп» і «Далі»" width="100%"></td>
<td width="50%" valign="top"><b>Як працює голос</b><br><br>Читає донати й повідомлення чату: зі знаком або за нагороду. Українською й англійською.<br><br>Офлайн-голоси працюють на вашому ПК, безкоштовно. Для голосів Google потрібен ваш ключ: Streamler рахує символи й не виходить за безкоштовний обсяг.</td>
</tr>
</table>

### Навіщо Streamler

Почати стримити має бути просто. Сьогодні новачок ще до першого етеру збирає все по частинах: бот в одному сервісі,
сповіщення в іншому, музика в третьому. Streamler збирає це в одній програмі.

**Наша місія:** розвивати стримінг і створення контенту, роблячи старт простим для кожного.

У що ми віримо:

- **Усе в одному місці.** Чат, OBS, донати, озвучка, музика, нагороди й оверлеї — в одному пульті.
- **Легкий старт.** Встановили, увійшли у Twitch, підключили OBS — і можна в етер.
- **Безкоштовно й відкрито.** Без платних функцій, зокрема для етерів із заробітком, а код може переглянути кожен.
- **Без зайвих посередників.** Streamler працює на вашому ПК. Йому не потрібні наш сервер чи ще один акаунт.
- **Ваші дані — ваші.** Ми не збираємо аналітику й не бачимо, як ви користуєтеся програмою. Streamler з’єднується лише із
  сервісами, які потрібні для його роботи.
  [Що зберігається і як це видалити](https://grimdruul.github.io/Streamler-releases/privacy.html?lang=uk).
- **За правилами Twitch.** Офіційний вхід і офіційний API, без вашого пароля. Дані глядачів лишаються на вашому ПК.
  Streamler — незалежна програма з відкритим вихідним кодом; за те, що звучить і відбувається на етері (музика, призи, вміст), відповідає стример.
- **Гра й люди, а не вікна.** Пульт під рукою, на планшеті, телефоні чи другому моніторі, і не забирає вас
  від глядачів.

**Streamler росте разом зі стримерами.** Дехто вже користується ним постійно й підказує, чого бракує: так з’явилися папки
для клавіш і пульт без чату. Бракує чогось вам? Напишіть у [Discord](https://discord.gg/UXQdsu6BWs).

### Встановлення

1. **Перед розпакуванням:** правою кнопкою на zip-файлі → **Властивості** → внизу **Розблокувати** → **OK**.
2. Розпакуйте в папку, де є право запису, наприклад `D:\Streamler` (не в `C:\Program Files`).
3. Запустіть **Streamler.exe**: значок з’явиться в треї біля годинника. Меню значка → **Запустити сервер**; коли Windows
   спитає про брандмауер, дозвольте **Приватні мережі**. **Адреса для планшета** покаже, що відкрити на планшеті,
   **Підключити пристрій** дасть PIN.
4. Якщо Windows пише «Windows захистив ваш ПК»: **Докладніше** → **Усе одно запустити** (програма не підписана).

Потрібні Windows 10 або 11 (64-біт) і .NET Framework 4.8 (є у Windows). Node.js іде разом зі Streamler.

### Оновлення

Ваші дані (налаштування, входи, звуки, статистика, підключені планшети) лежать у `data\` поруч зі `Streamler.exe`;
оновлення їх ніколи не чіпає. Раз на день трей сам перевіряє нову версію; тоді в його меню з’являється **● Оновити до …**
(і крапка на значку). Натисніть, щоб побачити, що нового; **Оновити** завантажує файли, поки сервер працює, а потім питає:
зупинити сервер і оновити (приблизно хвилина) чи при наступному запуску. На етері сервер не зупиняється. Перед цим робиться
резервна копія ваших даних (`data\backups\`).

### Файли релізу

| Файл | Що це |
|---|---|
| `Streamler-<версія>.zip` | усе разом: **завантажуйте цей** |
| `app-<версія>.zip` | усе, крім Node.js: це трей завантажує для оновлення |
| `node-<версія>.zip` | лише Node.js: завантажується, тільки коли змінилася його версія |
| `Streamler-sources-<версія>.zip` | вихідний код цієї версії (GNU GPL 3): для користування програмою не потрібен |
| `Streamler-voice-engine.bin` | двигун офлайн-голосів (у релізі 1.2.0): Streamler завантажує його сам |
| `latest.json`, `latest.json.sig` | те, що читає трей: версія, частини з SHA-256, що нового; з підписом (непідписане трей не приймає) |

### Підтримати Streamler

Streamler безкоштовний, зокрема для монетизованих етерів, і таким залишиться. Якщо він допомагає вашим етерам і ви хочете
подякувати автору, можна купити йому каву — лише за бажанням, у програмі від цього нічого не залежить.

<a href="https://ko-fi.com/streamler"><img src="assets/kofi-uk.png" height="44" alt="Підтримати Streamler на Ko-fi"></a>

### Для стримерів

Якщо Streamler допомагає вашим етерам, можна розповісти про нього глядачам: готова панель для вашого каналу Twitch
(українською й англійською, фіолетова й темна) з текстом і посиланням — **[⬇ Streamler-Twitch-kit.zip](https://github.com/Grimdruul/Streamler-releases/raw/main/assets/twitch/Streamler-Twitch-kit.zip)**.
Як додати її під етер, написано у файлі ПРОЧИТАЙ.txt усередині. Лише за бажанням.

<a href="https://github.com/Grimdruul/Streamler-releases/raw/main/assets/twitch/Streamler-Twitch-kit.zip"><img src="assets/twitch/streamler-panel-uk-purple.png" width="320" alt="Завантажити плашки Streamler для Twitch"></a> <a href="https://github.com/Grimdruul/Streamler-releases/raw/main/assets/twitch/Streamler-Twitch-kit.zip"><img src="assets/twitch/streamler-panel-uk-dark.png" width="320" alt="Завантажити плашки Streamler для Twitch"></a>

Натисніть на плашку, щоб завантажити набір.

### Як зроблено

- **Програма на ПК:** Node.js і TypeScript. Зі сторонніх npm-пакетів — лише ONNX Runtime для офлайн-голосів, вимову готує espeak-ng;
  обидва завантажуються, тільки коли ви вмикаєте голоси.
- **Пульт:** вебсторінка на звичайному JavaScript, без фреймворків. Відкривається в браузері, на планшет нічого не встановлюється.
- **Меню біля годинника, оновлення й вікно плеєра:** C#, плеєр працює на Microsoft WebView2.
- **Тести:** понад 700 автоматичних для логіки й понад 90 для пульта в справжньому браузері, через Playwright. Код також перевіряють
  TypeScript і ESLint, а нову версію пробуємо вручну.
- **Ліцензії:** перед відкриттям коду вихідні файли перевірили сканером ScanCode, чи немає в них чужого коду.
- **Як працюємо:** спершу рішення, потім малі зміни в Git, кожна окремою гілкою та pull request на GitHub.
- **ШІ та людина:** так, код написано з ШІ, Claude (Anthropic). Задум, рішення й перевірка — за автором. Він має технічний бекграунд і досвід
  ще з часів до появи ШІ: розробляв як програміст, перевіряв проєкти як QA та керував ними. На Streamler пішло вже понад 175 годин
  його роботи, зокрема на тести на живих етерах. Чи можна навайбкодити таке саме? Так, можна. Просто будьте готові витратити щонайменше
  стільки ж часу, щоб отримати таку саму якість і стабільність.

### Ліцензія та вихідний код

Streamler — вільна програма за ліцензією [GNU GPL 3 або новішою](https://www.gnu.org/licenses/gpl-3.0.html), без жодних гарантій. Її можна вивчати,
змінювати й поширювати на умовах ліцензії; вихідний код кожної версії — файл
**`Streamler-sources-<версія>.zip`** поруч із нею в **[Releases](https://github.com/Grimdruul/Streamler-releases/releases)** (файли «Source code», які GitHub додає сам, містять лише цю
сторінку й сайт). Задум, рішення й перевірка — Grimdruul, код написано з Claude (Anthropic). Зміненій версії потрібні власна назва й логотип. Ліцензія діє для версій від 1.0.12.

### Зв’язок

- Сайт: https://grimdruul.github.io/Streamler-releases/
- Twitch: https://www.twitch.tv/streamler_app/about
- Discord: https://discord.gg/UXQdsu6BWs
- Пошта: streamlersupport@gmail.com
- Брендбук (кольори, шрифти, логотип, розміри): [Streamler-brandbook.pdf](assets/brand/Streamler-brandbook.pdf)
- Презентація (10 слайдів): [Streamler-presentation-uk.pdf](https://grimdruul.github.io/Streamler-releases/Streamler-presentation-uk.pdf)
