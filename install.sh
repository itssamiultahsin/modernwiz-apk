#!/bin/sh
# Install luci-theme-modern-wiz onto an OpenWrt router over SSH.
#
#   ./install.sh [user@host] [--no-activate]
#
# Run it from a computer that can SSH into the router. It only adds the
# theme's own files and one LuCI setting; it does not touch network,
# firewall or wireless configuration and does not restart any of them.
#
#   --no-activate   install and register the theme, but keep the current
#                   theme selected (pick it later in System > System >
#                   Language and Style)
set -e

R="root@192.168.1.1"
ACTIVATE=1

for arg in "$@"; do
	case "$arg" in
		--no-activate) ACTIVATE=0 ;;
		-h|--help) sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
		-*) echo "unknown option: $arg" >&2; exit 2 ;;
		*) R="$arg" ;;
	esac
done

cd "$(dirname "$0")"

echo "==> checking $R"
ssh "$R" '
	[ -f /www/luci-static/bootstrap/cascade.css ] || {
		echo "luci-theme-bootstrap is not installed; this theme is a wrapper around it." >&2; exit 1; }
	[ -d /usr/share/ucode/luci/template/themes ] || {
		echo "This LuCI does not use ucode templates (OpenWrt 23.05 or newer is required)." >&2; exit 1; }
'

echo "==> copying files"
# Only regular files are sent, so no existing directory on the router has
# its owner or mode changed.
( cd root && find . -type f ! -name .DS_Store | sed 's|^\./||' ) > /tmp/modern-wiz-files.$$
COPYFILE_DISABLE=1 tar --format=ustar -C root -cf - -T /tmp/modern-wiz-files.$$ | ssh "$R" 'tar -xf - -C / -o'
FILES=$(sed 's|^|/|' /tmp/modern-wiz-files.$$ | tr '\n' ' ')
rm -f /tmp/modern-wiz-files.$$

echo "==> registering theme"
ssh "$R" "
	set -e
	chown root:root $FILES
	chmod 644 $FILES
	# Upgrade from the theme's former name: take over its place and remove
	# its files, so the two do not sit side by side.
	OLD=/luci-static/eloquent
	if [ -d /www\$OLD ] || [ -n \"\$(uci -q get luci.themes.Eloquent)\" ]; then
		echo 'found the theme under its former name; replacing it'
		[ -s /etc/luci-theme-eloquent.previous ] && [ ! -s /etc/luci-theme-modern-wiz.previous ] && \
			mv /etc/luci-theme-eloquent.previous /etc/luci-theme-modern-wiz.previous
		if [ \"\$(uci -q get luci.main.mediaurlbase)\" = \$OLD ]; then
			uci set luci.main.mediaurlbase=/luci-static/modern-wiz
		fi
		uci -q delete luci.themes.Eloquent || true
		uci commit luci
		rm -rf /www\$OLD /usr/share/ucode/luci/template/themes/eloquent /www/luci-static/resources/eloquent
		rm -f /www/luci-static/resources/menu-eloquent.js /usr/share/rpcd/acl.d/luci-theme-eloquent.json \
			/lib/upgrade/keep.d/luci-theme-eloquent /etc/luci-theme-eloquent.previous
	fi
	if [ ! -s /etc/luci-theme-modern-wiz.previous ]; then
		uci -q get luci.main.mediaurlbase > /etc/luci-theme-modern-wiz.previous || true
	fi
	MODERN_WIZ_NO_ACTIVATE=$((1 - ACTIVATE)) sh /etc/uci-defaults/30_luci-theme-modern-wiz
	rm -f /etc/uci-defaults/30_luci-theme-modern-wiz
	rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache
	/etc/init.d/rpcd reload
"

if [ "$ACTIVATE" = 1 ]; then
	echo "installed and active. Reload LuCI; log out and back in once so the dashboard gets its data permissions."
else
	echo "installed, not active. Select 'ModernWiz' in System > System > Language and Style."
fi
echo "to go back: ./uninstall.sh $R"
