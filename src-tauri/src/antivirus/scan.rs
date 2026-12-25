use specta::specta;
use std::path::PathBuf;
use tauri::{command, Emitter, Manager};

use crate::{
    helpers::{
        history::append_scan_history, log::{initialize_log_with_id, log_err}, matcher::apply_exclusions, new_id, path::get_clamav_path, resolve_command, scan::{
            SCAN_PROCESS, estimate_total_files, fetch_custom_scan_args, get_main_paths, get_root_path, run_scan
        }, settings::get_settings_as_string, silent_command
    }, system::backend_errors::{self}, types::{
        enums::{
            antivirus::ScanType, history::{HistoryDetails, HistoryStatus, HistoryType, LogCategory}, settings::SettingKeyString
        }, structs::{StartupScan, history::HistoryItem},
    }
};

#[command]
#[specta]
pub fn get_startup_scan(state: tauri::State<StartupScan>) -> StartupScan {
    state.inner().clone()
}

#[command]
#[specta(result)]
pub fn start_main_scan(app: tauri::AppHandle, args: Option<Vec<String>>) -> Result<(), String> {
    #[cfg(debug_assertions)]{
        println!("Running Main Scan");
        println!("-----------------")
    }
    let log_id = new_id();
    let log =
        initialize_log_with_id(&app, LogCategory::Scan, &log_id).map_err(|e| e.to_string())?;
    let log_file = log.file;
    let paths = get_main_paths(app.path());
    append_scan_history(
        &app,
        HistoryItem {
            id: new_id(),
            timestamp: chrono::Utc::now().to_rfc3339(),
            action: Some(HistoryType::ScanStart),
            details: Some(HistoryDetails::ScanStart { scan_type: ScanType::Main }),
            status: HistoryStatus::Success,
            category: Some(LogCategory::Scan),
            log_id: Some(log_id.clone()),
            scan_type: Some(ScanType::Main),
            threat_count: None,
            scan_result: None,
        },
        &log_file,
    );
    let mut scan_args: Vec<String> = if let Some(args) = args {
        args
    } else {
        vec![
            "--recursive".to_string(),
            "--heuristic-alerts".to_string(),
            "--alert-encrypted".to_string(),
            "--max-filesize=100M".to_string(),
            "--max-scansize=400M".to_string(),
            "--verbose".to_string(),
            "--no-summary".to_string(),
        ]
    };
    apply_exclusions(&app, &mut scan_args)?;
    #[cfg(debug_assertions)]
    for arg in scan_args.clone() {
        println!("Main scan argument: {}", arg);
    }
    let custom_path = get_settings_as_string(
        &app,
        SettingKeyString::ClamAvPath,
    )?;
    std::thread::spawn(move || {
        let scanner = match get_clamav_path(custom_path) {
            Ok(cmd) => cmd,
            Err(e) => {
                let _ = app.emit("clamscan:error", &e);
                log_err(&log_file, &e);
                return;
            }
        };
        let mut cmd = silent_command(&scanner);
        cmd.args(&scan_args);
        let total_files = estimate_total_files(&paths);
        let _ = app.emit("clamscan:total", total_files)
            .map_err(|e| e.to_string());
        for path in paths {
            cmd.arg(path);
        }
        if let Err(e) = run_scan(app.clone(), log_id, cmd, ScanType::Main) {
            let _ = app.emit("clamscan:error", &e.to_string())
                .map_err(|e| e.to_string());
            log_err(&log_file, &e.to_string());
        }
    });

    Ok(())
}

#[command]
#[specta(result)]
pub fn start_full_scan(app: tauri::AppHandle) -> Result<(), String> {
    #[cfg(debug_assertions)]{
        println!("Running Full Scan");
        println!("-----------------")
    }
    let log_id = new_id();
    let log =
        initialize_log_with_id(&app, LogCategory::Scan, &log_id).map_err(|e| e.to_string())?;
    let log_file = log.file;
    append_scan_history(
        &app,
        HistoryItem {
            id: new_id(),
            timestamp: chrono::Utc::now().to_rfc3339(),
            action: Some(HistoryType::ScanStart),
            details: Some(HistoryDetails::ScanStart { scan_type: ScanType::Full }),
            status: HistoryStatus::Success,
            category: Some(LogCategory::Scan),
            log_id: Some(log_id.clone()),
            scan_type: Some(ScanType::Full),
            threat_count: None,
            scan_result: None,
        },
        &log_file,
    );
    let mut args: Vec<String> = vec![
        "--recursive".to_string(),
        "--cross-fs=yes".to_string(),
        "--heuristic-alerts".to_string(),
        "--alert-encrypted".to_string(),
        "--no-summary".to_string(),
    ];
    apply_exclusions(&app, &mut args)?;
    let custom_path = get_settings_as_string(
        &app,
        SettingKeyString::ClamAvPath,
    )?;
    std::thread::spawn(move || {
        let root = get_root_path();
        let scanner = match get_clamav_path(custom_path) {
            Ok(cmd) => cmd,
            Err(e) => {
                let _ = app.emit("clamscan:error", &e);
                log_err(&log_file, &e);
                return;
            }
        };
        let mut cmd = silent_command(&scanner);
        cmd.args(&args).arg(root);
        if let Err(e) = run_scan(app.clone(), log_id, cmd, ScanType::Full) {
            let _ = app.emit("clamscan:error", &e.to_string())
                .map_err(|e| e.to_string());
            log_err(&log_file, &e.to_string());
        }
    });

    Ok(())
}

