---
layout: '@templates/BasePost.astro'
title: 'Building Nihara: One Local Rust App for All My Smart Home Devices'
seoTitle: 'Building Nihara: A Unified Rust Home Automation Hub for Multi-Brand Devices'
description: 'Why I built Nihara (നിഹാര), a local-first Rust and Axum home automation hub to control my CCTV cameras, Atomberg fans, Panasonic AC, WiZ lights, and TCL Smart TV from one app—without juggling seven vendor apps.'
keywords: 'Nihara home automation, Rust home automation, local smart home hub, Axum Tokio smart home, Atomberg local UDP, Panasonic MirAIe MQTT, WiZ UDP control, CP Plus CCTV go2rtc, unified smart home app, Raspberry Pi home automation, MCP smart home server, Akhil G Krishnan, Akhil Krishnan'
section: 'Rust & Home Automation'
pubDate: 2026-12-19T00:00:00Z
updatedDate: 2026-12-19T00:00:00Z
imgSrc: '/assets/images/blogs/nihara-home-automation.svg'
imgAlt: 'Nihara unified local Rust and Axum home automation hub architecture diagram'
ogImage: '/assets/images/blogs/nihara-dashboard-screenshot.jpg'
faqs:
  - question: 'Why build a custom home automation app instead of using vendor apps?'
    answer: 'Every smart device brand ships its own separate mobile app, login flow, and cloud service. Managing CCTV cameras, Atomberg fans, a Panasonic AC, WiZ smart lights, indoor cameras, and a TCL Smart TV meant jumping across 6–7 different apps just to do basic daily actions like turning off everything before bed.'
  - question: 'Why is Nihara written in Rust?'
    answer: 'Rust with Axum, Tokio, and embedded SQLite compiles to a single lightweight binary with predictable memory usage and sub-millisecond local UDP latency. It runs comfortably on macOS during development and deploys cleanly to a Raspberry Pi 4B without heavy runtime overhead.'
  - question: 'Does Nihara work without an internet connection?'
    answer: 'For local-protocol devices—Atomberg fans over LAN UDP, WiZ smart lights over UDP, TCL Smart TV over Wake-on-LAN and ADB, and RTSP/go2rtc camera streams—yes, commands stay completely on the local network. Cloud-only protocols like Panasonic MirAIe MQTT or optional AI chat use the internet when available.'
  - question: 'How does Nihara stream CCTV cameras without maxing out CPU?'
    answer: 'Nihara integrates with go2rtc to relay RTSP streams over fMP4 and WebRTC without transcoding video on the hub. That keeps CPU usage near zero even when viewing a multi-camera grid on a browser, phone, or Android TV.'
  - question: 'Can AI assistants like Claude or Gemini control Nihara?'
    answer: 'Yes. Nihara includes both a built-in natural-language AI chat drawer (supporting Gemini, OpenAI, and local Ollama) and a native Model Context Protocol (MCP) JSON-RPC 2.0 server at POST /mcp so MCP clients can inspect device states and trigger commands or scenes directly.'
---

> **TL;DR:** I was tired of opening six or seven different vendor apps just to manage my home—one for CCTV cameras, another for Atomberg fans, another for my Panasonic AC, another for smart lights, and more for indoor cameras and the TV. So I built **Nihara (നിഹാര)**, a single local-first home automation hub written in **Rust (`axum` + `tokio` + `rusqlite`)** that unifies every brand into one fast dashboard, an Android TV app, an AI assistant, and an MCP server.

If you buy smart home hardware based on what actually works well—not just what shares a single logo—you end up with **app fatigue** very quickly.

In my home, a normal evening looked like this:

- Open **Atomberg Home** to change the ceiling fan speed.
- Open **Panasonic MirAIe** to set the bedroom AC to 24°C.
- Open **WiZ** to dim or warm up the lights.
- Open **CP Plus**, **Tapo**, and **Xiaomi** apps to check outdoor CCTV and indoor cameras.
- Grab the **TCL TV** remote (or another app) to turn off the TV.
- Open **Alexa** for routines or announcements.

Every brand has its own slow splash screen, its own cloud round-trip, its own account session that randomly logs you out, and zero awareness of the other devices sitting two feet away in the same room.

I didn't want seven apps to run one house. I wanted **one fast, local-first app** that talks to every device directly, runs on a Raspberry Pi 4B (or my Mac), works on phones and my living room TV, and lets me trigger multi-brand scenes in a single tap.

