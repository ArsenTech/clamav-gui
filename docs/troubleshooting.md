<p align="center">
     <picture>
          <source media="(prefers-color-scheme: dark)" style="object-fit: contain;" srcset="https://raw.githubusercontent.com/ArsenTech/clamav-gui/refs/heads/main/.github/logo-mark-dark.png" />
          <source media="(prefers-color-scheme: light)" style="object-fit: contain;" srcset="https://raw.githubusercontent.com/ArsenTech/clamav-gui/refs/heads/main/.github/logo-mark.png" />
          <img alt="ClamAV GUI" width="500" height="130" style="object-fit: contain;" src="https://raw.githubusercontent.com/ArsenTech/clamav-gui/refs/heads/main/.github/logo-mark.png" />
     </picture>
</p>

<h1 align="center">Troubleshooting</h1>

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

---
### Navigation
- Docs
  - [Usage Guide](./usage.md)
  - [Installation Guide](./installation.md)
  - [Troubleshooting](./troubleshooting.md)
  - [FAQs](./faq.md)
  - [Translation Guide](./translation.md)
  - [Contribution Guide](./CONTRIBUTING.md)
- [← Back to README](./README.md)

> GitHub [@ArsenTech][github-url] &nbsp;&middot;&nbsp;
> YouTube [@ArsenTech][yt-url] &nbsp;&middot;&nbsp;
> Patreon [ArsenTech][patreon-url] &nbsp;&middot;&nbsp;
> [ArsenTech's Website][website-url]

[github-url]: https://github.com/ArsenTech
[yt-url]:https://www.youtube.com/channel/UCrtH0g6NE8tW5VIEgDySYtg
[patreon-url]:https://www.patreon.com/ArsenTech
[website-url]: https://arsentech-yt.vercel.app
