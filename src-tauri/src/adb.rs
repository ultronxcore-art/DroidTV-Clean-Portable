use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use std::process::Command;
use tauri::{AppHandle, Manager};

const STOCK_LAUNCHERS: &[&str] = &[
    "com.google.android.tvlauncher",
    "com.google.android.apps.tv.launcherx",
];

const ALT_LAUNCHERS: &[&str] = &[
    "com.spocky.projengmenu",       // Projectivy Launcher
    "me.efesser.flauncher",         // FLauncher
    "com.wolf.firelauncher",        // Wolf Launcher
    "ca.dstudio.atvlauncher.free",  // ATV Launcher Free
    "ca.dstudio.atvlauncher.pro",   // ATV Launcher Pro
    "com.sflauncher.app",           // Sideload / SF Launcher
    "app.dispatchlauncher.android", // Dispatch Launcher
];

const PROTECTED_PACKAGES: &[&str] = &[
    "com.google.android.gms",
    "com.android.vending",
    "com.google.android.webview",
    "com.android.webview",
    "com.android.systemui",
    "com.android.settings",
    "org.droidtv.playtv",
];

const PROTECTED_PREFIXES: &[&str] = &[
    "com.sony.dtv.tvinput",
    "org.droidtv.ambilight",
];

#[derive(Debug, Serialize, Deserialize)]
pub struct DeviceInfo {
    pub target: String,
    pub manufacturer: String,
    pub model: String,
    pub android_version: String,
    pub sdk_version: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PackageList {
    pub third_party: Vec<String>,
    pub system: Vec<String>,
    pub disabled: Vec<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CommandResult {
    pub command: String,
    pub stdout: String,
    pub stderr: String,
    pub success: bool,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AdbDevice {
    pub serial: String,
    pub status: String,
    pub connection_type: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CleanYourTvUpdateInfo {
    pub latest_sha: String,
    pub commit_date: String,
    pub commit_message: String,
    pub update_available: bool,
}

/// Resolve o caminho do binário sidecar (adb ou scrcpy) junto ao executável portátil.
/// Em produção Tauri v2, pode ser complementado com `app.shell().sidecar("adb")`.
fn resolve_binary(name: &str) -> String {
    #[cfg(target_os = "windows")]
    let exe_name = format!("{}.exe", name);
    #[cfg(not(target_os = "windows"))]
    let exe_name = name.to_string();

    if let Ok(current_exe) = std::env::current_exe() {
        if let Some(dir) = current_exe.parent() {
            let bin_subdir = dir.join("bin").join(&exe_name);
            if bin_subdir.exists() {
                return bin_subdir.to_string_lossy().to_string();
            }
            let local_bin = dir.join(&exe_name);
            if local_bin.exists() {
                return local_bin.to_string_lossy().to_string();
            }
        }
    }
    exe_name
}

fn run_adb(args: &[&str]) -> Result<CommandResult, String> {
    let adb_bin = resolve_binary("adb");
    let mut cmd = Command::new(&adb_bin);
    cmd.args(args);

    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x08000000); // CREATE_NO_WINDOW
    }

    let output = cmd
        .output()
        .map_err(|e| format!("Falha ao executar '{}': {}", adb_bin, e))?;

    Ok(CommandResult {
        command: format!("adb {}", args.join(" ")),
        stdout: String::from_utf8_lossy(&output.stdout).trim().to_string(),
        stderr: String::from_utf8_lossy(&output.stderr).trim().to_string(),
        success: output.status.success(),
    })
}

fn is_protected_package(pkg: &str) -> bool {
    if PROTECTED_PACKAGES.contains(&pkg) {
        return true;
    }
    if pkg.contains("tvinput") {
        return true;
    }
    PROTECTED_PREFIXES.iter().any(|prefix| pkg.starts_with(prefix))
}

/// Lista dispositivos atualmente ligados via USB ou Wi-Fi (`adb devices`).
#[tauri::command]
pub fn adb_devices() -> Result<Vec<AdbDevice>, String> {
    let res = run_adb(&["devices"])?;
    if !res.success {
        return Err(if res.stderr.is_empty() {
            res.stdout
        } else {
            res.stderr
        });
    }

    let devices = res
        .stdout
        .lines()
        .skip(1)
        .filter_map(|line| {
            let parts: Vec<&str> = line.split_whitespace().collect();
            if parts.len() >= 2 {
                let serial = parts[0].to_string();
                let status = parts[1].to_string();
                let connection_type = if serial.contains(':') {
                    "wifi".to_string()
                } else {
                    "usb".to_string()
                };
                Some(AdbDevice {
                    serial,
                    status,
                    connection_type,
                })
            } else {
                None
            }
        })
        .collect();

    Ok(devices)
}

#[tauri::command]
pub fn adb_connect(ip_port: String) -> Result<CommandResult, String> {
    let target = if ip_port.contains(':') {
        ip_port
    } else {
        format!("{}:5555", ip_port.trim())
    };
    run_adb(&["connect", &target])
}

#[tauri::command]
pub fn adb_disconnect(target: String) -> Result<CommandResult, String> {
    run_adb(&["disconnect", &target])
}

#[tauri::command]
pub fn get_device_info(target: String) -> Result<DeviceInfo, String> {
    let getprop = |prop: &str| -> String {
        run_adb(&["-s", &target, "shell", "getprop", prop])
            .map(|r| r.stdout)
            .unwrap_or_default()
    };

    Ok(DeviceInfo {
        target: target.clone(),
        manufacturer: getprop("ro.product.manufacturer"),
        model: getprop("ro.product.model"),
        android_version: getprop("ro.build.version.release"),
        sdk_version: getprop("ro.build.version.sdk"),
    })
}

fn parse_pm_list(output: &str) -> Vec<String> {
    output
        .lines()
        .filter_map(|line| line.strip_prefix("package:"))
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .collect()
}

#[tauri::command]
pub fn list_packages(target: String) -> Result<PackageList, String> {
    let third_party = parse_pm_list(&run_adb(&["-s", &target, "shell", "pm", "list", "packages", "-3"])?.stdout);
    let system = parse_pm_list(&run_adb(&["-s", &target, "shell", "pm", "list", "packages", "-s"])?.stdout);
    let disabled = parse_pm_list(&run_adb(&["-s", &target, "shell", "pm", "list", "packages", "-d"])?.stdout);

    Ok(PackageList {
        third_party,
        system,
        disabled,
    })
}

/// Desinstalação completa — permitida apenas para apps de terceiros.
#[tauri::command]
pub fn uninstall_third_party_app(target: String, package_name: String) -> Result<CommandResult, String> {
    if is_protected_package(&package_name) {
        return Err(format!(
            "Bloqueado por segurança: '{}' pertence à Zona Protegida do sistema.",
            package_name
        ));
    }

    let pkgs = list_packages(target.clone())?;
    if !pkgs.third_party.contains(&package_name) {
        return Err(format!(
            "'{}' não é uma app de terceiros. Usa a desativação reversível (pm disable-user) para pacotes de sistema.",
            package_name
        ));
    }

    run_adb(&["-s", &target, "uninstall", &package_name])
}

/// Desativação reversível para pacotes de sistema/OEM com Proteção contra Ecrã Preto.
#[tauri::command]
pub fn disable_system_package(target: String, package_name: String) -> Result<CommandResult, String> {
    if is_protected_package(&package_name) {
        return Err(format!(
            "Bloqueado por segurança: '{}' é um pacote crítico protegido.",
            package_name
        ));
    }

    // Proteção contra Ecrã Preto no Launcher
    if STOCK_LAUNCHERS.contains(&package_name.as_str()) {
        let enabled_output = run_adb(&["-s", &target, "shell", "pm", "list", "packages", "-e"])?.stdout;
        let enabled_pkgs = parse_pm_list(&enabled_output);
        let has_alt_launcher = ALT_LAUNCHERS
            .iter()
            .any(|alt| enabled_pkgs.iter().any(|p| p == alt));

        if !has_alt_launcher {
            return Err(
                "Proteção contra Ecrã Preto: Instala e ativa primeiro um launcher alternativo (ex: Projectivy Launcher ou FLauncher) antes de desativar o launcher de origem."
                    .to_string(),
            );
        }
    }

    run_adb(&[
        "-s",
        &target,
        "shell",
        "pm",
        "disable-user",
        "--user",
        "0",
        &package_name,
    ])
}

/// Reativa um pacote previamente desativado.
#[tauri::command]
pub fn enable_package(target: String, package_name: String) -> Result<CommandResult, String> {
    run_adb(&["-s", &target, "shell", "pm", "enable", &package_name])
}

/// Envia eventos de comando remoto da TV (ex: 19=Up, 20=Down, 21=Left, 22=Right, 23=OK, 3=Home, 4=Back).
#[tauri::command]
pub fn send_tv_keyevent(target: String, keycode: u16) -> Result<CommandResult, String> {
    let code = keycode.to_string();
    run_adb(&["-s", &target, "shell", "input", "keyevent", &code])
}

/// Aplica tweaks de fluidez (escalas de animação e bandeira de anúncios personalizados).
#[tauri::command]
pub fn apply_turbo_tweaks(target: String, scale: String) -> Result<Vec<CommandResult>, String> {
    let mut results = Vec::new();
    results.push(run_adb(&["-s", &target, "shell", "settings", "put", "global", "window_animation_scale", &scale])?);
    results.push(run_adb(&["-s", &target, "shell", "settings", "put", "global", "transition_animation_scale", &scale])?);
    results.push(run_adb(&["-s", &target, "shell", "settings", "put", "global", "animator_duration_scale", &scale])?);
    results.push(run_adb(&["-s", &target, "shell", "settings", "put", "secure", "tv_home_personalized_ads_enabled", "0"])?);
    Ok(results)
}

/// Inicia o espelhamento da TV via Scrcpy numa janela separada.
#[tauri::command]
pub fn start_scrcpy(
    _app: AppHandle,
    target: String,
    max_size: Option<u32>,
    bitrate_mbps: Option<u32>,
    no_audio: Option<bool>,
) -> Result<String, String> {
    let scrcpy_bin = resolve_binary("scrcpy");
    let mut cmd = Command::new(&scrcpy_bin);
    cmd.env("ADB", resolve_binary("adb"));
    cmd.args(["-s", &target, "--window-title", &format!("DroidTV Mirror — {}", target)]);

    // Garante que scrcpy-server é encontrado em bin/ (Windows), junto ao exe, ou em Resources (macOS)
    if let Ok(current_exe) = std::env::current_exe() {
        if let Some(dir) = current_exe.parent() {
            let in_bin = dir.join("bin").join("scrcpy-server");
            let beside_exe = dir.join("scrcpy-server");
            let macos_resources = dir.join("../Resources/scrcpy-server");
            if in_bin.exists() {
                cmd.env("SCRCPY_SERVER_PATH", in_bin);
            } else if beside_exe.exists() {
                cmd.env("SCRCPY_SERVER_PATH", beside_exe);
            } else if macos_resources.exists() {
                cmd.env("SCRCPY_SERVER_PATH", macos_resources);
            }
        }
    }

    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x08000000); // CREATE_NO_WINDOW
    }

