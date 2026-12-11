#!/bin/bash
clear

# 更新 Feeds
./scripts/feeds update -a
./scripts/feeds install -a

### Add luci-app-turboacc ###
#curl -sSL https://raw.githubusercontent.com/mufeng05/turboacc/main/add_turboacc.sh -o add_turboacc.sh && bash add_turboacc.sh

### Del PKG 部分 ###
#rm -rf feeds/packages/net/{xray-core,v2ray-geodata,sing-box,chinadns-ng,dns2socks,hysteria,ipt2socks,microsocks,naiveproxy,shadowsocks-rust,shadowsocksr-libev,simple-obfs,tcping,v2ray-plugin,xray-plugin,geoview,shadow-tls,smartdns}
#rm -rf feeds/luci/applications/{luci-app-frps,luci-app-frpc,luci-app-zerotier}

# 更换 golang 版本
#rm -rf ./feeds/packages/lang/golang
#git clone https://github.com/sbwml/packages_lang_golang -b 27.x feeds/packages/lang/golang

# apk
pushd feeds/luci
wget -qO- https://github.com/sbwml/r4s_build_script/raw/refs/heads/master/openwrt/patch/luci/applications/luci-app-package-manager/0001-luci-app-package-manager-support-installing-uploaded.patch | patch -p1
popd

# Build date and add date prefix
sed -i '/#Dropbear/i\sed -i '\''/BUILD_ID/d'\'' /etc/os-release\necho "BUILD_ID='\''R261212" >> /etc/os-release' package/noodles/A-default-settings/files/zzz-default-settings
sed -i "s|\$(VERSION_DIST_SANITIZED)-|\$(VERSION_DIST_SANITIZED)-$(TZ=Asia/Shanghai date +%Y%m%d)-|" include/image.mk

# Modify default IP
sed -i 's/192.168.100.1/192.168.100.5/g' package/base-files/files/bin/config_generate
sed -i 's/noodles/IPTV/g' package/base-files/files/bin/config_generate

# 注释默认主题
sed -i '/uci set luci.main.mediaurlbase=/s/^/#/' package/noodles/A-default-settings/files/zzz-default-settings
sed -i '/uci set luci.main.lang=auto/s/^/#/' package/noodles/A-default-settings/files/zzz-default-settings
sed -i '/uci commit luci/s/^/#/' package/noodles/A-default-settings/files/zzz-default-settings

### 测试修复 openclash 中文显示 ###
#rm -rf package/new/legacy/OpenClash/luci-app-openclash/po/zh_Hans

# 生成默认配置及缓存
rm -rf .config

./scripts/feeds update -i
./scripts/feeds install -a

#exit 0
