# Frequently Asked Questions

## General
### What is ClamAV GUI?
**ArsenTech's ClamAV GUI** is a free, minimal, open-source interface for file scanning and threat detection that makes the Antivirus itself look professional and work exactly like ClamAV (A FOSS CLI Antivirus).

### Is ClamAV GUI free?
Yes. The ClamAV GUI is licensed under the [GNU General Public License v3.0 or later][license-url]. It is completely free with no ads or limitations.

ClamAV is a trademark of Cisco Systems, Inc. This project is an independent, open-source GUI and is not affiliated with or endorsed by Cisco.

### What platforms does ClamAV GUI run on?
**ArsenTech's ClamAV GUI** is built with Tauri + React + Typescript and runs on:
- Windows 10 and later
- Linux depending on which distro
- macOS High Sierra or later (Apple Silicon / arm64)

### Where is my data stored?
The ClamAV GUI stores settings and data in a platform-specific data folder (`%appdata%/com.arsentech.clamav-gui` on Windows for example). 

### Does ClamAV GUI include the ClamAV engine?
No. ClamAV GUI is a graphical interface for ClamAV. You must install the ClamAV engine separately.

See the [Installation Guide](./getting-started/installation.md) for instructions.

### Can I specify a custom ClamAV installation directory?
Yes. Open **Settings → Advanced → ClamAV Path**.

You can specify the directory containing the ClamAV executable or leave the field empty to use automatic detection.

### How do I configure Freshclam?
Open **Settings → Updates → Freshclam Settings**.

You can specify a `freshclam.conf` file, check its configuration status, and open it using your system's default application.

ClamAV GUI also provides a definitions updater.

### Does ClamAV GUI support multiple languages?
Yes. ClamAV GUI supports multiple languages, including community-contributed translations.

You can change the application language in Settings.

Interested in contributing a translation? See the [Translation Guide](./contributing/translation.md).

### How do I report a bug or request a feature?
You can open the issue in following ways:

#### Method 1: Straight from the app
![about page buttons](https://raw.githubusercontent.com/ArsenTech/clamav-gui/refs/heads/main/.github/docs-images/about-buttons.png)

1. Open The app
2. Click on **About ClamAV GUI**
3. Make sure to click on one of these buttons
   - **Report a bug** - Opens the Github Issue Template for writing a bug report
   - **Request a feature** - Opens the Github Issue Template for writing a feature request
4. Write some details about the bug you've encountered (or a new feature proposal)
5. Once finished, click on the **Create** button on GitHub

#### Method 2: Straight from GitHub
1. Click on one of these links
   - **Bug Report** - https://github.com/ArsenTech/clamav-gui/issues/new?assignees=&labels=&template=bug_report.md&title=
   - **Feature Request** - https://github.com/ArsenTech/clamav-gui/issues/new?assignees=&labels=&template=feature_request.md&title=
2. Write some details about the bug you've encountered (or a new feature proposal)
3. Once finished, click on **Create**
  
> GitHub [@ArsenTech][github-url] &nbsp;&middot;&nbsp;
> YouTube [@ArsenTech][yt-url] &nbsp;&middot;&nbsp;
> Patreon [ArsenTech][patreon-url] &nbsp;&middot;&nbsp;
> [ArsenTech's Website][website-url]

[github-url]: https://github.com/ArsenTech
[yt-url]:https://www.youtube.com/channel/UCrtH0g6NE8tW5VIEgDySYtg
[patreon-url]:https://www.patreon.com/ArsenTech
[website-url]: https://arsentech-yt.vercel.app
[license-url]: https://github.com/ArsenTech/clamav-gui/blob/main/LICENSE