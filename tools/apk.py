# Builds manifest, resource table and unsigned APK by hand (binary Android formats)
import struct,zipfile,glob,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
def pool(strs):
    off=[];d=b''
    for s in strs:
        u=s.encode('utf-16-le');off.append(len(d));d+=struct.pack('<H',len(s))+u+b'\0\0'
    d+=b'\0'*(-len(d)%4);h=28+4*len(strs)
    return struct.pack('<HHIIIIII',1,28,h+len(d),len(strs),0,0,h,0)+b''.join(struct.pack('<I',o) for o in off)+d
A={'label':0x01010001,'icon':0x01010002,'name':0x01010003,'drawable':0x01010199,'exported':0x01010010,'launchMode':0x0101001d,'configChanges':0x0101001f,'mimeType':0x01010026,'minSdkVersion':0x0101020c,'versionCode':0x0101021b,'versionName':0x0101021c,'windowSoftInputMode':0x0101022b,'targetSdkVersion':0x01010270,'maxSdkVersion':0x01010271,'required':0x0101028e,'permission':0x01010006,'targetActivity':0x01010202,'allowBackup':0x01010280,'foregroundServiceType':0x01010599,'usesPermissionFlags':0x01010644}
NS='http://schemas.android.com/apk/res/android'
class Ref(int):pass
class Hex(int):pass
T=('manifest',{'package':'app.bandnotes','versionCode':59,'versionName':'11.9'},[
 ('uses-sdk',{'minSdkVersion':29,'targetSdkVersion':34},[]),
]+[('uses-permission',dict({'name':'android.permission.'+n},**({'maxSdkVersion':30} if n.startswith('BLUETOOTH') and n not in('BLUETOOTH_CONNECT','BLUETOOTH_SCAN') else {'usesPermissionFlags':Hex(0x10000)} if n=='BLUETOOTH_SCAN' else {})),[]) for n in
  ['CAMERA','BLUETOOTH','BLUETOOTH_ADMIN','BLUETOOTH_CONNECT','BLUETOOTH_SCAN','INTERNET','WAKE_LOCK','VIBRATE','REQUEST_INSTALL_PACKAGES','RECEIVE_BOOT_COMPLETED','REQUEST_IGNORE_BATTERY_OPTIMIZATIONS','FOREGROUND_SERVICE','FOREGROUND_SERVICE_CONNECTED_DEVICE','FOREGROUND_SERVICE_DATA_SYNC','FOREGROUND_SERVICE_LOCATION','ACCESS_FINE_LOCATION','ACCESS_COARSE_LOCATION','READ_PHONE_STATE','ANSWER_PHONE_CALLS','READ_CALL_LOG','READ_CONTACTS','POST_NOTIFICATIONS']+['health.READ_'+h for h in ('STEPS','SLEEP','HEART_RATE','OXYGEN_SATURATION','DISTANCE','ACTIVE_CALORIES_BURNED')]]+[
 ('uses-feature',{'name':'android.hardware.camera','required':False},[]),
 ('queries',{},[('package',{'name':'com.xiaomi.wearable'},[]),('intent',{},[('action',{'name':'android.intent.action.MAIN'},[]),('category',{'name':'android.intent.category.LAUNCHER'},[])])]),
 ('application',{'label':'Band Studio','icon':Ref(0x7f010000),'allowBackup':False},[
  ('activity',{'name':'app.bandnotes.MainActivity','exported':True,'launchMode':2,'configChanges':Hex(0x40003fb4),'windowSoftInputMode':Hex(0x10)},[
   ('intent-filter',{},[('action',{'name':'android.intent.action.MAIN'},[]),('category',{'name':'android.intent.category.LAUNCHER'},[])]),
   ('intent-filter',{},[('action',{'name':'android.intent.action.SEND'},[]),('category',{'name':'android.intent.category.DEFAULT'},[]),('data',{'mimeType':'text/plain'},[])])]),
  ('service',{'name':'app.bandnotes.Keep','exported':False,'foregroundServiceType':Hex(0x18)},[]),
  ('service',{'name':'app.bandnotes.Wait','exported':False,'foregroundServiceType':Hex(1)},[]),
  ('service',{'name':'app.bandnotes.Notes','label':'Band Studio','exported':True,'permission':'android.permission.BIND_NOTIFICATION_LISTENER_SERVICE'},[
   ('intent-filter',{},[('action',{'name':'android.service.notification.NotificationListenerService'},[])])]),
  ('receiver',{'name':'app.bandnotes.Boot','exported':True},[
   ('intent-filter',{},[('action',{'name':'android.intent.action.BOOT_COMPLETED'},[]),('action',{'name':'android.intent.action.MY_PACKAGE_REPLACED'},[])])]),
  ('activity-alias',{'name':'app.bandnotes.HealthInfo','exported':True,'targetActivity':'app.bandnotes.MainActivity','permission':'android.permission.START_VIEW_PERMISSION_USAGE'},[
   ('intent-filter',{},[('action',{'name':'android.intent.action.VIEW_PERMISSION_USAGE'},[]),('category',{'name':'android.intent.category.HEALTH_PERMISSIONS'},[])])])])])