    if let Some(size) = max_size {
        cmd.args(["--max-size", &size.to_string()]);
    }
    if let Some(mbps) = bitrate_mbps {
        cmd.args(["--video-bit-rate", &format!("{}M", mbps)]);
    }
    if no_audio.unwrap_or(false) {
        cmd.arg("--no-audio");
    }

    cmd.spawn()
        .map_err(|e| format!("Falha ao iniciar Scrcpy ('{}'): {}", scrcpy_bin, e))?;

    Ok(format!("Scrcpy iniciado para {}", target))
}

/// Verifica se existem atualizações no repositório Gathin23/cleanyourtv no GitHub.
#[tauri::command]
pub async fn check_cleanyourtv_updates(current_sha: Option<String>) -> Result<CleanYourTvUpdateInfo, String> {
    let client = reqwest::Client::builder()
        .user_agent("DroidTV-Clean-Portable/1.0")
        .build()
        .map_err(|e| format!("Erro ao criar cliente HTTP: {}", e))?;

    let url = "https://api.github.com/repos/Gathin23/cleanyourtv/commits?per_page=1";
    let resp = client
        .get(url)
        .send()
        .await
        .map_err(|e| format!("Sem ligação ao GitHub (a usar fallback offline): {}", e))?;

    if !resp.status().is_success() {
        return Err(format!("GitHub API devolveu estado HTTP {}", resp.status()));
    }

    let commits: serde_json::Value = resp
        .json()
        .await
        .map_err(|e| format!("Erro ao ler resposta JSON do GitHub: {}", e))?;

    let latest = commits
        .get(0)
        .ok_or_else(|| "Nenhum commit encontrado no repositório CleanYourTV.".to_string())?;

    let latest_sha = latest["sha"].as_str().unwrap_or_default().to_string();
    let commit_date = latest["commit"]["committer"]["date"]
        .as_str()
        .unwrap_or_default()
        .to_string();
    let commit_message = latest["commit"]["message"]
        .as_str()
        .unwrap_or_default()
        .lines()
        .next()
        .unwrap_or_default()
        .to_string();

    let update_available = match current_sha {
        Some(ref sha) if !sha.is_empty() => sha != &latest_sha,
        _ => true,
    };

    Ok(CleanYourTvUpdateInfo {
        latest_sha,
        commit_date,
        commit_message,
        update_available,
    })
}

