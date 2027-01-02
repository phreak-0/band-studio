# Joins web/ into one page: assets/index.html
import base64,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
g=lambda f:open('web/'+f,encoding='utf-8').read() if os.path.exists('web/'+f) else ''
font=lambda n:'data:font/woff;base64,'+base64.b64encode(open(f'fonts/inter-{n}.woff','rb').read()).decode()
css=g('style.css')
for k,n in dict(F300='light',F400='regular',F600='semibold',F700='bold',F800='extra',F900='black').items():css=css.replace('@@'+k+'@@',font(n))
js=''.join(g(n+'.js') for n in 'core art link zepp lua2js zpk calm qr pair phone device port update widgets app'.split())
page=g('index.html')
for k,v in dict(CSS=css,BAND=g('band.lua'),SHIM=g('shim.lua'),LIC=g('licenses.txt'),KIT=g('zeppkit.js'),FIT=g('fit.lua'),JS=js).items():page=page.replace('@@'+k+'@@',v)
open('assets/index.html','w',encoding='utf-8').write(page)
print('page',len(page))
