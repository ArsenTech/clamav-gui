# Troubleshooting

## The ClamAV GUI shows "Oops, ClamAV has not been installed."
Make sure to install ClamAV by following the installation guide here:
https://docs.clamav.net/manual/Installing.html

### Windows
1. Open Command Prompt and run:
   ```cmd
   where clamscan
   ```
2. If found, identify the directory containing `clamscan.exe`.
3. Open **Edit the system environment variables → Environment Variables**.
4. Edit the `Path` variable and add the directory, not the executable itself.
5. Save your changes and restart ClamAV GUI.
6. Verify using:
   ```cmd
   clamscan --version
   ```

### **Linux**
1. Open a terminal and run:
   ```bash
   command -v clamscan
   clamscan --version
   ```
2. If ClamAV is missing, install it using your distribution's package manager.
3. If ClamAV works in the terminal but isn't detected by the GUI, check the installation path and follow the GUI's setup instructions.

> [!NOTE]
> Desktop applications may not inherit environment changes from `~/.bashrc`. Avoid editing shell startup files solely to configure ClamAV GUI.

### **Incorrect custom ClamAV path**
A custom installation directory takes precedence over automatic detection.

If the configured directory is incorrect or doesn't contain the ClamAV executable, the GUI may display:

**"Oops, ClamAV has not been installed."**

Correct the configured directory or clear the custom path to restore automatic detection.

Once ClamAV is installed and its executable can be detected automatically or through a custom installation path, click Check Availability.

---

## Freshclam configuration errors

Open **Settings → Updates → Freshclam Settings** to check the configuration status.

| Status | Meaning |
|---|---|
| **Ready** | The configuration file passed the GUI's basic validation. |
| **Missing** | The specified configuration file could not be found. |
| **Invalid** | The configuration contains an active `Example` directive. |
| **Permission Denied** | The application cannot read the configuration file due to insufficient permissions. |

Make sure the configuration file exists, is readable, and contains the appropriate Freshclam settings.

Use **Configure Freshclam** to open the file with your system's default application.

---

## Virus definitions won't update

If Freshclam fails to update the virus database:

1. Open **Settings → Updates**.
2. Verify the Freshclam configuration status.
3. Check that the configured `freshclam.conf` file is correct.
4. Start the definitions update again.
5. Review the update errors or History page.

Freshclam may report additional configuration or network-related errors. Review its output to identify the cause.

---

## ClamAV works in Terminal but not in the GUI

Some operating systems launch desktop applications with a different environment from the terminal.

This can affect ClamAV executable detection.

### macOS

Homebrew commonly installs ClamAV in:

- `/opt/homebrew/bin/`
- `/usr/local/bin/`

ClamAV GUI checks common Homebrew paths automatically.

If ClamAV still isn't detected:

1. Open **Settings → Advanced → ClamAV Path**.
2. Specify the directory containing `clamscan`.
3. Save the setting.
4. Run **Check Availability** again if prompted.

The same custom-path option is available on Windows and Linux.

---

## AppImage fails to launch on Linux

Some Linux environments may encounter AppImage compatibility problems.

Known reported errors include:

- GVFS/GIO symbol compatibility errors.
- `EGL_BAD_PARAMETER` errors resulting in a blank or white window.

These issues are being tracked for further investigation.

### Alternative installation

On Debian or Ubuntu-based distributions, try the `.deb` package instead:

```bash
sudo apt install ./clamav-gui*.deb
```

Download the package from the [GitHub Releases](https://github.com/ArsenTech/clamav-gui/releases) page.

If the problem persists, submit a bug report with your distribution version and relevant error output.

---

## I got a strange error page after launching the GUI, and it happens when I go to the specific page...
That error might happen because of leftover LocalStorage configurations

1. Open the System Tray Menu
2. Quit the ClamAV GUI
3. Go to the cache folder
   - **Windows** - Press **Win + R** key and type `%localappdata%`
   - **Linux** - Open the preferred file explorer and go to `$HOME/.cache`
4. Delete the `com.arsentech.clamav-gui` folder inside the Cache folder
   - **Windows** - Delete `AppData/Local/com.arsentech.clamav-gui` folder
   - **Linux** - `rm -rf ~/.cache/com.arsentech.clamav-gui` or delete from the preferred File Explorer
5. Launch the app again

> [!IMPORTANT]
> This might delete settings configurations, so make sure to export these settings before cleaning the cache, and once it's finished, import these settings into the GUI

> GitHub [@ArsenTech][github-url] &nbsp;&middot;&nbsp;
> YouTube [@ArsenTech][yt-url] &nbsp;&middot;&nbsp;
> Patreon [ArsenTech][patreon-url] &nbsp;&middot;&nbsp;
> [ArsenTech's Website][website-url]

[github-url]: https://github.com/ArsenTech
[yt-url]:https://www.youtube.com/channel/UCrtH0g6NE8tW5VIEgDySYtg
[patreon-url]:https://www.patreon.com/ArsenTech
[website-url]: https://arsentech-yt.vercel.app