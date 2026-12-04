<div align="center">
  <img src="src-tauri/icons/128x128@2x.png" alt="DroidTV Clean Portable" width="110" />
  <h1>DroidTV Clean Portable</h1>
  <p><strong>Debloat, privacidade, espelhamento e controlo remoto para Android TV e Google TV</strong></p>

  <p>
    <a href="https://github.com/ultronxcore-art/DroidTV-Clean-Portable/releases/latest">
      <img src="https://img.shields.io/github/v/release/ultronxcore-art/DroidTV-Clean-Portable?style=flat-square&color=3b82f6&label=Release" alt="Latest Release" />
    </a>
    <img src="https://img.shields.io/badge/Windows-x64%20Portable-0078D6?style=flat-square&logo=windows" alt="Windows x64" />
    <img src="https://img.shields.io/badge/macOS-Apple%20Silicon-000000?style=flat-square&logo=apple" alt="macOS Apple Silicon" />
    <img src="https://img.shields.io/badge/Tauri-v2-FFC131?style=flat-square&logo=tauri" alt="Tauri v2" />
  </p>
</div>

---

## O que faz o DroidTV Clean Portable?

Uma aplicação desktop **100% portátil** (não requer instalação, corre diretamente de qualquer pasta ou pen USB) para limpar telemetria, anúncios e *bloatware* de televisões e boxes **Android TV / Google TV** com segurança:

- **Ligação ADB rápida (Wi-Fi e USB):** Liga-te pelo IP da TV (`192.168.1.50:5555`) ou por cabo USB (`adb devices`), com histórico local portátil e nomes personalizados.
- **Deteção em 3 Camadas ([CleanYourTV](https://github.com/Gathin23/cleanyourtv)):**
  1. **Universal Android TV / Google TV** (telemetria, recomendações patrocinadas, relatórios de falhas).
  2. **Perfil da Marca (OEM):** Xiaomi, TCL, Sony, Philips, Hisense.
  3. **Pacotes do Sistema & Desativados:** Lista completa com filtro e reativação com 1 clique.
- **Regras de Segurança no Backend (Rust):**
  - **Proteção contra Ecrã Preto:** Impede desativar o launcher de origem se não existir um launcher alternativo instalado e ativo (ex.: Projectivy Launcher, FLauncher).
  - **Zona Vermelha:** Bloqueia pacotes críticos (`com.google.android.gms`, `com.android.vending`, `webview`, `systemui`, entradas HDMI/TV `*tvinput*`).
  - **Zona Amarela:** Pede confirmação explícita explicando o impacto (ex.: Chromecast Built-in, Google Assistant).
- **Apps de Terceiros:** Lista e permite desinstalar aplicações instaladas pelo utilizador (`pm list packages -3`).
- **Espelhamento (Scrcpy) + Comando Virtual:** Projeta o ecrã da TV no computador com resolução/bitrate configuráveis e envia comandos D-Pad, Voltar, Home, Volume e Power (inclusive com as setas do teclado).
- **Modo Turbo & Consola ADB:** Reduz escalas de animação (`0.5x` / `0x`), desativa anúncios personalizados e regista todos os comandos ADB em tempo real.

---

## Download

Descarrega a versão mais recente na página de [**Releases**](https://github.com/ultronxcore-art/DroidTV-Clean-Portable/releases/latest):

- **Windows (x64 Portable):** `DroidTV-Clean-Portable-windows-x64.zip`
- **macOS (Apple Silicon):** `DroidTV-Clean-Portable-macos-arm64.zip`

---

## Como Usar

### 1. Ativar a Depuração ADB na Android TV / Box
1. Na TV, vai a **Definições** -> **Sistema** -> **Acerca de** (ou *Sobre*).
2. Clica **7 vezes** seguidas em **Compilação** (*Build*) até aparecer *"Agora é um programador"*.
3. Volta atrás, entra em **Opções de Programador** e ativa **Depuração USB / Depuração de Rede (ADB)**.
4. Anota o endereço IP da TV (em *Definições -> Rede e Internet*).

### 2. Executar a Aplicação

#### Windows
1. Descompacta `DroidTV-Clean-Portable-windows-x64.zip` para qualquer pasta ou pen USB.
2. Executa **`droidtv-clean-portable.exe`** (o `adb.exe`, `scrcpy.exe` e respetivas DLLs já estão incluídos na pasta).

#### macOS (Apple Silicon)
1. Descompacta `DroidTV-Clean-Portable-macos-arm64.zip`.
2. Se o Gatekeeper bloquear a primeira abertura por a app não estar assinada, abre o **Terminal** na pasta onde descompactaste e executa uma única vez:
   ```bash
   xattr -cr "DroidTV Clean Portable.app"
   ```
3. Abre a aplicação **`DroidTV Clean Portable.app`**.

### 3. Ligar à TV e Limpar
1. Na barra superior da aplicação, introduz o IP da TV (ex.: `192.168.1.50:5555`) e clica em **Ligar**.
2. **Aceita o pedido de autorização ADB no ecrã da TV** (marca *"Permitir sempre a partir deste computador"*).
3. No separador **Sistema & Bloatware**, revê os pacotes **Seguros** detetados e clica em **Desativar** (reversível a qualquer momento no filtro **Desativados**).
4. Opcionalmente, usa o separador **Espelhamento & Comando** para controlar a TV ou **Consola ADB & Tweaks** para ativar o **Modo Turbo**.

---

## Compilação Local (Opcional)

Se quiseres compilar a partir do código-fonte:

- **Requisitos:** Node.js 20+, Rust (`rustup`), e os binários `adb` e `scrcpy` em `src-tauri/binaries/` conforme descrito em [agent.md](agent.md).

```bash
npm install
npm run tauri dev     # Modo desenvolvimento
npm run tauri build   # Build de produção
```

---

## Créditos
- Base de dados de debloat inspirada em [Gathin23/cleanyourtv](https://github.com/Gathin23/cleanyourtv)
- Espelhamento via [Genymobile/scrcpy](https://github.com/Genymobile/scrcpy)
- Construído com [Tauri v2](https://v2.tauri.app/) e Tailwind CSS
