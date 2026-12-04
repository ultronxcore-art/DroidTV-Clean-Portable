# DroidTV Clean Portable — Guia de Desenvolvimento (agent.md)

Este documento define a arquitetura, requisitos funcionais, regras de segurança e plano de implementação para construir o **DroidTV Clean Portable**, uma aplicação desktop **portátil** para **Windows (x64)** e **macOS (Apple Silicon / Intel)** focada em limpeza (*debloat*), privacidade e controlo remoto de dispositivos **Android TV e Android TV Boxes**.

---

## 1. Visão Geral & Stack Tecnológica

- **Framework Desktop:** Tauri v2 (executável leve, sem instalação obrigatória, usa WebView nativa).
- **Backend:** Rust (`src-tauri/src/`), responsável por executar processos `adb` e `scrcpy` como *sidecars* e gerir a lógica de segurança.
- **Frontend:** HTML5 + Tailwind CSS + Vanilla JS (ou React + Vite + Tailwind), interface escura moderna inspirada em Windows 11 / macOS.
- **Portabilidade:**
  - **Windows:** Pasta portátil (`.exe` + `adb.exe` + `scrcpy.exe` + `scrcpy-server` + DLLs) capaz de correr diretamente de uma pen USB.
  - **macOS:** Bundle `.app` autocontido com os binários empacotados em `Contents/MacOS` e `scrcpy-server` em `Contents/Resources`.
- **Base de Dados de Debloat:** Integração com o repositório open-source **CleanYourTV (`Gathin23/cleanyourtv`)**, com verificação automática de atualizações via GitHub API e ficheiro offline em `src/data/cleanyourtv_fallback.json`.

---

## 2. Estrutura de Pastas do Projeto

```text
DroidTV Clean Portable/
├── agent.md
├── package.json
├── .github/
│   └── workflows/
│       └── build-portable.yml
├── src/
│   ├── index.html
│   ├── main.js (ou App.tsx)
│   ├── styles.css
│   └── data/
│       └── cleanyourtv_fallback.json
└── src-tauri/
    ├── Cargo.toml
    ├── tauri.conf.json
    ├── binaries/                  # Sidecars locais (não versionar no Git)
    └── src/
        ├── main.rs
        ├── lib.rs
        └── adb.rs
```

---

## 3. Requisitos Funcionais

### 3.1 Ligação ADB (Foco em Wi-Fi)
- Campo principal na barra superior para ligar por IP e porta (ex.: `192.168.1.50:5555`).
- Histórico local (guardado em ficheiro JSON junto ao executável ou `app_data_dir`) das TVs/Boxes ligadas recentemente com nome personalizado.
- Suporte secundário para dispositivos ligados por cabo USB (`adb devices`).
- Deteção automática das propriedades do dispositivo logo após a ligação:
  - `ro.product.manufacturer`
  - `ro.product.model`
  - `ro.build.version.release`
  - `ro.build.version.sdk`

### 3.2 Gestão de Pacotes & Regra Estrita (Uninstall vs. Disable)
1. **Apps de Terceiros (`pm list packages -3`):**
   - Permitir **desinstalação completa** (`adb -s <target> uninstall <package>`).
   - Mostrar claramente no UI a ação "Desinstalar" (irreversível sem voltar a instalar o APK).
2. **Apps de Sistema, Telemetria e Bloatware OEM (`pm list packages -s`):**
   - Usar **sempre desativação reversível** por defeito: `adb -s <target> shell pm disable-user --user 0 <package>`.
   - Permitir reativar qualquer pacote desativado com um clique: `adb -s <target> shell pm enable <package>`.
   - Listar pacotes atualmente desativados (`pm list packages -d`) num filtro próprio para fácil restauro.

### 3.3 Deteção Automática em 3 Camadas (CleanYourTV)
Ao ligar uma TV/Box, cruzar os pacotes realmente instalados (`pm list packages`) com:
1. **Camada 1 — Universal Android TV / Google TV:** Telemetria Google, recomendações patrocinadas, `bugreportsender`, `feedback`, `printspooler`.
2. **Camada 2 — Perfil da Marca (OEM):** Matching case-insensitive por `manufacturer` (Xiaomi, TCL, Sony, Philips, Hisense, Skyworth, NVIDIA).
3. **Camada 3 — Perfil de Modelo Específico:** Regras ou avisos particulares do modelo (carregados das listas atualizadas do CleanYourTV).

### 3.4 Sincronização Automática com CleanYourTV
- Botão **"Verificar Atualizações das Listas"** (e verificação opcional silenciosa no arranque).
- Consultar a API do GitHub para `Gathin23/cleanyourtv` (`commits` ou `releases/latest`).
- Comparar o SHA/tag guardado localmente com o remoto; se houver novidades, descarregar as listas atualizadas para cache local.
- Se não houver ligação à internet ou a API atingir *rate-limit*, usar automaticamente `src/data/cleanyourtv_fallback.json`.

### 3.5 Espelhamento de Ecrã (Scrcpy) + Comando Virtual de TV
- Botão para iniciar `scrcpy` contra o IP/serial ativo, com opções configuráveis:
  - Resolução máxima (`--max-size 1280` ou `1920`).
  - Bitrate (`--video-bit-rate 4M` / `8M`).
  - Áudio (`--no-audio` opcional para boxes mais lentas).
