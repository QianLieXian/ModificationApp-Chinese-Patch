# Modification App 0.13.0 简体中文补丁

非官方汉化，供持有原版的成年玩家使用。汉化日期 2026-12-20，补丁版本 v1.0.0。

| 平台 | Windows 上运行的补丁 | 需要自行准备的原版文件 |
| --- | --- | --- |
| Windows | [ModificationApp-ZH-CN.bat](https://github.com/QianLieXian/ModificationApp-Chinese-Patch/releases/download/v1.0.0/ModificationApp-ZH-CN.bat) | ModificationApp.exe 和 ModificationApp.pck |
| Android | [ModificationApp-Android-ZH-CN.bat](https://github.com/QianLieXian/ModificationApp-Chinese-Patch/releases/download/v1.0.0/ModificationApp-Android-ZH-CN.bat) | 上面两个 Windows 文件，加同版本原版 APK |

两个 BAT 都在 Windows 电脑上运行。仓库和发布附件只提供汉化文本、脚本及补丁，不含游戏本体或签名密钥。

## 安装

1. 把表中对应的原版文件与 BAT 放在同一个可写目录。先备份存档。原版资源校验失败时，请检查版本。
2. 双击对应 BAT。需要 Node.js 24 或更高版本，缺少时可按提示下载便携版。
3. Windows 版生成独立的 CN-Patch 目录，以后双击其中的 Play-CN.bat。原版文件保留。再次制作前先移走旧的 CN-Patch。
4. Android 版会用原版 APK 的引擎和同版 Windows 资源生成 ModificationApp-0.13.0-ZH-CN.apk，传到手机安装即可。再次制作前请移走旧的中文 APK。

### 安卓打包与存档

请先安装 JDK 17 或更高版本，确保命令行能找到 java 和 keytool。缺少 Android Build Tools 时可按提示下载 35.0.0。脚本会校验下载文件，并检查成品的签名和对齐。

中文 APK 与原版包名相同，签名不同，通常无法直接覆盖原版。**卸载会清除应用数据，请确认存档已备份再操作。** 首次制包会在 %LOCALAPPDATA%\ItchChinesePatch 生成 ModificationApp.p12 和 ModificationApp.p12.txt。请私下保存这两个文件，后续使用同一密钥制作更新，切勿上传。

## 翻译和测试范围

由 AI 助手按剧情分段翻译，未调用批量翻译服务。含 3,970 条去重对白和 372 条其他文本，涵盖菜单、道具、提示和剧情分支。沿用原字体并为中文调用系统字体。图片内文字可能仍为原文。尚未逐路线通关，个别排版及机型兼容性仍需反馈。

## 更新与反馈

游戏更新后，汉化可能跟进不及时。欢迎在 [Issues](https://github.com/QianLieXian/ModificationApp-Chinese-Patch/issues/new) 留下游戏版本、平台、复现步骤及报错，安卓请附机型与系统版本。请勿附上游戏本体、存档或签名文件。

## 从源码构建

在 Windows PowerShell 中分别运行 .\build.ps1 和 .\build-android.ps1。src 与 android 中的 zh-CN.json 以原文 SHA-256 为键。修改译文时请同步两份词表。原版校验值如下。

~~~text
PCK  bea81b05c8f8ba92c096f77368239e2afdf1a7bb7d4d82be3ff3c5796ddceed8
APK  375b713772348a51fd1549f15398c64ea5d5e2210e5a438f42af82ce93037172
~~~

