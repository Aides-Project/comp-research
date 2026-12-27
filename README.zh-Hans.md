# 论文检索

[English](README.md)

## 概述 {#overview}

在 OpenAlex 查找论文和追踪引用，通过 Crossref 核对标识、发表日期及更正记录。PubMed 尚待运营方登记和配置联系方式，暂不可用。

## 功能 {#features}

- “论文与引用”支持按主题、作者、年份及发表日期检索，也可解析 DOI、追踪引用该作品的文献。“主题新作”小组件展示最近发表的最多三条匹配记录。
- “核对 DOI”用 Crossref 核实题名、出版物、作者与日期。请区分针对该论文的更正或撤稿通知，以及该记录作为通知时所指的其他论文。
- “PubMed · 默认关闭”暂不可用。运营方登记并配置后，可先找 PMID，再批量读取书目信息和原文入口。摘要与版权请到 PubMed 原站确认。
- “检索收藏”把用户填写的检索式、筛选条件与备注存入独立数据集。“书目比较”只按规范化后完全相同的 DOI 合并，保留各来源标识和差异值，提示撤稿与相似题名。

## 开始使用 {#getting-started}

1. 在所选领域启用所需来源，可先用 OpenAlex 匿名查询或 Crossref。“书目工作台”可绑定独立数据集。用对话技能时，明确选定来源并批准本轮本地模型请求。
2. 需要带密钥查询时，仅在 Aides 账户的安全字段中填写自己的密钥。OpenAlex 的本地权限为 `works.read`，仅在运营方完成登记和配置后才能启用 NCBI 的 `pubmed.read`。不要把密钥贴到对话或检索框中。
3. 选择检索论文、DOI 解析或引用此文。遇到同名作者，先核对作者候选与 ORCID，再把 A 开头的标识填入检索表单。解析 DOI 时清空其他字段。发表年份与起止日期任选一项，日期含首尾两天。
4. 在 OpenAlex 的“订阅主题”填写关键词，再添加“主题新作”。编辑器离线展示虚构的题名和发表日期。小号显示一篇，中号（默认）最多两篇，大号最多三篇。添加后，小组件在仪表盘上可见时会向 OpenAlex 发送匿名检索，请检查最近查询时间。清空主题可停止请求。要复用收藏，请将检索式复制到对应来源。
5. 可直接复制引用草稿，也可在“书目比较”粘贴最多八条允许复制的记录，每行一条完整 JSON，合计不超过 7,500 字符。核对差异后复制 RIS 草稿到文本文件。作者字符串保留在备注中，以免拆错姓名。缺少撤稿标记不能证明文献未撤稿。

## 示例 {#examples}

问“过去一个月有哪些论文引用了 10.1038/nature12373？列五篇并给出链接和理由。”先确认日期范围。宿主解析 DOI 后查询引用该作品的记录，按发表日期排序。收录时间和更新时间单独展示。每页最多五条。需要继续时，主动选择带密钥查询，并原样输入下一页游标，保留相同条件。换条件后清空游标。

在 Crossref 核对 DOI。仅在 PubMed 获准启用后试用 `sleep[Title] AND 2025[dp]`，沿用检索式和下一页偏移量继续读取。超出一万条请缩小范围。题名和 DOI 明确、没有差异或撤稿标记时，可复制候选到已启用的 Zotero 归属对话，核对作者、文库与分类，先按 DOI 查重，再单独批准写入。没有 Zotero 时可保留本地书目草稿。

## 使用条件 {#requirements}

需 Aides 0.8.6 或更新版本，双方支持原生展示 4、service v1、ecosystemServices v2 和 widgetPresentation v1。正式上架需通过目录审核。在线查询需联网。[OpenAlex](https://help.openalex.org/api/authentication/) 匿名额度由同一出口共享，游标查询使用个人密钥的额度，增购容量可能产生费用。[Crossref](https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication/) 可公开查询。宿主可通过 AIDES_RESEARCH_CONTACT 配置获准的项目维护邮箱。仅支持常见 ASCII 后缀的 DOI，其他格式请到原站核对。

两种 [PubMed](https://www.ncbi.nlm.nih.gov/books/NBK25497/) 模式均需维护者向 NCBI 登记 AidesResearch 和有效项目邮箱，并在服务器设置 AIDES_PUBMED_CONTACT。未配置时显示 contactRequired 并停止外发。NCBI 不担保准确性或为结果背书。资料仅供学习。摘要和文章可能受作者或出版方版权保护，复用前请查阅 [NCBI 政策与免责声明](https://www.ncbi.nlm.nih.gov/home/about/policies/)。

## 权限 {#permissions}

检索词、DOI、作者标识和筛选条件发送到选定来源，请勿包含私人信息。所有外部操作只读。题名、通知和链接仅作资料。只有明确批准的本地模型请求可获取允许使用的元数据。云模型、自动索引、向量化和后台同步均未启用。本地比较不联网、不调用模型、不读写数据集。仅审批后的检索收藏变更会写入本地数据集。

partial 表示结果不完整。遇到超时、服务不可用或限流，请核对缺失记录、重试时间及原查询条件，保留原游标。空结果仅表示该来源本页没有匹配。被拒时先核对所选操作与授权，禁止换凭据绕行。

撤销领域权限并解绑连接，再到 [OpenAlex](https://openalex.org/settings/api) 或 [NCBI](https://www.ncbi.nlm.nih.gov/account/) 轮换密钥。移除前可复制所需检索式。独立数据集与原站数据保留，重装后可重新绑定。版本冲突时先刷新并比较草稿，升级失败时保留可用版本。

## 开发 {#development}

使用 Node.js 24.12 或更高版本。将 AIDES_COMPONENT_CLI 设为[固定版本工具](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020)中 cli/index.mts 的绝对路径，CLI 和 SDK 使用同一版本。此开发版在工作流更新前需使用支持复数连接器目录与 widgetPresentation v1 的配套工具。按[英文开发步骤](README.md#development)检查双语页面及小组件的正常、空、错误与拒绝状态。在隔离宿主验证 ZIP 安装、撤权、移除和数据保留。只有 component/ 进入运行包。发布需另行授权。

## 贡献 {#contributing}

请阅读[贡献指南](CONTRIBUTING.md)，提供合成回归用例并在[更新日志](CHANGELOG.zh-Hans.md)说明授权变化。

## 许可 {#license}

采用 [MIT 许可](LICENSE)，请保留原版权与许可声明。各来源资料另按其使用条件处理。
