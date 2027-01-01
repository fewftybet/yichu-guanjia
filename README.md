# 衣橱管家 · YichuGuanjia

> 本地优先、中文优先的 Android 衣橱与穿搭管理应用，基于 **React Native + Material 3**。
> A local-first wardrobe & outfit manager for Android, built with React Native and Material 3.

衣橱管家帮你把衣柜“装进手机”：拍照记录每件衣物，按上装/下装/鞋子/配饰分类，管理集合；用造型库把衣服搭配成套并打上季节标签；每天一键记录穿搭，统计穿着次数并提醒洗衣。所有数据只保存在手机上，不需要账号，也没有网络权限。

## 界面预览

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/01-home.png" width="230" alt="我的衣橱首页" />
      <br /><sub><b>我的衣橱</b>：Material 3 大标题顶栏、集合 / 造型库入口、衣橱统计与调色 / 筛选 / 搜索按钮；底部为导航栏和“＋”添加入口。</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/02-add.png" width="230" alt="添加入口" />
      <br /><sub><b>添加入口</b>：斜切双色面板，一键选择“添加一件新衣物”或“记录一次穿搭”。</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/03-category-tops.png" width="230" alt="上装类别" />
      <br /><sub><b>类别浏览</b>：上装等大类以轮播卡片呈现，带雪碧图动画，右上角可直接进入类别编辑。</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/04-category-shoes.png" width="230" alt="鞋子大类" />
      <br /><sub><b>鞋子大类</b>：内置网眼鞋、篮球鞋、保暖鞋、帆布鞋、板鞋、老爹鞋、马丁靴等 11 种新鞋型。</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/05-edit-types.png" width="230" alt="编辑类别" />
      <br /><sub><b>编辑类别</b>：系统内置类型（T恤、衬衫、夹克……）与自定义类型都可以重命名或删除。</sub>
    </td>
    <td align="center" width="33%"></td>
  </tr>
</table>

> 以上截图来自真机运行（中文界面、Material 3 主题），后续版本界面可能略有调整。

## 功能特性

- **衣橱管理**：上装 / 下装 / 鞋子 / 配饰四大类，记录名称、类型、版型、尺码、数量、颜色、季节、购买日期与照片
- **快速录入**：拍照 / 相册导入、批量按图片数量创建、自动取色
- **自动去背景（端侧）**：上传照片后可离线抠图（设置里有“自动去除照片背景”开关）。使用打包在 APK 内的 U2NetP ONNX 小模型 + ONNX Runtime 在设备本地推理，不需要联网或 Google 服务；抠图结果以**有损 WebP（保留透明通道、最长边 ≤480px、质量 72）**压缩保存，关闭开关时仍保存 500px JPEG（质量 40）
- **存储膨胀控制**：图片在上传/抠图阶段即完成压缩；ImageResizer 产生的中间临时图片在读取后立即删除，取色用的临时文件也按实际格式（jpg/png/webp）命名并在用完后清理，避免缓存目录随使用增长
- **检索与统计**：按类别 / 类型 / 季节 / 颜色筛选和搜索；衣橱统计、穿着热力图
- **集合**：自定义集合、颜色、排序与折叠分组
- **造型库**：从衣橱里挑选衣物拼成造型；支持标签（如 冬季 / 夏季 / 通勤）、收藏；按标签和收藏筛选；点“穿这套”直接生成穿搭记录
- **从造型库选衣**：手动记录穿搭时，可点造型胶囊一键勾选整套衣物，再按需增减
- **类型管理**：内置类型与自定义类型都可以重命名或删除（内置类型按当前语言保存别名）；“鞋子”大类内置了网眼鞋、篮球鞋、保暖鞋、帆布鞋、板鞋、老爹鞋、玛丽珍鞋、洞洞鞋、马丁靴、芭蕾舞鞋、足球鞋等类型
- **多语言**：简体中文（默认），同时支持 English、العربية、Español、Italiano
- **界面**：Material 3 (Material You) 设计、深浅色主题、更大字号并跟随系统字体缩放、全应用竖屏
- **提醒**：每日记录提醒、洗衣提醒
- **备份**：设置内导出 / 导入 JSON；可把旧版 ClosetArchive 导出的备份导入进来
- **隐私**：数据全部本地存储；`AndroidManifest` 主动移除了 `INTERNET` 等权限（应用不联网）

