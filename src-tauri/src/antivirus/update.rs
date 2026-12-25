use specta::specta;
use tauri::{command, Emitter};

use crate::{
    helpers::{
        history::append_update_history, log::{initialize_log, log_err, log_info}, new_id, path::{check_freshclam_config, get_freshclam_config, get_freshclam_path}, settings::get_settings_as_string, silent_command,
    }, system::backend_errors, types::{
        enums::{antivirus::FreshclamStatus, history::{HistoryDetails, HistoryStatus, HistoryType, LogCategory}, settings::SettingKeyString}, structs::history::HistoryItem,
    },
};

#[command]
#[specta(result)]
pub fn update_definitions(app: tauri::AppHandle) -> Result<(), String> {
    let init = initialize_log(&app, LogCategory::Update)?;
    let log_id = init.id.clone();
    let log_file = init.file.clone();

    append_update_history(
        &app,
        HistoryItem {
            id: new_id(),
            timestamp: chrono::Utc::now().to_rfc3339(),
            action: Some(HistoryType::DefUpdateStart),
            details: Some(HistoryDetails::DefUpdateStart),
            status: HistoryStatus::Success,
            category: Some(LogCategory::Update),
            log_id: Some(log_id.clone()),
            scan_type: None,
            threat_count: None,
            scan_result: None,
        },
        &log_file,
    );
    let custom_path = get_settings_as_string(
        &app,
        SettingKeyString::ClamAvPath,
    )?;
    let config_path = get_settings_as_string(&app, SettingKeyString::FreshclamPath)?;
    let freshclam_config = get_freshclam_config(config_path)?;
    let freshclam = get_freshclam_path(custom_path)?;
    std::thread::spawn(move || {
        let _ = app.emit("freshclam:start", ()).map_err(|e| e.to_string());

        let mut cmd = silent_command(&freshclam);
        cmd.arg("--stdout");
        if let Some(config) = freshclam_config {
            cmd.arg("--config-file").arg(config);
        }
        let output = cmd.output();
        match output {
            Ok(out) => {
                let stdout = String::from_utf8_lossy(&out.stdout);
                let stderr = String::from_utf8_lossy(&out.stderr);
                let exit_code = out.status.code().unwrap_or(-1);

                if !stdout.is_empty() {
                    let stdout_str = stdout.to_string();
                    log_info(&log_file, &stdout_str);
                }
                if !stderr.is_empty() {
                    let stderr_str = stderr.to_string();
                    let _ = app.emit("freshclam:error", &stderr_str)
                        .map_err(|e| e.to_string());
                    log_err(&log_file, &stderr_str);
                }

                let status = match exit_code {
                    0 => HistoryStatus::Success,
                    1 => HistoryStatus::Warning,
                    _ => HistoryStatus::Error,
                };
                append_update_history(
                    &app,
                    HistoryItem {
                        id: new_id(),
                        timestamp: chrono::Utc::now().to_rfc3339(),
                        action: Some(HistoryType::DefUpdateFinish),
                        details: Some(HistoryDetails::DefUpdateFinish { exit_code }),
                        status,
                        category: Some(LogCategory::Update),
                        log_id: Some(log_id),
                        scan_type: None,
                        threat_count: None,
                        scan_result: None,
                    },
                    &log_file,
                );
                let _ = app.emit("freshclam:done", exit_code)
                    .map_err(|e| e.to_string());
            }
            Err(e) => {
                let error_msg = e.to_string();
                let _ = app.emit("freshclam:error", &error_msg)
                    .map_err(|e| e.to_string());
                log_err(&log_file, &error_msg);

                append_update_history(
                    &app,
                    HistoryItem {
                        id: new_id(),
                        timestamp: chrono::Utc::now().to_rfc3339(),
                        action: Some(HistoryType::DefUpdateError),
                        details: Some(HistoryDetails::DefUpdateError { err: error_msg }),
                        status: HistoryStatus::Error,
                        category: Some(LogCategory::Update),
                        log_id: Some(log_id),
                        scan_type: None,
                        threat_count: None,
                        scan_result: None,
                    },
                    &log_file,
                );
            }
        }
    });

    Ok(())
}

#[command]
#[specta(result)]
pub fn get_clamav_version(app: tauri::AppHandle) -> Result<String, String> {
    let custom_path = get_settings_as_string(
        &app,
        SettingKeyString::ClamAvPath,
    )?;
    let config_path = get_settings_as_string(&app, SettingKeyString::FreshclamPath)?;
    let freshclam_config = get_freshclam_config(config_path)?;
    let freshclam = get_freshclam_path(custom_path)?;
    let mut cmd = silent_command(&freshclam);
    cmd.arg("--stdout");
    if let Some(config) = freshclam_config {
        cmd.arg("--config-file").arg(config);
    }
    let output = cmd.output().map_err(|e| e.to_string())?;
    Ok(String::from_utf8_lossy(&output.stdout).trim().to_string())
}

#[tauri::command]
#[specta::specta]
pub fn get_freshclam_status(
    app: tauri::AppHandle
) -> Result<FreshclamStatus, String> {
    let config_path = get_settings_as_string(
        &app,
        SettingKeyString::FreshclamPath
    )?;
    match get_freshclam_config(config_path)? {
        Some(path) => check_freshclam_config(&path),
        None => Err(backend_errors::NO_AUTO_FRESHCLAM_CONF_DETECTION.into()),
        // "Automatic Freshclam config detection is not implemented"
    }
}