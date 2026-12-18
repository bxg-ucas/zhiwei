import {entries,github} from './catalog.js'

export const name='zhiwei'
export const inject=['tools']
const kinds=['桌面软件','在线工具','插件扩展','AI 内置功能','Skill 技能包','命令行工具','编程语言']
const fees=['免费','有免费版，需核对额度','付费授权','查看官网额度']
const offline=new Set([1,3,4,7,10,11,15,16,17,25,26,27,33,34,35,36,37,39,41])
const flows=[
 [/转写|转文|听写|录音|语音识别|逐字稿|音频转/,'把录音变成初稿',[4,33]],
 [/访谈提纲|访谈设计|追问|访谈问题/,'准备访谈',[9,64]],
 [/质性|主题分析|扎根|编码|标注|访谈分析/,'标记原话并整理主题',[1,34]],
 [/文献综述|文献检索|找文献|搜论文|找论文|引文追踪/,'查找和追踪文献',[2,28]],
 [/文献综述|文献管理|参考文献|去重|插入引用|引文格式/,'整理与引用文献',[16,6,12]],
 [/翻译|中译英/,'比较译法',[21]],
 [/统计|量表|问卷分析|回归|计量|缺失值|分析问卷/,'分析调查数据',[3,15,35,36,41]],
 [/设计问卷|问卷设计|跳题|发放问卷|制作问卷/,'设计问卷',[38,14]],
 [/清洗|规范地名|合并表格|统一名称/,'清洗表格',[10,27,37]],
 [/框架图|研究思路图|流程图|技术路线|研究设计图/,'绘制研究框架',[22]],
 [/社会网络|网络图|合作网络|共现网络/,'绘制网络',[17]],
 [/地图|空间分析/,'绘制地图',[11]],
 [/可视化|统计图|画图|图表/,'呈现数据',[23,27]],
 [/汇报|幻灯片|ppt/,'制作汇报',[24,67]],
 [/政策文本|政策分析|词频|语料/,'分析文本',[7,13,34]],
 [/技能包|skill|github/,'发现扩展与开源项目',[64,9,62,60]],
 [/数据库|sql/,'查询数据表',[39]]
]
function card(id,full=false){
 const r=entries[id]
 const result={id,工具:r.n,类型:kinds[r.t],用途:r.s,费用:fees[r.f],入口:r.u,注意:r.w}
 if(full)Object.assign(result,{简介:r.d,操作:r.steps,练习:r.a,目标:r.b,示例:r.p||undefined})
 if(github[id])result.拓展=github[id].map(([说明,path])=>({说明,链接:'https://github.com/'+path}))
 if(id===64)result.配套练习='打开侧栏知未 → AI 工具 → DeepSeek Harness → 第 05 节，可下载访谈提纲检查 SKILL.md。'
 return result
}
const norm=v=>v.toLowerCase().replace(/\s+/g,'')
export function recommend({query='',free=false,local=false,noCode=false}={}){
 const q=norm(query)
 if(!q)return {提示:'请描述要做的任务，或给出工具名称。'}
 free=free||/免费|零预算|不付费/.test(q)
 local=local||/本地|离线|不能上传|不上传|不出电脑|不联网|保密/.test(q)
 noCode=noCode||/不会编程|零代码|不写代码|不要代码|不懂代码|不想编程|不编程|零基础/.test(q)
 const allow=i=>(!free||entries[i].f===0)&&(!local||offline.has(i))&&(!noCode||![5,6].includes(entries[i].t))
 const ids=Object.keys(entries).map(Number)
 const direct=ids.filter(i=>{const n=norm(entries[i].n);return n===q||(n.length>1&&(q.includes(n)||n.includes(q)))})
 const steps=flows.filter(([re])=>re.test(q)).map(([,s,a])=>[s,a])
 if(!steps.length&&/访谈/.test(q))steps.push(['整理访谈',[4,1,34]])
 if(direct.length)steps.unshift(['按名称查找',direct.sort((a,b)=>Number(norm(entries[b].n)===q)-Number(norm(entries[a].n)===q)||entries[b].n.length-entries[a].n.length)])
 if(!steps.length){
  const scores=ids.map(i=>[i,[...new Set(entries[i].k.toLowerCase().split(' '))].filter(x=>x.length>1&&q.includes(x)).reduce((v,x)=>v+x.length,0)])
  steps.push(['按关键词查找',scores.filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])])
 }
 const result={筛选:{仅免费:free,本地处理:local,无需代码:noCode},步骤:[]}
 const seen=new Set()
 for(const [s,a] of steps.slice(0,5)){
  let candidates=a.filter(i=>allow(i)&&!seen.has(i)).slice(0,2)
  if(!candidates.length&&a.some(i=>seen.has(i)))continue
  candidates.forEach(i=>seen.add(i))
  result.步骤.push({任务:s,推荐:candidates.map(i=>card(i)),首步:candidates.length?entries[candidates[0]].steps[0]:'资料库暂无符合条件的选项。请补充任务或询问能否调整条件。'})
 }
 if(local)result.本地说明='指材料在本机处理，安装、模型下载或激活仍可能需要联网。不要把敏感原文粘贴进对话。'
 return result
}
export function apply(ctx){
 function register(name,description,properties,required,run){
  ctx.tools.register({name,description,parameters:{type:'object',properties,required,additionalProperties:false},
   output:{schema:{type:'string'},render:(_,text)=>[{type:'text',text}]},
   async execute(input){try{return JSON.stringify(run(input))}catch{return JSON.stringify({提示:'请检查输入的字段与类型。'})}}
  })
 }
 register('zhiwei','知未。根据科研任务或工具名从本地目录找软件、AI、Skill 和 GitHub 项目。只传任务摘要和限制，不传研究原文。按步骤给出首选和理由、费用及链接；不虚构未匹配的推荐。需要教程时用结果中的 id 调 zhiwei_guide。',{
  query:{type:'string',description:'简短科研任务或工具名，如访谈录音转写和质性编码'},
  free:{type:'boolean',description:'仅免费，不含部分免费'},
  noCode:{type:'boolean',description:'仅无需写代码的工具'},
  local:{type:'boolean',description:'仅可在本机处理数据的候选'}
 },['query'],recommend)
 register('zhiwei_guide','知未。用 zhiwei 返回的数字 id 查阅工具教程、示例和可用的项目链接。按用户情况一步一步指导，不自动安装。',{id:{type:'integer'}},['id'],({id})=>Number.isInteger(id)&&entries[id]?card(id,true):{提示:'请先调用 zhiwei 找到有效的数字 id。'})
}