def axml(T):
    names=sorted(A,key=A.get);S=list(names)
    def s(x):
        if x not in S:S.append(x)
        return S.index(x)
    N=0xffffffff;body=b''
    def node(t,ext):return struct.pack('<HHIII',t,16,16+len(ext),1,N)+ext
    def emit(e):
        nonlocal body
        n,at,kids=e;ats=b''
        for k,v in sorted(at.items(),key=lambda i:A.get(i[0],N)):
            ns=s(NS) if k in A else N;raw=N
            if isinstance(v,bool):ty,dv=0x12,N if v else 0
            elif isinstance(v,Ref):ty,dv=1,int(v)
            elif isinstance(v,Hex):ty,dv=0x11,int(v)
            elif isinstance(v,int):ty,dv=0x10,v
            else:ty,dv=3,s(v);raw=dv
            ats+=struct.pack('<IIIHBBI',ns,s(k),raw,8,0,ty,dv)
        body+=node(0x102,struct.pack('<IIHHHHHH',N,s(n),20,20,len(at),0,0,0)+ats)
        for c in kids:emit(c)
        body+=node(0x103,struct.pack('<II',N,s(n)))
    s('android');s(NS);body+=node(0x100,struct.pack('<II',s('android'),s(NS)));emit(T);body+=node(0x101,struct.pack('<II',s('android'),s(NS)))
    sp=pool(S);rm=struct.pack('<HHI',0x180,8,8+4*len(names))+b''.join(struct.pack('<I',A[n]) for n in names)
    return struct.pack('<HHI',3,8,8+len(sp)+len(rm)+len(body))+sp+rm+body
man=axml(T)
icon=axml(('adaptive-icon',{},[('background',{'drawable':Ref(0x7f010001)},[]),('foreground',{'drawable':Ref(0x7f010002)},[]),('monochrome',{'drawable':Ref(0x7f010003)},[])]))
# resources.arsc: package 0x7f, type 1 "mipmap", entry 0 "icon" -> res/icon.png
files=['res/icon.xml','res/bg.png','res/fg.png','res/mono.png'];c=len(files)
vp=pool(files);tp=pool(['drawable']);kp=pool(['icon','bg','fg','mono'])
spec=struct.pack('<HHIBBHI',0x202,16,16+4*c,1,0,0,c)+b'\0'*(4*c)
cfg=struct.pack('<I',64)+b'\0'*60
ent=b''.join(struct.pack('<HHI',8,0,i)+struct.pack('<HBBI',8,0,3,i) for i in range(c));eo=b''.join(struct.pack('<I',16*i) for i in range(c))
ty=struct.pack('<HHIBBHII',0x201,84,84+4*c+len(ent),1,0,0,c,84+4*c)+cfg+eo+ent
hs=288;pk=struct.pack('<HHII',0x200,hs,hs+len(tp)+len(kp)+len(spec)+len(ty),0x7f)+'app.bandnotes'.encode('utf-16-le').ljust(256,b'\0')+struct.pack('<IIIII',hs,1,hs+len(tp),c,0)+tp+kp+spec+ty
arsc=struct.pack('<HHII',2,12,12+len(vp)+len(pk),1)+vp+pk
z=zipfile.ZipFile('out/unsigned.apk','w')
def put(n,b,store=False):
    i=zipfile.ZipInfo(n,(2026,12,22,0,0,0));i.compress_type=0 if store else 8;i.external_attr=0o644<<16
    if store:
        pad=-(z.fp.tell()+30+len(n))%4
        if pad:i.extra=struct.pack('<HH',0xd935,pad)+b'\0'*pad   # keeps length = 4+pad, still aligned
    z.writestr(i,b)
put('resources.arsc',arsc,True);put('AndroidManifest.xml',man);put('classes.dex',open('out/classes.dex','rb').read());[put('assets/'+os.path.relpath(p,'assets'),open(p,'rb').read()) for p in sorted(glob.glob('assets/**',recursive=True)) if os.path.isfile(p) and not p.endswith('.woff')];put('res/icon.xml',icon);[put('res/'+n,open('logo/'+n,'rb').read(),True) for n in('bg.png','fg.png','mono.png')];z.close()