## 与上游版本的差异

本项目基于 [Project-ClosetArchive](https://github.com/bahaaTuffaha/Project-ClosetArchive) 二次开发，主要改动：

1. 完整中文本地化（界面词条、提醒、衣物类型、季节、版型等），新装默认中文
2. 新增造型管理 / 造型库 / 标签 / 收藏；记录穿搭时可直接从造型库选衣
3. 内置类型支持重命名 / 删除；新增“鞋子”类别名（原“鞋履”）与十一种新鞋类类型
4. 按 Material 3 重新设计 UI（主题、配色、顶栏、底部导航、卡片、表单、对话框、动画）
5. 移除 AI/LLM 数据导出模块及其依赖，保持纯本地、无 AI 功能
6. 性能与体积优化：只打 arm64-v8a、雪碧图转 WebP、图标字体按需打包、开启 R8 与资源压缩，APK 从约 101 MB 降到约 27.7 MB
7. 全页面锁定竖屏；应用更名为“衣橱管家”
8. 新增端侧自动去背景（U2NetP ONNX 离线模型，ONNX Runtime 推理）与存入图片压缩（WebP/JPEG），清理临时文件防止缓存膨胀

## 参考与致谢

本项目是在以下开源项目与设计资源的基础上完成的修改版，在此致谢。

### 应用仓库

| 仓库 | 作用 | 许可 |
| --- | --- | --- |
| [bahaaTuffaha/Project-ClosetArchive](https://github.com/bahaaTuffaha/Project-ClosetArchive) | **基础应用**：衣橱物品、集合、穿搭日志、筛选、洗衣提醒、导入导出与本地存储来自它 | MIT |
| [kamil-kucharski/vestiq](https://github.com/kamil-kucharski/vestiq) | **造型管理参考**：造型（Outfit）数据模型、已保存造型库、造型标签/收藏、从衣橱选衣拼搭的交互思路参考 | MIT |

### UI 与动效 / 特效参考

| 仓库 | 作用 |
| --- | --- |
| [android/compose-samples](https://github.com/android/compose-samples) | **Material 3 / Material You 界面设计参考**：配色体系、圆角卡片、导航栏与 FAB、表单和列表的视觉范式。它是 Kotlin + Jetpack Compose 示例集，本项目为 React Native，仅参考设计语言，**不是运行依赖** |
| [wasabeef/awesome-android-ui](https://github.com/wasabeef/awesome-android-ui) | **Android UI/UX 与动效库索引**：本项目的 ripple 点击反馈、FAB 与胶囊导航指示器、卡片错峰入场、标签出现动画、原生页面转场等动效按其中同类模式实现（使用 Reanimated 与 React Navigation）。该项目是资源索引，**不是运行依赖** |

### 运行时开源库（节选）

- [react-native-paper](https://github.com/callstack/react-native-paper) — Material 3 主题与组件（按钮、输入框、Chip、FAB、Dialog 等）
- [react-native-reanimated](https://github.com/software-mansion/react-native-reanimated) — 动画与手势驱动
- [react-native-gesture-handler](https://github.com/software-mansion/react-native-gesture-handler) — 手势
- [React Navigation](https://github.com/react-navigation/react-navigation) — native-stack / bottom-tabs 导航
- [Redux Toolkit](https://github.com/reduxjs/redux-toolkit) + [redux-persist](https://github.com/rt2zz/redux-persist) — 状态与本地持久化
- [react-native-vector-icons](https://github.com/oblador/react-native-vector-icons) — 图标字体
- [ONNX Runtime](https://github.com/microsoft/onnxruntime) — Android 端本地推理 U2NetP 分割模型
- 其余依赖见 [package.json](package.json)

### 端侧模型

- [U-2-Net (U2NetP)](https://github.com/xuebinqin/U-2-Net) — 显著目标分割模型（Apache-2.0）。本项目使用其轻量版 `u2netp.onnx`（约 4.6MB，文件取自 [rembg releases](https://github.com/danielgatis/rembg/releases/tag/v0.0.0)）对衣物做前景分割；模型随 APK 打包，完全离线推理。许可全文见 [docs/licenses/U-2-Net-LICENSE.txt](docs/licenses/U-2-Net-LICENSE.txt)

### 许可

本项目沿用上游的 **MIT License**（见 [License](License)，原始版权声明 `Copyright (c) 2023 Bahaa Tuffaha` 保留）。
端侧分割模型 U2NetP 来自 U-2-Net（Apache-2.0），许可全文见 [docs/licenses/U-2-Net-LICENSE.txt](docs/licenses/U-2-Net-LICENSE.txt)；ONNX Runtime 等其他依赖的许可见各自项目。
本项目为独立修改版，与上述项目的作者没有隶属或背书关系；相关名称与商标归各自所有者。

## 技术栈

- React Native 0.82（新架构 / Hermes）
- TypeScript
- React Native Paper（Material 3 主题）
- React Navigation（native-stack + bottom-tabs，全部页面竖屏）
- Redux Toolkit + redux-persist（文件系统持久化）
- React Native Reanimated 4 + Gesture Handler（动效与手势）
- ONNX Runtime Android 1.20 + U2NetP 模型（端侧图像分割 / 自动去背景）
- NativeWind（Tailwind 样式）
- Jest（单元测试）

## 项目结构

```
screens/        页面（我的衣橱、造型库、造型编辑、选衣、记录、设置、类别、统计等）
components/     通用组件（项目卡片、选衣格、弹窗、BackButton、DatePicker 等）
redux/          Redux store 与 slices（items、categories、settings）及单元测试
routers/        原生栈与底部导航
utils/          主题（Material 3）、本地化、类型工具、备份导入导出等
assets/images/  图标与 WebP 雪碧图
android/ios/    原生工程（Android 为当前发布目标）
```

## 构建 Android APK

前置环境：

- Node.js 20+
- JDK 17
- Android SDK（platform 36、build-tools 35/36、platform-tools、NDK 27.1.12297006、CMake 3.22.1）
- 在 `android/local.properties` 写入 `sdk.dir=<你的 Android SDK 路径>`（该文件不进仓库）

```bash
npm install
cd android
# Windows
gradlew.bat assembleRelease
# macOS / Linux
./gradlew assembleRelease
```

产物在 `android/app/build/outputs/apk/release/app-release.apk`。

说明：

- 当前 release 只构建 **arm64-v8a**（`android/gradle.properties` 中的 `reactNativeArchitectures=arm64-v8a`），如需兼容 32 位旧机，可改为 `armeabi-v7a,arm64-v8a` 重新打包。
- release 已开启 R8 + 资源压缩，并配置了 `android/app/proguard-rules.pro` 的原生模块 keep 规则。
- 当前构建使用仓库自带的 debug keystore 签名（`android/app/debug.keystore`），仅用于侧载测试；正式发布请替换为你自己的 release keystore。
- 页面雪碧图与插画使用 WebP；重新生成时保持 `assets/images/sprites/**` 下的 `.webp` 文件名即可。
- APK 内置 U2NetP 模型（约 4.4MB）与 ONNX Runtime，因此体积增至约 48.7MB（arm64）；所有推理在本机完成，无需联网。

## 下载

请前往仓库的 [Releases](../../releases/latest) 页面下载已打包的 APK（`YichuGuanjia-v1.3.0-arm64.apk`）。

- 版本：v1.3.0（versionCode 11）
- 包名：`com.myclosetx`
- 体积：约 48.7 MB（arm64-v8a）