#[command]
#[specta(result)]
pub fn start_custom_scan(
    app: tauri::AppHandle,
    paths: Vec<String>,
    args: Option<Vec<String>>,
) -> Result<(), String> {
    #[cfg(debug_assertions)]{
        println!("Running Custom / File Scan");
        println!("-----------------")
    }
    if paths.is_empty() {
        return Err(backend_errors::NO_SCAN_TARGETS.into());
    }
    let log_id = new_id();
    let log =
        initialize_log_with_id(&app, LogCategory::Scan, &log_id).map_err(|e| e.to_string())?;
    let log_file = log.file;
    let resolved_paths: Vec<PathBuf> = paths.iter().map(PathBuf::from).collect();
    for path in &resolved_paths {
        if !path.try_exists().unwrap_or(false) {
            return Err(serde_json::json!({
                "code": backend_errors::NO_PATH,
                "params": { "path": path }
            }).to_string());
        }
        if !path.is_file() && !path.is_dir() {
            return Err(serde_json::json!({
                "code": backend_errors::INVALID_SCAN,
                "params": { "path": path }
            }).to_string());
        }
    }

    let has_directory = resolved_paths.iter().any(|p| p.is_dir());
    let scan_type = if has_directory {
        ScanType::Custom
    } else {
        ScanType::File
    };
    let app_clone = app.clone();
    let mut scan_args: Vec<String> = fetch_custom_scan_args(args, has_directory);
    apply_exclusions(&app, &mut scan_args)?;
    for arg in &scan_args {
        println!(
            "{} scan argument: {}",
            if has_directory { "Custom" } else { "File" },
            arg
        );
    }
    append_scan_history(
        &app,
        HistoryItem {
            id: new_id(),
            timestamp: chrono::Utc::now().to_rfc3339(),
            action: Some(HistoryType::ScanStart),
            details: Some(HistoryDetails::ScanStart { scan_type: if has_directory {ScanType::Custom} else {ScanType::File} }),
            status: HistoryStatus::Success,
            category: Some(LogCategory::Scan),
            log_id: Some(log_id.clone()),
            scan_type: Some(scan_type),
            threat_count: None,
            scan_result: None,
        },
        &log_file,
    );
    let custom_path = get_settings_as_string(
        &app,
        SettingKeyString::ClamAvPath,
    )?;
    std::thread::spawn(move || {
        let scanner = match get_clamav_path(custom_path) {
            Ok(cmd) => cmd,
            Err(e) => {
                let _ = app.emit("clamscan:error", &e);
                log_err(&log_file, &e);
                return;
            }
        };
        let mut cmd = silent_command(&scanner);
        if has_directory {
            cmd.arg("--recursive");
        }
        cmd.args(&scan_args);
        for path in &resolved_paths {
            cmd.arg(path);
        }
        let total_files = estimate_total_files(&resolved_paths);
        let _ = app_clone.emit("clamscan:total", total_files).map_err(|e| e.to_string());
        if let Err(e) = run_scan(app_clone.clone(), log_id.clone(), cmd, scan_type) {
            let _ = app_clone.emit("clamscan:error", &e.to_string()).map_err(|e| e.to_string());
            log_err(&log_file, &e.to_string());
        }
    });
    Ok(())
}

#[command]
#[specta(result)]
pub fn stop_scan() -> Result<(), String> {
    let pid = {
        let mut guard = SCAN_PROCESS.lock().unwrap();
        guard.take()
    };
    if let Some(pid) = pid {
        #[cfg(windows)]
        {
            let cmd = resolve_command("taskkill")?;
            silent_command(&cmd)
                .args(["/PID", &pid.to_string(), "/F"])
                .spawn()
                .map_err(|e| e.to_string())?;
        }
        #[cfg(unix)]
        {
            let cmd = resolve_command("kill")?;
            silent_command(&cmd)
                .arg("-9")
                .arg(pid.to_string())
                .spawn()
                .map_err(|e| e.to_string())?;
        }
        Ok(())
    } else {
        Err(backend_errors::NO_CURR_SCAN.into())
    }
}

#[command]
#[specta]
pub fn get_scan_status() -> bool {
    let guard = SCAN_PROCESS.lock().unwrap();
    guard.is_some()
}