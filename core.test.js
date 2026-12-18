import {test} from 'node:test'
import assert from 'node:assert/strict'
import {apply,recommend} from '../index.js'
import {entries} from '../catalog.js'
import {execFileSync} from 'node:child_process'
const tools={}
apply({tools:{register(t){tools[t.name]=t}}})
const run=async(name,args)=>JSON.parse(await tools[name].execute(args))
test('目录与客户端均对应当前网站',()=>execFileSync(process.execPath,['build.js','--check']))
test('两步访谈任务，保密、免费、不会编程',async()=>{
 const result=await run('zhiwei',{query:'30份访谈录音转写和质性编码，免费，不能上传，不会编程'})
 assert.deepEqual(result.步骤.map(a=>a.推荐.map(x=>x.工具)),[['Buzz'],['Taguette']])
})
test('网站条目均能通过工具查到步骤和链接',async()=>{
 for(const id of Object.keys(entries)){
 const card=await run('zhiwei_guide',{id:+id})
 assert.equal(card.操作.length,3)
 assert.match(card.入口,/^https:\/\//)
 }
})
test('未知任务不推荐无关工具',()=>assert.equal(recommend({query:'修水管'}).步骤[0].推荐.length,0))
test('联动工具、免费筛选与无效输入',async()=>{
 assert.equal(recommend({query:'DeepSeek Harness'}).步骤[0].推荐[0].id,64)
 assert.ok((await run('zhiwei_guide',{id:64})).拓展[0].链接.startsWith('https://github.com/'))
 assert.equal(recommend({query:'NVivo',free:true}).步骤[0].推荐.length,0)
 assert.ok((await run('zhiwei_guide',{id:-1})).提示)
})
