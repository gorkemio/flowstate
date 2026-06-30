# Physical Device Test Plan

This document establishes step-by-step validation scenarios to verify mobile-first interaction, audio synthesis, and offline installation on real devices.

## Device Validation Matrix

| Platform | Cihaz | OS | Browser | Test | Beklenen sonuç | Sonuç | Not |
| -------- | ----- | -- | ------- | ---- | -------------- | ----- | --- |
| iOS | iPhone | iOS 17+ | Safari | Initial Open | Loads cleanly, sounds muted. | Not executed | |
| iOS | iPhone | iOS 17+ | Safari | Add to Home Screen | Adds PWA to desktop with custom icon. | Not executed | |
| iOS | iPhone | iOS 17+ | Safari | Standalone Launch | Launches full screen, no browser chrome. | Not executed | |
| iOS | iPhone | iOS 17+ | Safari | Draw Gesture | Dragging connects matching letters. | Not executed | |
| iOS | iPhone | iOS 17+ | Safari | Audio Toggle | Enabling sounds plays confirmation tone. | Not executed | |
| iOS | iPhone | iOS 17+ | Safari | Sound Effects | Playback of valid, undo, and completion tones. | Not executed | |
| iOS | iPhone | iOS 17+ | Safari | Offline Open | App loads offline, restore save state. | Not executed | |
| Android | Pixel/Galaxy | Android 14 | Chrome | Initial Open | Loads cleanly, sounds muted. | Not executed | |
| Android | Pixel/Galaxy | Android 14 | Chrome | Install Prompt | Prompts installation, adds maskable icon. | Not executed | |
| Android | Pixel/Galaxy | Android 14 | Chrome | Standalone Launch | App launches in standalone screen. | Not executed | |
| Android | Pixel/Galaxy | Android 14 | Chrome | Draw Gesture | Dragging connects matching letters. | Not executed | |
| Android | Pixel/Galaxy | Android 14 | Chrome | Audio Toggle | Toggles state and saves in LocalStorage. | Not executed | |
| Android | Pixel/Galaxy | Android 14 | Chrome | Offline Open | Loads cached shell offline, play levels. | Not executed | |

*Note: Since real mobile devices are not connected to this virtual agent workspace, the tests are marked as `Not executed`. Developers should run these scenarios on local physical devices using LAN host connectivity (`npm run dev -- --host`).*

## Local Network Device Testing Protocol
1. Start the development server bound to all local network interfaces:
   ```bash
   npm run dev -- --host
   ```
2. Identify the local network IP address of the development machine (e.g. `http://192.168.1.15:5173/`).
3. Connect the mobile device to the same Wi-Fi network.
4. Navigate to the local address in Safari (iOS) or Chrome (Android).
5. Walk through the test cases above and record outcomes.
