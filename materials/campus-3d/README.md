# 四牌楼校园 3D 模型

## 独立模型

下载 GLB 可在支持 glTF 2.0 的工具里打开。HTML 为原有交互预览，下载后用浏览器打开。体育馆和六朝松以 ZIP 提供，解压即可得到原始 GLB。

| 地点 | 模型 | 预览 |
| --- | --- | --- |
| 四牌楼大礼堂 | [GLB](大礼堂3D/四牌楼大礼堂.glb) | [HTML](大礼堂3D/四牌楼大礼堂.html) |
| 四牌楼南大门 | [GLB](南大门3D/四牌楼南大门.glb) | [HTML](南大门3D/四牌楼南大门.html) |
| 体育馆 | [ZIP](校园建筑3D/体育馆.zip) | [HTML](校园建筑3D/体育馆.html) |
| 河海院 | [GLB](校园建筑3D/河海院.glb) | [HTML](校园建筑3D/河海院.html) |
| 工艺实习场 | [GLB](校园建筑3D/工艺实习场.glb) | [HTML](校园建筑3D/工艺实习场.html) |
| 六朝松 | [ZIP](校园建筑3D/六朝松.zip) | [HTML](校园建筑3D/六朝松.html) |

保留目录结构后，可用 `node 校园建筑3D/build.cjs` 在原位重新生成体育馆、河海院、工艺实习场和六朝松的 GLB 与预览。

## 导览站中的模型源码

[website](website) 保存最终版校园导览的 Three.js 模型代码。下面列出 21 处地点在导览站中的模型入口。

| 源文件 | 模型 |
| --- | --- |
| [hall-model.js](website/hall-model.js) | 大礼堂 |
| [campus-existing-models.js](website/campus-existing-models.js) | 南大门、体育馆、河海院、工艺实习场 |
| [campus-massing.js](website/campus-massing.js) | 六朝松及导览场景中的模型装配 |
| [campus-building-models.js](website/campus-building-models.js) | 图书馆、梅庵、南高院、东南院、孟芳图书馆、中山院、科学馆·健雄院、生物馆·中大院、前工院、牙科大楼·金陵院、校友会堂、五四楼、五五楼、动力楼、吴健雄纪念馆 |

[Three.js 许可证](website/THREE-LICENSE.txt)
