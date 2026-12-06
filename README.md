<div align="center">

<img src="root/www/luci-static/modern-wiz/logo.svg" width="88" alt="">

# luci-theme-modern-wiz

**A light, airy theme for OpenWrt's LuCI, with a live network dashboard and a matching dark mode.**

![OpenWrt 23.05+](https://img.shields.io/badge/OpenWrt-23.05%2B-00B5E2?logo=openwrt&logoColor=white)
![LuCI ucode templates](https://img.shields.io/badge/LuCI-ucode-5A67D8)
![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-green)

[Screenshots](#screenshots) · [Features](#features) · [Installation](#installation) · [Uninstall](#uninstall) · [FAQ](#faq)

<br>

<img src="docs/screenshots/overview-multiwan-light.png" alt="Overview dashboard on a multi-WAN router, light mode">

</div>

> [!NOTE]
> The theme appears as **ModernWiz** in LuCI, and its package name is `luci-theme-modern-wiz`.

## About

LuCI works well but looks dated. This theme gives it a soft pastel aurora,
large headlines with gradient-tinted words, white rounded cards and black
pill buttons.

It is a **wrapper** around the stock `luci-theme-bootstrap`: it loads
Bootstrap's stylesheet and then its own on top. LuCI pages and apps keep
working, and the theme follows LuCI upgrades instead of pinning a copy of the
stock CSS.

## Screenshots

| Multi-WAN router, dark mode | Wi-Fi access point |
| :---: | :---: |
| <img src="docs/screenshots/overview-multiwan-dark.png" alt="Overview dashboard on a multi-WAN router, dark mode"> | <img src="docs/screenshots/overview-ap-light.png" alt="Overview dashboard on an access point"> |

| Login page | Phone |
| :---: | :---: |
| <img src="docs/screenshots/login.png" width="600" alt="Login page"> | <img src="docs/screenshots/mobile.png" width="220" alt="Overview dashboard at phone width with the bottom tab bar"> |

<sub>Host names, addresses and policy names are replaced with placeholders.</sub>

## Features

- 🧭 **Sidebar navigation** that turns into a bottom tab bar on phones, where a
  section's pages open in a sheet above it.
- 📊 **Overview dashboard** on *Status > Overview*, above LuCI's stock sections:
  - a headline with uplink state and the number of connected DHCP and Wi-Fi
    clients,
  - one row per WAN uplink with a live download/upload graph,
  - system, memory and storage, ports and networks cards.
- 🔐 **Redesigned login page.**
- 🎨 **Restyled widgets:** tabs, tables, forms, dropdowns, buttons, alerts,
  modals and progress bars.
- 🌗 **Light and dark mode** that follows the system setting, with a per-browser
  toggle in the top bar.
- 📦 **Works offline.** The font is bundled, so nothing is fetched from the
  internet.

## Requirements

| | |
| --- | --- |
| **OpenWrt** | 23.05 or newer (LuCI with ucode templates). Developed on 25.12. |
| **Required** | `luci-theme-bootstrap` (the default theme) |
| **Optional** | `luci-mod-status` for traffic history |
| **Optional** | `luci-app-mwan3` for the policy chips |

Without the optional packages the dashboard still works: it builds the graph
from interface counters and leaves the policy chips out.

## Installation

Run these on a computer that can SSH into the router, replacing
`192.168.1.1` with your router's address:

```sh
git clone https://github.com/shubhobrataroy/luci-theme-modern-wiz.git
cd luci-theme-modern-wiz
./install.sh root@192.168.1.1
```

Then reload LuCI, and **log out and back in once** so your session picks up
the read permissions the dashboard uses.

To install without switching themes, add `--no-activate`, then choose
**ModernWiz** later under *System > System > Language and Style*.

> [!TIP]
> The installer copies only the theme's own files, registers the theme in
> `/etc/config/luci`, clears LuCI's cache and reloads `rpcd`. It does not touch
> network, firewall or wireless configuration, so it does not interrupt
> connectivity.

### Verify

```sh
./scripts/check.sh root@192.168.1.1
```

This is read-only. It confirms that the files are in place, the theme is
registered, LuCI serves the login page with the theme, and the router still
reaches the internet.

### Build as an OpenWrt package

Copy this directory into the LuCI feed as
`feeds/luci/themes/luci-theme-modern-wiz`, select it in `make menuconfig` under
*LuCI > Themes* and build. The `Makefile` uses the feed's `luci.mk`.

## Uninstall

```sh
./uninstall.sh root@192.168.1.1
```

This removes the theme's files and switches LuCI back to the theme that was
active before.

If LuCI ever fails to load, switch back by hand on the router:

```sh
uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci
```

## What gets installed

<details>
<summary>Files and permissions</summary>

<br>

| Path on the router | Purpose |
| --- | --- |
| `/usr/share/ucode/luci/template/themes/modern-wiz/` | Header, footer and login templates |
| `/www/luci-static/modern-wiz/` | Stylesheet, logo and font |
| `/www/luci-static/resources/menu-modern-wiz.js` | Sidebar, tabs, breadcrumbs, dark toggle |
| `/www/luci-static/resources/modern-wiz/overview.js` | Overview dashboard |
| `/usr/share/rpcd/acl.d/luci-theme-modern-wiz.json` | Read-only permissions for the dashboard |
| `/lib/upgrade/keep.d/luci-theme-modern-wiz` | Keeps the theme across `sysupgrade` |

The ACL grants read access to interface status, device counters, DHCP leases,
the list of Wi-Fi clients, mount points, board and system info, mwan3 status
and the CPU temperature file. It grants no write access.

</details>

## FAQ

<details>
<summary>Why does the Overview page repeat some information?</summary>

<br>

The dashboard sits above LuCI's stock sections. Use each stock section's
*Hide* button to collapse the ones you do not need.

</details>

<details>
<summary>Why do some apps look only partly themed?</summary>

<br>

Apps that ship their own inline styles, such as dockerman and the statistics
graphs, can only be partly restyled.

</details>

<details>
<summary>Is the dashboard translated?</summary>

<br>

Not yet. The dashboard text is English only; the rest of LuCI keeps its
translations.

</details>

## Contributing

Bug reports and pull requests are welcome. For a bug, please include your
OpenWrt version, router model and a screenshot. Remove addresses, host names,
SSIDs and MAC addresses before posting.

## Credits

- Templates and menu script are derived from
  [luci-theme-bootstrap](https://github.com/openwrt/luci), Apache-2.0.
- The bundled font is [Figtree](https://github.com/erikdkennedy/figtree), under
  the SIL Open Font License 1.1
  ([OFL.txt](root/www/luci-static/modern-wiz/fonts/OFL.txt)).
- The look is inspired by Google's AI Edge Eloquent app. This project is not
  affiliated with or endorsed by Google and contains none of its assets.

## License

Licensed under the Apache License 2.0. See [LICENSE](LICENSE).