fn resolve_state_file(app: &AppHandle, writable: bool) -> PathBuf {
    let filename = "droidtv_clean_state.json";

    // Preferir pasta portátil data/ junto ao executável (ideal para pen USB; no macOS usa Application Support para não alterar a .app assinada)
    #[cfg(not(target_os = "macos"))]
    if let Ok(current_exe) = std::env::current_exe() {
        if let Some(dir) = current_exe.parent() {
            let data_dir = dir.join("data");
            let data_path = data_dir.join(filename);
            let legacy_path = dir.join(filename);

            if !writable {
                if data_path.exists() {
                    return data_path;
                }
                if legacy_path.exists() {
                    return legacy_path;
                }
            }
            if writable {
                if std::fs::create_dir_all(&data_dir).is_ok()
                    && std::fs::OpenOptions::new()
                        .create(true)
                        .append(true)
                        .open(&data_path)
                        .is_ok()
                {
                    return data_path;
                }
            }
        }
    }

    if let Ok(app_data) = app.path().app_data_dir() {
        let _ = std::fs::create_dir_all(&app_data);
        return app_data.join(filename);
    }

    PathBuf::from(filename)
}

#[tauri::command]
pub fn load_app_state(app: AppHandle) -> Result<String, String> {
    let path = resolve_state_file(&app, false);
    if !path.exists() {
        return Ok("{}".to_string());
    }
    std::fs::read_to_string(&path).map_err(|e| format!("Erro ao ler estado local: {}", e))
}

#[tauri::command]
pub fn save_app_state(app: AppHandle, state_json: String) -> Result<(), String> {
    let path = resolve_state_file(&app, true);
    std::fs::write(&path, state_json).map_err(|e| format!("Erro ao guardar estado local: {}", e))
}
