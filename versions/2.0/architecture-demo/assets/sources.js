function renderSources(host, english) {
  const lang = (zh, en) => english ? en : zh;
  const title = lang('来源和引用', 'Sources and credits');
  const home = lang('主页', 'Home');
  const github = 'https://github.com/';
  const license = (path, label = lang('许可声明', 'License')) =>
    `<a class="source-license" href="${path}" target="_blank" rel="noopener">${label} ↗</a>`;
  const link = (name, repo) => repo
    ? `<a href="${repo.startsWith('https:') ? repo : github + repo}" target="_blank" rel="noopener noreferrer">${name} <span aria-hidden="true">↗</span></a>`
    : name;
  const groups = [
    [lang('交互设计与代码改编', 'Interaction and adapted code'), [
      [link('Atelier North', 'codrops/atelier-north'), lang('图书馆、校友会堂和东南院沿用 Codrops 示例的像素显现效果。团队替换了建筑影像，重新编排中文标题与正文。', 'The Library, Alumni Hall and Dongnan Hall adapt the pixel reveal from Codrops with campus photography and a new Chinese typographic layout.')],
      [link('ImageExpansionTypography', 'codrops/ImageExpansionTypography'), lang('五五楼和河海院将图片展开与标题移动结合，随滚动呈现建筑故事。', 'The 1955 Building and Hehai Hall pair expanding images with titles that move as readers scroll.'), license('editions/ImageExpansionTypography-LICENSE.txt')],
      [link('ImageToContent', 'codrops/ImageToContent'), lang('中山院和金陵院使用从封面图片过渡到建筑介绍的交互。', 'Zhongshan Hall and Jinling Hall use a transition from cover image to article.'), license('editions/ImageToContent-LICENSE.txt')],
      [link('React Bits · ScrollReveal', 'DavidHDev/react-bits/tree/main/src/content/TextAnimations/ScrollReveal'), lang('六朝松、南大门和中大院的阅读页将文字渐显效果改写为静态网页脚本。引用范围仅限这一段动画。', 'The Six Dynasties Pine, South Gate and Zhongda Hall readers adapt the text reveal for static pages. This credit covers the reveal animation only.')],
      [link('Liquid Glass', 'shuding/liquid-glass'), lang('校友唱片馆调整了玻璃折射区域和不同屏幕下的尺寸，并取消全局拖动。', 'The alumni record gallery resizes the refraction area for different screens and removes global dragging.'), license('alumni-records/vendor/liquid-glass.LICENSE.txt')],
      ['Keyline Icons', lang('站内导航与操作按钮选用部分 SVG 图标。', 'Selected SVG icons appear in navigation and controls.'), license('KEYLINE-LICENSE.txt', 'MIT')]
    ]],
    [lang('运行库', 'Libraries'), [
      [link('Three.js', 'mrdoob/three.js'), lang('渲染大礼堂三维模型与校友唱片馆。', 'Renders the Great Hall model and the alumni record gallery.'), license('assets/hall-3d-vendor.LICENSE.txt', lang('大礼堂', 'Great Hall')) + license('assets/THREE-LICENSE.txt', 'Three.js')],
      [link('Swiper 12.0.3', 'nolimits4web/swiper'), lang('支持触屏画廊的滑动浏览。', 'Enables swipe navigation in photo galleries.'), license('../vendor/SWIPER-LICENSE.txt', 'MIT')],
      [link('Phaser 3.90.0', 'phaserjs/phaser/tree/v3.90.0'), lang('绘制校园地图，支持拖动和缩放。', 'Renders the interactive campus map with pan and zoom.')]
    ]],
    [lang('开发依赖', 'Development dependencies'), [
      [link('Lenis', 'darkroomengineering/lenis'), lang('平滑滚动。相关工程使用 1.3.26 和早期的 @studio-freight/lenis 0.1.12。', 'Smooth scrolling across projects using 1.3.26 and @studio-freight/lenis 0.1.12.')],
      [link('imagesLoaded 5.0.0', 'desandro/imagesloaded') + ' · ' + link('EvEmitter 2.1.2', 'metafizzy/ev-emitter'), lang('检测图片加载状态并处理相关事件。', 'Track image loading and handle related events.')],
      [link('SplitType 0.3.4', 'lukePeavey/SplitType'), lang('将文字拆分为可分别控制动画的单元。', 'Splits text into units for animation.')],
      [link('GSAP', 'https://gsap.com/standard-license/'), lang('部分页面及参考示例包含 GSAP 和相关插件，适用 GSAP 的独立许可条款。', 'Some pages and demos include GSAP and its plugins under the GSAP license.')]
    ]],
    [lang('字体与许可', 'Typefaces and licenses'), [
      ['Anton · Cormorant Garamond · Inter', lang('建筑故事页字体。点击字体名称查看相应许可。', 'Typefaces for building stories. Select a name for license terms.'), license('editions/anton-license.txt','Anton') + license('editions/cormorant-garamond-license.txt','Cormorant Garamond') + license('editions/inter-license.txt','Inter')],
      [lang('大礼堂衬线字体', 'Great Hall serif fonts'), lang('大礼堂专题使用的两款衬线字体，依照 SIL 开放字体许可证使用。', 'Two serif typefaces used in the Great Hall feature under the SIL Open Font License.'), license('assets/fonts/hall-editorial-serif-LICENSE.txt','Editorial Serif') + license('assets/fonts/hall-line-serif-LICENSE.txt','Line Serif')]
    ]],
    [lang('设计参考与致谢', 'Design references and acknowledgments'), [
      [link('Character Ocean','jiezi1234/character-ocean/tree/52068c41c842a4023e07e496ba4767ac1a1ce19e') + ' · ' + link('ASCII Sharks','stackedlol/ascii-sharks/tree/c521e24a787e6d4cc460d4cf2b9815f25e4fe453'), lang('首页字符鲨鱼源自 Character Ocean，其上游 ASCII Sharks 动画代码未注明许可证。', 'The homepage shark animation derives from Character Ocean. Its upstream ASCII Sharks animation has no stated license.')],
      [link('pqoqubbw/icons','pqoqubbw/icons'), lang('底部导航图标的动效参考。', 'Motion reference for the bottom navigation icons.')],
      ['Persepolis Reimagined · Cella', lang('页面视觉与交互设计参考。', 'References for visual design and interaction.')]
    ]]
  ];
  document.title = title + ' · ' + CampusLanguage.t('site');
  host.innerHTML = `<article class="sources-page wrap">
    <div class="breadcrumbs"><a href="#home">${home}</a><span>/</span>${title}</div>
    <header><p class="section-kicker">SIPAILOU CAMPUS</p><h1>${title}</h1></header>
    ${groups.map(([heading, rows], i) => `<section class="source-group"><h2><span>0${i+1}</span>${heading}</h2>
      <dl>${rows.map(([name, desc, refs]) => `<div><dt>${name}</dt><dd>${desc}${refs ? '<div class="source-links">'+refs+'</div>' : ''}</dd></div>`).join('')}</dl></section>`).join('')}
    <p class="source-note">${lang('Phaser、React Bits 文字渐显片段及早期 Lenis 的完整许可文本尚待核对。原示例中的图片、字体和其他素材各有独立的使用条款。', 'Full license texts for Phaser, the adapted React Bits reveal and the earlier Lenis version remain to be verified. Images, fonts and other assets in the original demos have their own terms.')}</p>
    <a href="#home" class="inline-link">← ${home}</a></article>`;
}