That's how **Nihara (നിഹാര)** was born.

![Nihara (നിഹാര) unified smart home dashboard showing Quick Scenes, Atomberg fans, Panasonic AC, TCL Smart TV, WiZ smart light, Tapo and Xiaomi cameras, and the floating AI assistant](/assets/images/blogs/nihara-dashboard-screenshot.jpg)

### Table of Contents

1. [The Tech Stack (and Why I Chose Each Piece)](#1-the-tech-stack-and-why-i-chose-each-piece)
2. [How I Built the Entire Application (Step by Step)](#2-how-i-built-the-entire-application-step-by-step)
3. [One Trait to Rule Every Brand (`DeviceAdapter`)](#3-one-trait-to-rule-every-brand-deviceadapter)
4. [How Nihara Talks to Each Brand](#4-how-nihara-talks-to-each-brand)
5. [Zero-CPU Live Camera Grids & Rolling Snapshots](#5-zero-cpu-live-camera-grids--rolling-snapshots)
6. [Scenes, Schedules, Energy Tracking & Real-Time Sync](#6-scenes-schedules-energy-tracking--real-time-sync)
7. [Built-In AI Assistant & MCP Server](#7-built-in-ai-assistant--mcp-server)
8. [Passkeys, Multi-User Auth & the Android TV App](#8-passkeys-multi-user-auth--the-android-tv-app)
9. [Frequently Asked Questions](#frequently-asked-questions)

---

## 1. The Tech Stack (and Why I Chose Each Piece)

A home hub runs 24/7. It holds open UDP sockets, MQTT sessions, WebSocket clients, SQLite writes, and camera streams—ideally on low-power hardware like a **Raspberry Pi 4B**. Every technology choice in Nihara was driven by one rule: **keep it fast, self-contained, and low-maintenance**.

| Layer | Technology Used | Why I Chose It |
| --- | --- | --- |
| **Backend & Runtime** | **Rust**, **Axum 0.8**, **Tokio** | Compiles to a single small binary with predictable memory usage, zero GC pauses, and effortless async concurrency for UDP listeners, HTTP APIs, and WebSockets (`/ws`). |
| **Database** | **SQLite** via `rusqlite` (`bundled`) | No separate Postgres/Redis container to babysit on a Raspberry Pi. Everything—device states, custom devices, activity logs, runtime sessions, schedules, users, and passkeys—lives in one local file. |
| **Device Networking** | `tokio::net::UdpSocket`, **`rumqttc`** (TLS MQTT), **`reqwest`** (`rustls-tls`), **ADB** | Direct LAN UDP gives ~1ms latency for Atomberg fans and WiZ bulbs. Using `rustls` instead of system OpenSSL avoids cross-compilation headaches between macOS and Linux/Pi. |
| **Config & Serialization** | **`serde`**, `serde_yaml`, `serde_json` | Declarative rooms, devices, and scenes in `config/devices.yaml` map cleanly to strongly typed Rust enums (`DeviceType`) with compile-time safety. |
| **Frontend UI** | **Zero-build Vanilla HTML, CSS & JS** (PWA) | The entire dashboard is a single embedded HTML file (`static/index.html`)—no Webpack/Vite build step, no `node_modules`, instant load times, and installable as an iOS/Android PWA with native HTML `<input type="checkbox" switch>` overlays for real iOS Taptic haptic feedback. |
| **Camera Streaming** | **`go2rtc`** + RTSP (fMP4 / WebRTC) + **`ffmpeg`** | Relays RTSP camera feeds directly to browsers and TVs without transcoding video on the Pi, keeping CPU usage near zero even on a multi-camera grid. |
| **Security & Auth** | **`webauthn-rs`**, **`qrcode`**, **`sha2`** | Hardware-backed Passkeys (iOS Face ID / Mac Touch ID), multi-user accounts, and QR-code phone-approve login for TVs where typing a password is painful. |
| **AI & Agent Control** | **Gemini / OpenAI / Ollama** + **MCP (JSON-RPC 2.0)** | Lets me control devices in plain English from the UI drawer or directly from AI clients like Claude Desktop and Cursor via `POST /mcp`. |
| **Android TV App** | **Java 11** + Android CLI tools (`aapt2`, `d8`, `zipalign`, `apksigner`) | Built as a tiny standalone APK via a 65-line `build.sh` script—no Android Studio or heavy Gradle daemon required—giving my TCL TV a native launcher icon, D-pad WebView, and a home-screen status widget. |
| **Deployment & Remote Access** | **Multi-stage Docker** (`rust:1.85-slim` → `debian:bookworm-slim`) + **Cloudflare Tunnel (`cloudflared`)** | Reproducible builds for both macOS and Raspberry Pi 4B, with secure HTTPS remote access without opening router ports or exposing my home IP. |

## 2. How I Built the Entire Application (Step by Step)

Instead of trying to design a massive smart-home platform up front, I built Nihara iteratively—starting with one working binary and layering capabilities as I used it every day.

### Phase 1: Core Rust Hub & Local-First Adapters
I started by modeling the domain in `src/models.rs` (`DeviceType`, `RoomConfig`, `DeviceConfig`, `SceneConfig`) and building the central `HomeHub` struct in `src/hub.rs`. `HomeHub` holds:
- An `Arc<HomeHub>` shared across all Axum handlers
- A `tokio::sync::RwLock` for the live device registry
- A `tokio::sync::broadcast` channel to fan out real-time state updates to every connected WebSocket client
- A `HomeStore` (`Mutex<Connection>` over SQLite) for persistence

Next, I built adapters one brand at a time behind the `DeviceAdapter` trait—starting with local UDP discovery and control for Atomberg fans and WiZ lights, then adding native Rust login + TLS MQTT (`rumqttc`) for my Panasonic MirAIe AC, Wake-on-LAN + ADB for my TCL Smart TV, and webhook support for Alexa.

### Phase 2: Mobile-First PWA Dashboard & Real Haptics
Rather than maintaining a separate frontend repo, I built the UI as a single responsive dark-mode PWA (`static/index.html`) served directly by Axum. Because I mostly use it from my phone:
- I added a **PWA manifest** and `apple-touch-icon.png` so it installs cleanly to the iOS Home Screen.
- I wired up **native iOS Safari Taptic feedback** using invisible native HTML switch controls overlaid on fan, light, AC, and TV buttons (and vibration feedback on Android), making web buttons feel like a native iOS app.

### Phase 3: Live Camera Streaming & Rolling Snapshots
Initially, I implemented on-demand RTSP streaming with a 30-second idle standby so unused camera streams would shut down automatically. Once I wanted a live multi-camera grid for my outdoor CP Plus CCTV and indoor Tapo/Xiaomi cameras without heating up the Pi, I integrated **`go2rtc`** to stream fMP4/WebRTC with zero CPU transcoding, added HD fullscreen for CP Plus feeds, and split the Cameras view into **Live Cameras** and **Snapshots** backed by rolling storage on the Pi.

### Phase 4: Scenes, Schedules, Activity Logs, AI & MCP
With all devices and cameras working reliably, I layered automation and observability on top:
- **Scenes & Schedules/Timers** to orchestrate multiple brands in one tap or on a clock.
- **Filterable SQLite Activity Logs** (by device, room, status, source, and search) plus **runtime & estimated kWh energy tracking**.
- A **floating AI Chat drawer** (`src/ai.rs`) supporting Gemini, OpenAI, and local Ollama that converts natural language into validated JSON device/scene action plans.
- A **native MCP server** (`src/mcp.rs` at `POST /mcp`) so developer tools and AI agents can query and control the house directly.

### Phase 5: Rebranding to Nihara (നിഹാര), Security & Android TV
Finally, I polished it for daily family use and remote access:
- Rebranded the app to **Nihara (നിഹാര)** with a custom glowing Malayalam `നി` monogram favicon and app icon.
- Added **multi-user accounts** and **WebAuthn Passkeys** (`webauthn-rs`) for one-tap Face ID / Touch ID sign-in with named passkey device management.
- Built a lightweight **Android TV APK** (`tv-app/`) with a combined TV home widget (devices, cameras, and Pi health) and **QR-code phone-approve login** so signing in on the living room TV takes one scan.
- Connected everything to a permanent **Cloudflare Tunnel** (`tunnel.sh`) for secure access from anywhere.

## 3. One Trait to Rule Every Brand (`DeviceAdapter`)

The heart of Nihara's architecture is a single polymorphic Rust trait: `DeviceAdapter`. Every hardware brand implements this trait and is registered in a shared `HashMap<String, Arc<dyn DeviceAdapter>>` inside `HomeHub`:

```rust
#[async_trait]
pub trait DeviceAdapter: Send + Sync {
    fn name(&self) -> &'static str;

    fn is_live_configured(&self, device: &DeviceConfig) -> bool;

    async fn execute(
        &self,
        device: &DeviceConfig,
        current_state: &Map<String, Value>,
        command: &str,
        params: &Map<String, Value>,
    ) -> AdapterResult;
}
```

This keeps the rest of the application completely brand-agnostic. Whether a command comes from a tap on the web UI, a scheduled timer, a multi-device scene, the AI chat drawer, or an external MCP client, it flows through the exact same `HomeHub::send_command` pipeline:

1. Look up the device's adapter and execute the command.
2. Persist the updated state and log the event (with source, room, and status) to SQLite.
3. Broadcast the state change over WebSockets (`/ws`) so every open phone, laptop, and TV dashboard updates instantaneously.

Every adapter also supports a built-in **`DEMO_MODE` fallback**, so I can develop and test every UI control, scene, and API endpoint offline without needing live hardware attached.

## 4. How Nihara Talks to Each Brand

Wherever a device supports a local LAN protocol, Nihara uses it first—cutting out cloud latency and keeping controls responsive even if the internet drops:

| Device / Brand | Protocol Used in Nihara | Controls Supported |
| --- | --- | --- |
| **Atomberg Fans** | Local UDP broadcast discovery (`:5625`) + Local UDP control (`:5600`, ~1ms latency) with Cloud API v1 fallback | Power, speed (1–6), sleep mode, LED, timer |
| **Panasonic AC** | Native **MirAIe** HTTPS auth + TLS MQTT (`mqtt.miraie.in:8883`) + optional local IR/HTTP bridge fallback | Power, temperature (16–30°C), mode (`cool`/`dry`/`fan`/`auto`), fan speed, swing, eco |
| **Smart Lights (WiZ)** | Native **WiZ Local UDP** (`:38899`) + HTTP/Tasmota bridge fallback | Power, brightness (1–100%), color temperature (`warm`/`neutral`/`cool`) |
| **TCL Smart TV** | **Wake-on-LAN** UDP magic packet + **ADB over TCP** | Power, volume, mute, D-pad navigation, quick app launch (YouTube, Netflix, Prime Video, Hotstar) |
| **Cameras (CP Plus, Tapo, Xiaomi)** | RTSP + **`go2rtc`** fMP4/WebRTC streaming + local snapshot bridge | Live camera grid, HD fullscreen, privacy mode, motion detection, recording, PTZ |
| **Alexa** | VoiceMonkey API v2 / webhooks | Trigger routines and TTS announcements |

Seeing an Atomberg fan or a WiZ bulb respond in ~1 millisecond over local UDP—compared to waiting seconds for a bloated vendor app to boot and round-trip through a remote cloud—immediately justified building this.

## 5. Zero-CPU Live Camera Grids & Rolling Snapshots

Cameras were one of the trickiest parts to unify cleanly. Outdoor **CP Plus CCTV** channels and indoor **Tapo / Xiaomi** cameras all expose RTSP streams, and decoding/transcoding multiple video feeds on a Raspberry Pi will peg the CPU immediately.

In Nihara, the Cameras view is split into **Live Cameras** and **Snapshots**:

- **Zero-CPU streaming via `go2rtc`:** The live camera grid streams directly via `go2rtc` fMP4/WebRTC without re-encoding video on the Rust server, with low-latency RTSP and HD fullscreen support for CP Plus feeds.
- **Rolling snapshots:** Nihara periodically captures and rotates snapshots to local Pi storage so you can quickly scan recent activity without scrubbing through heavy NVR interfaces.
- **System health visibility:** Alongside cameras and devices, the dashboard tracks Raspberry Pi health metrics (CPU, memory, temperature, storage) in real time.

## 6. Scenes, Schedules, Energy Tracking & Real-Time Sync

Once every brand lives behind one unified hub, cross-brand automation becomes effortless:

- **One-tap Scenes:** *Good Night* turns off the living room lights, TCL TV, and hallway devices while setting the bedroom AC and fan to sleep settings. *Movie Time*, *Away Mode*, and *I'm Home* orchestrate multiple brands in a single click.
- **Schedules & Timers:** Built-in scheduled actions let devices run on time-based rules without relying on five different vendor schedulers.
- **Activity Log & Energy Estimates:** Every command is recorded in SQLite with filters by device, room, status, source (`ui`, `scene`, `schedule`, `ai`, `mcp`), and search. Using per-device wattage profiles (e.g., ~28W for an Atomberg BLDC fan, ~1,350W for an inverter AC, ~95W for the TV), Nihara tracks runtime and estimated kWh usage over time.

## 7. Built-In AI Assistant & MCP Server

I also wanted to be able to control the house conversationally—both from inside Nihara and from developer tools I already live in.

### Natural-Language AI Chat Drawer

Nihara includes a floating AI chat drawer (`src/ai.rs`) that supports **Gemini**, **OpenAI**, and local **Ollama**. When you type something like *"Turn off the living room fan and set the bedroom AC to 23"*, Nihara injects the live room, device, and scene inventory as structured context, asks the model for a strict JSON action plan, executes each action through `HomeHub`, and reports back what succeeded.

### Native MCP Server (`POST /mcp`)

Nihara also exposes a **Model Context Protocol (MCP)** JSON-RPC 2.0 Streamable HTTP server right at `POST /mcp`. That means any MCP-compatible client—Claude Desktop, Cursor, or terminal agents—can call tools like `list_devices`, `control_device`, and scene runners directly against my home hub without any glue scripts.

## 8. Passkeys, Multi-User Auth & the Android TV App

Because Nihara is exposed remotely over a permanent **Cloudflare Tunnel** (with a Progressive Web App icon for iOS and Safari), security and day-to-day ergonomics mattered just as much as the backend:

- **Multi-user accounts & WebAuthn Passkeys:** Powered by `webauthn-rs`, I can sign in with **iOS Face ID** or **Mac Touch ID** and manage named passkey devices per user—no typing passwords on a phone screen.
- **Dedicated Android TV App (`tv-app`):** I built a lightweight Android TV APK for my TCL TV with a Nihara (നിഹാര) dashboard and combined home widget (devices, cameras, and Pi health).
- **QR-Code Phone-Approve Login:** Typing a password with a TV D-pad remote is miserable. On the TV screen, Nihara displays a QR code side-by-side with login; scanning it with my already-authenticated phone approves the TV session in one tap.

---

Building Nihara turned a messy pile of incompatible smart home apps into a single system I actually enjoy using every day—and it doubled as a genuinely fun real-world Rust project covering async networking, UDP/MQTT protocols, WebAuthn, WebSockets, video streaming, and MCP.

---

## Frequently Asked Questions

### Why build a custom home automation app instead of using vendor apps?

Every smart device brand ships its own separate mobile app, login flow, and cloud service. Managing CCTV cameras, Atomberg fans, a Panasonic AC, WiZ smart lights, indoor cameras, and a TCL Smart TV meant jumping across 6–7 different apps just to do basic daily actions like turning off everything before bed.

### Why is Nihara written in Rust?

Rust with Axum, Tokio, and embedded SQLite compiles to a single lightweight binary with predictable memory usage and sub-millisecond local UDP latency. It runs comfortably on macOS during development and deploys cleanly to a Raspberry Pi 4B without heavy runtime overhead.

### Does Nihara work without an internet connection?

For local-protocol devices—Atomberg fans over LAN UDP, WiZ smart lights over UDP, TCL Smart TV over Wake-on-LAN and ADB, and RTSP/go2rtc camera streams—yes, commands stay completely on the local network. Cloud-only protocols like Panasonic MirAIe MQTT or optional AI chat use the internet when available.

### How does Nihara stream CCTV cameras without maxing out CPU?

Nihara integrates with `go2rtc` to relay RTSP streams over fMP4 and WebRTC without transcoding video on the hub. That keeps CPU usage near zero even when viewing a multi-camera grid on a browser, phone, or Android TV.

### Can AI assistants like Claude or Gemini control Nihara?

Yes. Nihara includes both a built-in natural-language AI chat drawer (supporting Gemini, OpenAI, and local Ollama) and a native Model Context Protocol (MCP) JSON-RPC 2.0 server at `POST /mcp` so MCP clients can inspect device states and trigger commands or scenes directly.
