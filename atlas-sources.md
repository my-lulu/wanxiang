# 雨林里的中国 5A 景区

## 名录和介绍

本版从已有名录收录 31 个省级地区共 358 处景区。每处使用独立编号，附有对应的文化和旅游部资料链接，如[故宫博物院](https://sjfw.mct.gov.cn/site/dataservice/culdetails?curId=10&id=34780)、[乐山大佛](https://sjfw.mct.gov.cn/site/dataservice/culdetails?curId=10&id=35049)。简介为自行编写，结合地方掌故、自然科学和建筑知识。资料链接供核对景区身份与背景，文中的补充讲解、诗文选段和模型设计由本项目整理。诗文按通行版本以简体字节录，作者与篇名随摘句列出。

省级汇总只统计本版收录的条目。票价沿用原页面的历史参考信息，部分拆分与更正后的条目省略了原票价。优惠、预约、开放条件和实时评级以景区及主管部门公告为准，出行前可查看[文旅部景区查询](https://zwfw.mct.gov.cn/wycx/5ajlyjq/)。

- 根据[文旅部 2024 年 2 月公告](https://zwgk.mct.gov.cn/zfxxgkml/zykf/202402/t20240206_951222.html)与[2024 年 12 月公告](https://zwgk.mct.gov.cn/zfxxgkml/zykf/202412/t20241227_957450.html)整理了部分混写地名，包括五女山、衡水湖、扎龙、乾陵和冶力关等。
- 按[吉林名录](https://lyfw.mct.gov.cn/site/special/province?pkey=jilin&type=0)分列查干湖和嫩江湾，按[广西名录](https://lyfw.mct.gov.cn/site/special/province?pkey=guangxi&type=0)调整收录范围。黄河壶口瀑布两岸合为一条，归入[陕西名录](https://lyfw.mct.gov.cn/site/special/province?pkey=shanxi&type=0)，山西补入[乔家大院](https://sjfw.mct.gov.cn/site/dataservice/culdetails?curId=10&id=34815)。未对全部条目作实时官方核验。

## 图形资料和制作

采用省级轮廓和高程采样网格生成三角面和分层侧壁，地表颜色、河湖、阴影均已烘焙。水系与地貌经过概括，高度作了夸张。点位是人工选取的景区示意位置，联票与跨市景区以一个代表点展示。相邻图钉在屏幕上做少量避让。

每处景区分别设计构图。比如，周庄的两座桥呈直角，福建土楼围出圆形院落，黄龙的钙华池沿山势逐层铺开。三维模型复用树木、屋瓦、岩层等构件，省内缩略图和点开后的近景使用同一构图，近景有更多细节。为了让小图容易辨认，部分建筑、山体、人物和水系的相对大小、距离与朝向经过艺术处理。页面仅用于旅行浏览，不能用作导航或测绘依据。

- [DataV.GeoAtlas](https://datav.aliyun.com/portal/school/atlas/area_selector) 提供[省级轮廓](https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json)。右下角小图补充南海诸岛范围。
- [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 的 Terrarium 数值高程用于地形建模。Global ETOPO1 terrain data courtesy of the U.S. National Oceanic and Atmospheric Administration. Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. [数据致谢](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)
- [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) 1:10m 公共领域河流、湖泊数据。
- Three.js r128 负责离线三维渲染，Delaunator 用于制作网格。下方附有许可。

## Three.js

The MIT License

Copyright © 2010-2021 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

## Delaunator

ISC License

Copyright (c) 2021, Mapbox

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

