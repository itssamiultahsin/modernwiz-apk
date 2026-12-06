#!/bin/sh
# Remove luci-theme-modern-wiz from an OpenWrt router and switch LuCI back
# to the theme that was active before it was installed.
#
#   ./uninstall.sh [user@host]
set -e
R="${1:-root@192.168.1.1}"

ssh "$R" '
	prev=$(cat /etc/luci-theme-modern-wiz.previous 2>/dev/null)
	[ -n "$prev" ] && [ -d "/www$prev" ] && [ "$prev" != /luci-static/modern-wiz ] || prev=/luci-static/bootstrap

	if [ "$(uci -q get luci.main.mediaurlbase)" = /luci-static/modern-wiz ]; then
		uci set luci.main.mediaurlbase="$prev"
	fi
	uci -q delete luci.themes.ModernWiz
	uci commit luci

	rm -rf /usr/share/ucode/luci/template/themes/modern-wiz \
		/www/luci-static/modern-wiz \
		/www/luci-static/resources/modern-wiz
	rm -f /www/luci-static/resources/menu-modern-wiz.js \
		/usr/share/rpcd/acl.d/luci-theme-modern-wiz.json \
		/lib/upgrade/keep.d/luci-theme-modern-wiz \
		/etc/uci-defaults/30_luci-theme-modern-wiz \
		/etc/luci-theme-modern-wiz.previous

	rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache
	/etc/init.d/rpcd reload
	echo "removed. LuCI theme is now: $(uci -q get luci.main.mediaurlbase)"
'
