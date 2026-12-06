# Wordkin · 词枝

**查一个词，看整个词族。** A bilingual word-family dictionary for deeper English learning.

[在线体验](https://91longli666-rgb.github.io/wordkin/) · [报告问题](https://github.com/91longli666-rgb/wordkin/issues) · [开源许可](./LICENSE)

认识 heavy，不一定会用 heavily dependent on；认识 hot，也可能还不熟悉 hotly debated。词枝把同族词的读音、词性、含义和常见搭配放在同一个页面，减少反复切换查词的成本。

## 功能

- 搜索原形或派生词，反查对应词族。
- 同页查看音标、词性和中文释义，展开词条查看搭配、例句及词形变化。
- 点击朗读单词、搭配和例句；整族连播、英美语音偏好与慢速。
- 词性筛选、整族收藏、搜索历史、收藏导出。
- 桌面及手机布局；按 `/` 聚焦搜索，按 `Esc` 停止播放。

## 数据与边界

| 项目 | 当前数量 |
| --- | ---: |
| 可检索词条 | 89,508 |
| 带中文释义的词条 | 88,619 |
| 记录了派生关联的词 | 31,892 |
| 重点整理的词族 | 40 |

英汉释义与音标来自 [ECDICT](https://github.com/skywind3000/ECDICT)，派生关系及补充英文释义来自 [Princeton WordNet 3.1](https://wordnet.princeton.edu/)。按首字母拆分数据，查词时按需加载释义。

精选词族使用专门整理的关系、搭配和用法笔记，部分含原创双语例句。其他查询展示与查询词相连的两层派生关系，初次显示最多 24 个词，可继续展开。不会仅凭相似拼写生成新词，也不声称收齐所有同源词。词形变化与派生词分开展示。

原始释义可能含较旧或专业的义项，使用时需结合语境。音标不随英美朗读选项切换。

## 开发

需要 Node.js 20 或更新版本，无需安装第三方依赖。

```sh
git clone https://github.com/91longli666-rgb/wordkin.git
cd wordkin
npm run prepare-data
npm run build
npm start
```

打开 [http://127.0.0.1:4173](http://127.0.0.1:4173)。

```sh
npm run prepare-data # 下载固定版本的开放词典并提取数据
npm run build       # 根据词典分片与精选词族重建数据
npm test            # 检查词族反查、词形归一、建议与数据完整性
npm run standalone  # 生成单个 HTML 文件
```

| 路径 | 用途 |
| --- | --- |
| `dist/` | 网站全部页面、样式、逻辑与词典分片 |
| `data-source/curated.mjs` | 精选词族、搭配、原创例句与用法笔记 |
| `scripts/import-data.mjs` | 下载固定版本数据并提取词条与词族关系 |
| `scripts/build.mjs` | 数据整理，支持从已提交的分片重建 |
| `scripts/serve.mjs` | 本地预览服务器 |
| `scripts/verify.test.mjs` | 检索与数据完整性测试 |
| `.github/workflows/pages.yml` | 验证及 GitHub Pages 自动部署 |

应用源码、词库生成脚本和精选内容均已公开。完整词库由构建流程从固定版本的上游数据生成；首次运行先执行 prepare-data 和 build。缓存的 JSON 数据不是手工维护的源码。

## 部署

在仓库 **Settings → Pages → Source** 中选择 **GitHub Actions**。此后向 `main` 提交修改，工作流会先重建词典并运行测试，再发布 `dist/`。也可将 `dist/` 上传到其他静态托管服务。应用资源使用相对路径，支持项目子路径部署。

网站不需要常驻后端或付费 API 密钥。收藏和历史存储在访问者各自的浏览器中，不会自动跨设备同步。

## 发音与隐私

默认使用设备英文 Web Speech 语音，优先匹配所选英美口音；缺少对应口音时可能回退到其他英文语音。没有英文语音时尝试 [Free Dictionary API](https://dictionaryapi.dev/) 的录音。没有可用声音时会提示，实际语音效果取决于浏览器和系统。

项目没有账户系统或分析追踪。调用录音服务时，所查词会发送给 Free Dictionary API；外部词典链接会访问相应网站。托管平台按其自身政策处理基础访问日志。

## 参与改进

欢迎提交词族遗漏、释义修正和搭配补充。精选内容请编辑 `data-source/curated.mjs`，注明来源或说明例句为原创，运行构建和测试后提交。请勿加入受限制的词典全文、密钥或个人信息。

## 许可

应用代码及原创学习内容采用 [MIT 许可](./LICENSE)。第三方词典数据保留各自许可，详见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
