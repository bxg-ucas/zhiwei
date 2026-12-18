import fs from 'node:fs'
const site=fs.readFileSync('docs/index.html','utf8')
const template=fs.readFileSync('src/client.template','utf8')
const kit=JSON.parse(site.split('const db=')[1].split(';\n')[0])
const repos=site.match(/,repos=(\{[^\n]+\})\n/)[1]
const catalog='// Generated from docs/index.html by node build.js\nexport const entries='+JSON.stringify(kit,null,2)+'\nexport const github='+repos+'\n'
const client=template.replace('__STATIC_HTML__',()=>JSON.stringify(site))
for(const [file,value] of Object.entries({'client.js':client,'catalog.js':catalog})){
 if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==value)throw Error('Run npm run build')}
 else fs.writeFileSync(file,value)
}
