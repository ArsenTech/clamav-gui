//use std::path::Path;

use std::path::PathBuf;

use crate::{
    helpers::resolve_command, system::backend_errors::{self}, types::enums::antivirus::FreshclamStatus
};

#[cfg(windows)]
fn normalize_path(path: &str) -> String {
    path.replace('\\', r"\\")
}

#[cfg(not(windows))]
fn normalize_path(path: &str) -> String {
    path.to_string()
}

/// Convert a filesystem path into a safe, anchored regex
/// usable by ClamAV and the realtime exclusion matcher.
pub fn path_to_regex(path: &str) -> String {
    // Escape regex metacharacters
    let escaped = regex::escape(path);

    // Platform-specific normalization
    let normalized = normalize_path(&escaped);

    // Anchor to start
    format!("^{}", normalized)
}

// Convenience helper when you already have a Path
// pub fn pathbuf_to_regex(path: &Path) -> String {
//     path_to_regex(&path.to_string_lossy())
// }

#[cfg(target_os = "macos")]
const MACOS_CLAMSCAN_PATHS: &[&str] = &[
    "/opt/homebrew/bin/clamscan",
    "/usr/local/bin/clamscan",
];
pub fn get_clamav_path(custom_dir: Option<String>) -> Result<PathBuf, String> {
    if let Some(dir) = custom_dir.filter(|p| !p.trim().is_empty()) {
        let executable = if cfg!(windows) {
            "clamscan.exe"
        } else {
            "clamscan"
        };

        let path = PathBuf::from(dir).join(executable);

        if path.is_file() {
            #[cfg(debug_assertions)]
            println!("clamscan={:?}", path);
            return Ok(path);
        }

        return Err(backend_errors::NO_CLAMAV.into());
    }

    match resolve_command("clamscan") {
        Ok(path) => {
            #[cfg(debug_assertions)]
            println!("clamscan={:?}", path);
            return Ok(path);
        }
        Err(err) => {
            #[cfg(debug_assertions)]
            println!("clamscan lookup failed: {}", err);
        }
    }

    #[cfg(target_os = "macos")]
    for path in MACOS_CLAMSCAN_PATHS {
        let candidate = PathBuf::from(path);

        if candidate.is_file() {
            return Ok(candidate);
        }
    }

    Err(backend_errors::NO_CLAMAV.into())
}

pub fn get_freshclam_path(custom_dir: Option<String>) -> Result<PathBuf, String> {
    if let Some(dir) = custom_dir.filter(|p| !p.trim().is_empty()) {
        let executable = if cfg!(windows) {
            "freshclam.exe"
        } else {
            "freshclam"
        };

        let path = PathBuf::from(dir).join(executable);

        return path.is_file()
            .then_some(path)
            .ok_or_else(|| backend_errors::NO_CLAMAV.into());
    }

    resolve_command("freshclam")
}

pub fn get_freshclam_config(custom_path: Option<String>) -> Result<Option<PathBuf>, String> {
    let Some(path) = custom_path.filter(|p| !p.trim().is_empty()) else {
        return Ok(None);
    };

    let path = PathBuf::from(path);

    if !path.is_file() {
        return Err(backend_errors::NO_FRESHCLAM_CONFIG.into());
    }

    Ok(Some(path))
}

pub fn check_freshclam_config(path: &std::path::Path) -> Result<FreshclamStatus, String> {
    if !path.is_file() {
        return Err(backend_errors::NO_FRESHCLAM_CONFIG.into());
        // "Freshclam configuration not found"
    }
    match std::fs::read_to_string(path) {
        Ok(contents) => {
            if contents.lines().any(|line| line.trim() == "Example") {
                Ok(FreshclamStatus::Invalid)
            } else {
                Ok(FreshclamStatus::Ready)
            }
        }
        Err(err) => match err.kind() {
            std::io::ErrorKind::NotFound => Ok(FreshclamStatus::Missing),
            std::io::ErrorKind::PermissionDenied => Ok(FreshclamStatus::PermissionDenied),
            _ => Err(err.to_string()),
        },
    }
}