- Painel lateral de **Comando Virtual** que envia eventos via `adb shell input keyevent`:
  - D-Pad: Cima (`19`), Baixo (`20`), Esquerda (`21`), Direita (`22`), OK/Centro (`23`).
  - Navegação: Voltar (`4`), Home (`3`), Menu (`82`).
  - Multimédia/Sistema: Volume + (`24`), Volume - (`25`), Mute (`164`), Power (`26`), Play/Pause (`85`).

### 3.6 Tweaks de Fluidez (Modo Turbo) & Consola ADB
- Botão opcional para ajustar escalas de animação (`0.5` ou `0`):
  - `settings put global window_animation_scale 0.5`
  - `settings put global transition_animation_scale 0.5`
  - `settings put global animator_duration_scale 0.5`
- Desativação de anúncios personalizados:
  - `settings put secure tv_home_personalized_ads_enabled 0`
- Separador **Consola ADB** em tempo real que regista todos os comandos executados e o respetivo `stdout`/`stderr`.

---

## 4. Regras de Segurança Obrigatórias (Backend + Frontend)

Estas regras **devem ser validadas no backend em Rust** (não apenas no UI):

1. **Proteção contra Ecrã Preto (Launcher):**
   - Nunca permitir desativar `com.google.android.tvlauncher` ou `com.google.android.apps.tv.launcherx` sem verificar primeiro que existe pelo menos **um launcher alternativo instalado e ativo** no dispositivo (ex.: `com.spocky.projengmenu` [Projectivy], `me.efesser.flauncher` [FLauncher], `com.wolf.firelauncher`, `ca.dstudio.atvlauncher.free`).
   - Se nenhum launcher alternativo estiver ativo, bloquear a operação e devolver um erro claro ao utilizador.

2. **Zona Vermelha (Pacotes Protegidos):**
   - Bloquear desativação/desinstalação de pacotes críticos do sistema:
     - `com.google.android.gms` (Google Play Services)
     - `com.android.vending` (Play Store)
     - `com.google.android.webview` / `com.android.webview`
     - `com.android.systemui`
     - Pacotes de entradas HDMI/TV (`*tvinput*`, `org.droidtv.playtv`, `org.droidtv.ambilight*`)
     - Setup Wizard (`com.google.android.tungsten.setupwraith` só deve ser tocado com aviso explícito).

3. **Pacotes com Aviso de Funcionalidade (Zona Amarela):**
   - Exigir confirmação explícita e explicar o impacto antes de desativar:
     - `com.google.android.apps.mediashell` -> Desativa **Chromecast Built-in**.
     - `com.google.android.katniss` -> Desativa **Google Assistant / Microfone do comando**.

---

## 5. Configuração Tauri v2 (Sidecars)

Em `src-tauri/tauri.conf.json`, configurar `bundle.externalBin`:

```json
{
  "bundle": {
    "externalBin": [
      "binaries/adb",
      "binaries/scrcpy"
    ]
  }
}
```

Convenção de nomes em `src-tauri/binaries/` para desenvolvimento local:
- Windows x64: `adb-x86_64-pc-windows-msvc.exe` e `scrcpy-x86_64-pc-windows-msvc.exe`
- macOS ARM64: `adb-aarch64-apple-darwin` e `scrcpy-aarch64-apple-darwin`
- macOS Intel: `adb-x86_64-apple-darwin` e `scrcpy-x86_64-apple-darwin`

No `Cargo.toml`, incluir as dependências principais:
- `tauri = { version = "2", features = [] }`
- `tauri-plugin-shell = "2"`
- `serde = { version = "1", features = ["derive"] }`
- `serde_json = "1"`
- `reqwest = { version = "0.12", features = ["json", "rustls-tls"] }`
- `tokio = { version = "1", features = ["full"] }`

---

## 6. Plano de Implementação Passo a Passo (Para o Agente)

1. Inicializar o projeto Tauri v2 (`npm create tauri-app@latest`) preservando `src/data/cleanyourtv_fallback.json`, `src-tauri/src/adb.rs` e `.github/workflows/build-portable.yml`.
2. Configurar `Cargo.toml`, `tauri.conf.json` e permissões (`capabilities/default.json`) para permitir execução de sidecars (`shell:allow-execute`, `shell:allow-spawn`).
3. Registar todos os comandos de `adb.rs` no `tauri::generate_handler![]` em `src-tauri/src/lib.rs`.
4. Construir o Frontend com 4 separadores principais:
   - **Sistema & Bloatware** (com badges de risco, filtros por camada/marca e botão Disable/Enable).
   - **Apps de Terceiros** (com botão Uninstall).
   - **Espelhamento & Comando** (controlos Scrcpy + D-Pad virtual).
   - **Consola ADB & Tweaks** (logs em tempo real + Modo Turbo + botão Atualizar Listas CleanYourTV).
5. Validar compilação local (`cargo check` e `npm run build`) e confirmar compatibilidade com o workflow `.github/workflows/build-portable.yml`.
