#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::path::{Path, PathBuf};
use tauri::{
    webview::{DownloadEvent, NewWindowResponse},
    AppHandle, Manager, WebviewUrl, WebviewWindowBuilder, WindowEvent,
};

/// Fullscreen native, karena WebView2 di Windows tidak membesarkan jendela saat halaman meminta fullscreen.
#[tauri::command]
fn toggle_output_fullscreen(app: AppHandle) -> tauri::Result<bool> {
    let Some(output) = app.get_webview_window("output") else {
        return Ok(false);
    };
    let full = !output.is_fullscreen()?;
    output.set_fullscreen(full)?;
    Ok(full)
}

/// "acara.acara", lalu "acara (1).acara" kalau sudah ada, supaya file lama tidak tertimpa.
fn free_path(dir: &Path, name: &Path) -> PathBuf {
    let stem = name.file_stem().unwrap_or_default().to_string_lossy();
    let ext = name.extension().unwrap_or_default().to_string_lossy();
    let mut path = dir.join(name);
    let mut n = 1;
    while path.exists() {
        path = dir.join(format!("{stem} ({n}).{ext}"));
        n += 1;
    }
    path
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![toggle_output_fullscreen])
        .setup(|app| {
            let handle = app.handle().clone();
            let downloads = app.path().download_dir().or_else(|_| app.path().home_dir())?;
            let main = WebviewWindowBuilder::new(app, "main", WebviewUrl::default())
                .title("Acaraku")
                .inner_size(1440.0, 900.0)
                .maximized(true)
                // Tanpa ini, drag cue di Rundown tidak jalan di Windows.
                .disable_drag_drop_handler()
                .on_new_window(move |_url, features| {
                    let output = WebviewWindowBuilder::new(
                        &handle,
                        "output",
                        WebviewUrl::External("about:blank".parse().unwrap()),
                    )
                    .inner_size(1280.0, 720.0)
                    .window_features(features)
                    .title("Acaraku Output")
                    .build();
                    match output {
                        Ok(window) => NewWindowResponse::Create { window },
                        Err(_) => NewWindowResponse::Deny,
                    }
                })
                .on_download(move |webview, event| {
                    match event {
                        DownloadEvent::Requested { destination, .. } => {
                            let name = destination.file_name().unwrap_or("acara.acara".as_ref());
                            *destination = free_path(&downloads, Path::new(name));
                        }
                        DownloadEvent::Finished { success, .. } => {
                            let _ = webview.eval(format!("window.onSaved({success})"));
                        }
                        _ => {}
                    }
                    true
                })
                .build()?;
            let handle = app.handle().clone();
            main.on_window_event(move |event| {
                if let WindowEvent::Destroyed = event {
                    handle.exit(0);
                }
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("gagal menjalankan Acaraku");
}
