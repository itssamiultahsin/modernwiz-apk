'use strict';
'require baseclass';
'require ui';

/* luci-theme-modern-wiz: sidebar menu, tab pills, breadcrumbs and dark mode toggle. */

const ICONS = {
	status: 'M3 12h4l3-8 4 16 3-8h4',
	system: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
	services: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
	network: 'M10 3h4v4h-4zM3 17h4v4H3zM17 17h4v4h-4zM12 7v5M5 17v-3h14v3',
	vpn: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
	nas: 'M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01',
	docker: 'M3 13h18c0 4-3 7-8 7H9c-3 0-6-2-6-7zM6 10h3v3H6zM10 10h3v3h-3zM10 6h3v3h-3zM14 10h3v3h-3z',
	statistics: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
	logout: 'M9 4H5v16h4M15 8l4 4-4 4M19 12H9',
	_default: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9v6M9 12h6'
};

function icon(name) {
	const span = E('span', { 'class': 'mwz-ico', 'aria-hidden': 'true' });
	const d = ICONS[name] || ICONS._default;

	span.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
		'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';

	return span;
}

function isNarrow() {
	return window.matchMedia('(max-width: 854px)').matches;
}

return baseclass.extend({
	__init__() {
		this.initDarkToggle();
		ui.menu.load().then((tree) => this.render(tree));
	},

	render(tree) {
		const modes = ui.menu.getChildren(tree);
		const mode = modes.filter((c) => c.name === L.env.requestpath[0])[0] || modes[0];

		this.renderModeMenu(modes, mode);

		if (mode)
			this.renderMainMenu(mode, mode.name);

		let node = tree, url = '';

		if (L.env.dispatchpath.length >= 3) {
			for (let i = 0; i < 3 && node; i++) {
				node = node.children[L.env.dispatchpath[i]];
				url = url + (url ? '/' : '') + L.env.dispatchpath[i];
			}

			if (node)
				this.renderTabMenu(node, url);
		}

		this.renderCrumbs(tree);

		if (L.env.dispatchpath.join('/') === 'admin/status/overview')
			L.require('modern-wiz.overview').catch(function() {});
	},

	closeGroups(except) {
		document.querySelectorAll('#mainmenu .mwz-group.open').forEach((g) => {
			if (g !== except)
				g.classList.remove('open');
		});
	},

	handleGroupToggle(group, ev) {
		const willOpen = !group.classList.contains('open');

		if (isNarrow())
			this.closeGroups(group);

		group.classList.toggle('open', willOpen);
		ev.currentTarget.setAttribute('aria-expanded', String(willOpen));
		ev.currentTarget.blur();
		ev.preventDefault();
		ev.stopPropagation();
	},

	renderMainMenu(tree, url) {
		const container = document.querySelector('#mainmenu');
		const children = ui.menu.getChildren(tree);

		if (!container || children.length == 0)
			return;

		children.forEach((child) => {
			const subs = ui.menu.getChildren(child);
			const isActive = (L.env.dispatchpath[1] == child.name);
			const group = E('div', { 'class': 'mwz-group' + (isActive ? ' active' : '') });

			const head = E('a', {
				'class': 'mwz-item',
				'href': subs.length ? '#' : L.url(url, child.name),
				'data-name': child.name
			}, [ icon(child.name), E('span', { 'class': 'mwz-label' }, [ _(child.title) ]) ]);

			group.appendChild(head);

			if (subs.length) {
				const list = E('div', { 'class': 'mwz-subs' });

				subs.forEach((sub) => {
					const subActive = isActive && (L.env.dispatchpath[2] == sub.name);

					list.appendChild(E('a', {
						'class': 'mwz-sub' + (subActive ? ' active' : ''),
						'href': L.url(url, child.name, sub.name)
					}, [ _(sub.title) ]));
				});

				head.setAttribute('aria-expanded', 'false');
				head.addEventListener('click', (ev) => this.handleGroupToggle(group, ev));
				group.appendChild(list);

				if (isActive && !isNarrow()) {
					group.classList.add('open');
					head.setAttribute('aria-expanded', 'true');
				}
			}

			container.appendChild(group);
		});

		/* a tap outside the bottom sheet closes it on narrow screens */
		document.addEventListener('click', (ev) => {
			if (isNarrow() && !ev.target.closest('#mainmenu'))
				this.closeGroups(null);
		});

		/* crossing the breakpoint: expand the current section in the
		   sidebar, or close everything when it becomes the bottom bar */
		window.matchMedia('(max-width: 854px)').addEventListener('change', (mq) => {
			this.closeGroups(null);

			if (!mq.matches)
				container.querySelectorAll('.mwz-group.active').forEach((g) => {
					if (g.querySelector('.mwz-subs'))
						g.classList.add('open');
				});
		});

		container.style.display = '';
	},

	renderModeMenu(modes, active) {
		const ul = document.querySelector('#modemenu');

		if (!ul || modes.length < 2)
			return;

		modes.forEach((child) => {
			ul.appendChild(E('li', { 'class': child === active ? 'active' : '' }, [
				E('a', { 'href': L.url(child.name) }, [ _(child.title) ])
			]));
		});

		ul.style.display = '';
	},

	renderTabMenu(tree, url, level) {
		const container = document.querySelector('#tabmenu');
		const ul = E('ul', { 'class': 'tabs' });
		const children = ui.menu.getChildren(tree);
		let activeNode = null;

		children.forEach((child) => {
			const isActive = (L.env.dispatchpath[3 + (level || 0)] == child.name);
			const className = 'tabmenu-item-%s %s'.format(child.name, isActive ? 'active' : '');

			ul.appendChild(E('li', { 'class': className }, [
				E('a', { 'href': L.url(url, child.name) }, [ _(child.title) ])
			]));

			if (isActive)
				activeNode = child;
		});

		if (ul.children.length == 0)
			return E([]);

		container.appendChild(ul);
		container.style.display = '';

		if (activeNode)
			this.renderTabMenu(activeNode, url + '/' + activeNode.name, (level || 0) + 1);

		return ul;
	},

	renderCrumbs(tree) {
		const box = document.querySelector('#mwz-crumbs');
		let node = tree;
		const titles = [];

		if (!box)
			return;

		for (let i = 0; i < L.env.dispatchpath.length && node; i++) {
			node = node.children ? node.children[L.env.dispatchpath[i]] : null;

			if (i > 0 && node && node.title)
				titles.push(_(node.title));
		}

		titles.slice(0, 3).forEach((title, i, all) => {
			if (i > 0)
				box.appendChild(E('span', { 'class': 'mwz-sep', 'aria-hidden': 'true' }, [ '/' ]));

			box.appendChild(E(i == all.length - 1 ? 'strong' : 'span', {}, [ title ]));
		});
	},

	initDarkToggle() {
		const btn = document.querySelector('#mwz-dark');

		if (!btn)
			return;

		btn.addEventListener('click', () => {
			const dark = document.documentElement.getAttribute('data-darkmode') === 'true';

			try { localStorage.setItem('mwz-dark', String(!dark)) } catch (e) {}

			if (typeof(window.mwzApplyDarkMode) == 'function')
				window.mwzApplyDarkMode();
			else
				document.documentElement.setAttribute('data-darkmode', String(!dark));

			btn.blur();
		});
	}
});
