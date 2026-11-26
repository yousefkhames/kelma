import asyncio, edge_tts, json, subprocess, os
words=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./data/words.js').KELMA_WORDS))"]))
VOICE='en-US-AriaNeural'
jobs=[]
for w in words:
    jobs.append((w['id'],w['en'],'-10%'))
    jobs.append((w['id']+'x',w['ex'],'-5%'))
async def one(k,t,r):
    raw=f'/tmp/raw/{k}.mp3'; out=f'audio/{k}.mp3'
    if os.path.exists(out): return
    for a in range(5):
        try:
            await edge_tts.Communicate(t,VOICE,rate=r).save(raw)
            subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-ac','1','-ar','24000','-b:a','32k',out],check=True)
            return
        except Exception as e: await asyncio.sleep(2)
    print('FAIL',k)
async def main():
    sem=asyncio.Semaphore(5)
    async def w(j):
        async with sem: await one(*j)
    await asyncio.gather(*[w(j) for j in jobs])
asyncio.run(main())
