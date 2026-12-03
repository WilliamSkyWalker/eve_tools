// The Pages response and Vue navigations must declare the same preferred URL.
// Both server editions stay accessible. The project prefers Tranquility in search.
const origin = 'https://eve-kit.com'
const toolTitles = new Map([
  ['industry', ['工业制造计算', 'Manufacturing Calculator']],
  ['t2rank', ['T2 利润榜', 'T2 Profit Ranking']],
  ['pi', ['行星工业 PI', 'Planetary Industry']],
  ['market', ['吉他市场价格查询', 'Jita Market Prices']],
  ['market/reprocess', ['化矿计算', 'Reprocessing']],
  ['market/ore', ['矿石价值', 'Ore Value']],
  ['contracts', ['公开合同', 'Public Contracts']],
  ['lpstore', ['LP 商店', 'LP Store']],
  ['navigation', ['旗舰跳跃路线', 'Capital Route Planner']],
  ['wormhole', ['虫洞查询', 'Wormhole Lookup']],
  ['sovmap', ['主权势力地图', 'Sovereignty Map']],
  ['fitting', ['配船模拟器', 'Fitting Simulator']],
  ['dscan', ['D-Scan / Local', 'D-Scan / Local']],
  ['guides', ['PvE 攻略', 'PvE Guides']],
  ['links', ['友链', 'Links']],
])

export function pageMeta(pathname, locale = 'zh', contractsUnlocked = false) {
  const path = pathname.replace(/\/$/, '') || '/'
  const zh = locale === 'zh'
  let canonicalPath = path
  let label
  if (path === '/') {
    label = zh ? 'EVE Online 工业工具' : 'EVE Online Industry Tools'
  } else if (path === '/credits') {
    label = zh ? '致谢' : 'Credits'
  } else if (/^\/blueprint\/\d+$/.test(path)) {
    label = (zh ? '蓝图 ' : 'Blueprint ') + path.split('/').pop()
  } else {
    const match = path.match(/^\/(gf|of)\/(.+)$/)
    if (!match) return null
    const [, server, tool] = match
    if (tool === 'contracts' && !contractsUnlocked) return null
    const guide = tool.match(/^guides\/([^/]+)$/)
    const titles = toolTitles.get(guide ? 'guides' : tool)
    if (!titles) return null
    const region = server === 'gf' ? (zh ? '国服' : 'Serenity') : (zh ? '世界服' : 'Tranquility')
    label = titles[zh ? 0 : 1] + (guide ? ' · ' + guide[1] : '') + ' · ' + region
    canonicalPath = '/of/' + tool
  }
  return { title: label + ' | EVE Kit', url: origin + canonicalPath }
}
