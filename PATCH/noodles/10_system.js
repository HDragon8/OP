'use strict';
'require baseclass';
'require rpc';
'require uci';

var callGetUnixtime = rpc.declare({
	object: 'luci',
	method: 'getUnixtime',
	expect: { result: 0 }
});

var callLuciVersion = rpc.declare({
	object: 'luci',
	method: 'getVersion'
});

var callSystemBoard = rpc.declare({
	object: 'system',
	method: 'board'
});

var callSystemInfo = rpc.declare({
	object: 'system',
	method: 'info'
});

var callCPUBench = rpc.declare({
	object: 'luci',
	method: 'getCPUBench'
});

var callCPUInfo = rpc.declare({
	object: 'luci',
	method: 'getCPUInfo'
});

var callCPUUsage = rpc.declare({
	object: 'luci',
	method: 'getCPUUsage'
});

return baseclass.extend({
	title: _('System'),
	disableCache: true,

	load: function() {
		return Promise.all([
			L.resolveDefault(callSystemBoard(), {}),
			L.resolveDefault(callSystemInfo(), {}),
			L.resolveDefault(callCPUBench(), {}),
			L.resolveDefault(callCPUInfo(), {}),
			L.resolveDefault(callCPUUsage(), {}),
			L.resolveDefault(callLuciVersion(), { revision: _('unknown version'), branch: 'LuCI' }),
			L.resolveDefault(callGetUnixtime(), 0),
			uci.load('system')
		]);
	},

	render: function(data) {
		var boardinfo   = data[0],
		    systeminfo  = data[1],
		    cpubench    = data[2],
		    cpuinfo     = data[3],
		    cpuusage    = data[4],
		    luciversion = data[5],
		    unixtime    = data[6];

		luciversion = luciversion.branch;

		var cpuUsageText = cpuusage.cpuusage;
		if (L.hasSystemFeature('zte_npu'))
			cpuUsageText = (cpuUsageText || '?') + ', NPU Flows: ' + (cpuusage.flows?.hw ?? '?') +
				', SW Flows: ' + (cpuusage.flows?.sw ?? '?');

		var datestr = null;

		if (unixtime) {
			var date = new Date(unixtime * 1000),
			    zn = uci.get('system', '@system[0]', 'zonename')?.replaceAll(' ', '_') || 'UTC',
			    ts = uci.get('system', '@system[0]', 'clock_timestyle') || 0,
			    hc = uci.get('system', '@system[0]', 'clock_hourcycle') || 0;

			datestr = new Intl.DateTimeFormat(undefined, {
				dateStyle: 'medium',
				timeStyle: (ts == 0) ? 'long' : 'full',
				hourCycle: (hc == 0) ? undefined : hc,
				timeZone: zn
			}).format(date);
		}

		// 随机取两个不同表情
		const emojiPool = ['🎉','🎊','✨','🌟','💥','🎈','🎐','🏮','🎏','🌿','🏝️','🏜️','🏵️','🌾','💒','🏖️','🌈','🚀','🦋','🍄','🐳','🐰','🐸','🍓','🐱','🎀','✈️'];
		const rnd1 = emojiPool[Math.floor(Math.random() * emojiPool.length)];
		let rnd2 = emojiPool[Math.floor(Math.random() * emojiPool.length)];
		while(rnd2 === rnd1){
			rnd2 = emojiPool[Math.floor(Math.random() * emojiPool.length)];
		}
		const builderText = `侯永华 @ AAAA ${rnd1}CCCC${rnd2} BBBB`;

		var fields = [
			_('Hostname'),         boardinfo.hostname,
			_('Model'),            boardinfo.model + cpubench.cpubench,
			_('Architecture'),     cpuinfo.cpuinfo || boardinfo.system,
			_('Target Platform'),  (L.isObject(boardinfo.release) ? boardinfo.release.target : ''),
			_('Firmware Version'), (L.isObject(boardinfo.release)
				? '%s%s / '.format(
					boardinfo.release.description || '',
					boardinfo.release.revision ? boardinfo.release.revision : ''
				)
				: '') + (luciversion || ''),
			_('Kernel Version'),   boardinfo.kernel,
			_('Local Time'),       datestr,
			_('Uptime'),           systeminfo.uptime ? '%t'.format(systeminfo.uptime) : null,
			_('Load Average'),     Array.isArray(systeminfo.load) ? '%.2f, %.2f, %.2f'.format(
				systeminfo.load[0] / 65535.0,
				systeminfo.load[1] / 65535.0,
				systeminfo.load[2] / 65535.0
			) : null,
			_('CPU usage (%)'),    cpuUsageText
		];

		var table = E('table', { 'class': 'table' });

		for (var i = 0; i < fields.length; i += 2) {
			table.appendChild(E('tr', { 'class': 'tr' }, [
				E('td', { 'class': 'td left', 'width': '33%' }, [ fields[i] ]),
				E('td', { 'class': 'td left' }, [ (fields[i + 1] != null) ? fields[i + 1] : '?' ])
			]));
		}

		// 左侧：固件编译者蓝色普通文本；右侧builderText：红色、加粗，鼠标悬浮才显示下划线
		table.appendChild(E('tr', {'class':'tr'}, [
			E('td', { 'class':'td left', 'width':'33%', 'style':'color:#5e72e4;' }, [ _('固件编译者') ]),
			E('td', { 'class':'td left' }, [
				E('a', {
					'href':'https://github.com/HDragon8/openwrt',
					'target':'_blank',
					'style':'color:orangered;font-weight:bold;text-decoration:none;',
					'onmouseover':'this.style.textDecoration=\'underline\'',
					'onmouseout':'this.style.textDecoration=\'none\''
				}, [ builderText ])
			])
		]));

		return table;
	}
});
