"""Отрицательный контроль для GitHub Pages. Вызов python id_control.py путь_к_каталогу_сайта
Используется install.py из того же каталога. Два временных документа с одинаковым URL.
Реальные файлы книги не затрагиваются, сервис-воркер в этом контроле не регистрируется.
"""
from install import say,BASE,Path,sys,sha,json,start,isolated,urljoin,tempfile,sync_playwright
def main():
 site=Path(sys.argv[1]).resolve()
 with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
  folder=Path(tmp)/'control';folder.mkdir()
  (folder/'index.html').write_text('<!doctype html><title>Проверка</title><link rel="manifest" href="manifest.webmanifest">',encoding='utf-8')
  manifest=(site/'manifest.webmanifest').read_bytes()
  (folder/'manifest.webmanifest').write_bytes(manifest)
  srv,url,data=start(folder)
  say('manifest.webmanifest',sha(manifest),'· GitHub Pages',BASE)
  def observe(m,profile):
   data['manifest.webmanifest']=m
   home=Path(tmp)/profile
   c=isolated(pw,home)
   try:
    page=c.pages[0] if c.pages else c.new_page()
    page.goto(url)
    result=c.new_cdp_session(page).send('Page.getAppManifest')
    assert not result['errors'] and result['data'].encode()==m
    obs={k:result['manifest'][k] for k in ['id','scope','startUrl']}
    say(c.browser.version,profile,'исходный id',json.loads(m)['id'],'→',obs)
    assert obs['scope']==url==obs['startUrl']
    return obs['id']
   finally:c.close()
  try:
   bad=json.loads(manifest);bad['id']='./'
   before=observe(json.dumps(bad,ensure_ascii=False).encode('utf8'),'control')
   after=observe(manifest,'release')
   assert before!=url and before==urljoin(url,'/')
   assert after==url
   say('PASS · дефект относительного id воспроизводится. В поставке идентификатор приложения совпадает с адресом подпапки.')
  finally:srv.shutdown();srv.server_close()
if __name__=='__main__':main()
