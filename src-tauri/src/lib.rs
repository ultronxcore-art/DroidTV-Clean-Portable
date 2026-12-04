mod adb;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            adb::adb_connect,
            adb::adb_disconnect,
            adb::adb_devices,
            adb::get_device_info,
            adb::list_packages,
            adb::uninstall_third_party_app,
            adb::disable_system_package,
            adb::enable_package,
            adb::send_tv_keyevent,
            adb::apply_turbo_tweaks,
            adb::start_scrcpy,
            adb::check_cleanyourtv_updates,
            adb::load_app_state,
            adb::save_app_state,
        ])
        .run(tauri::generate_context!())
        .expect("Erro ao executar DroidTV Clean Portable");
}
