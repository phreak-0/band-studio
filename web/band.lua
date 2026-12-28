--@core
-- Band Studio face for Xiaomi Smart Band 9 Pro (336x480). CFG, IDX and PAGES are prepended by the app.
local lvgl = require("lvgl")
local HIDDEN, CLICKABLE = lvgl.FLAG.HIDDEN, lvgl.FLAG.CLICKABLE
local ACC, DIM, GREY, CARD, WHITE = CFG.accent, 0x8E8E93, 0x2C2C2E, 0x1C1C1E, 0xFFFFFF
-- MiSans Demibold advance widths per 1000, char 32..126, for manual centering
local W = {287,286,373,710,584,837,724,202,329,329,439,614,284,457,284,415,637,433,577,595,601,605,614,537,636,611,284,286,614,614,614,507,829,694,678,708,749,600,580,739,734,260,508,685,576,888,737,784,641,784,647,618,613,712,695,1003,677,662,613,353,355,353,454,455,282,550,607,542,607,568,370,607,587,264,265,544,265,887,587,587,607,607,403,491,382,587,544,828,535,553,488,364,238,364,552}
local function strw(s)
  local w = 0
  for i=1,#s do local b=string.byte(s,i) if b<127 and b>31 then w=w+W[b-31] elseif b>=192 then w=w+590 end end
  return w
end
local fonts, shown = {}, {}
local function font(s, thin) -- semibold on wallpapers and the glass and dial faces
  if CFG.bold~=1 then thin=true end
  local k = s..(thin and "r" or "b")
  if not fonts[k] then
    local ok, f = false, nil
    if not thin then ok, f = pcall(lvgl.Font, "MiSans-Demibold", s, "normal") end
    if not (ok and f) then ok, f = pcall(lvgl.Font, "MiSans-Regular", s) end
    if not (ok and f) then ok, f = pcall(function() return lvgl.BUILTIN_FONT.MONTSERRAT_14 end) end -- a watch without MiSans still shows its text
    fonts[k] = ok and f or false
  end
  return fonts[k] or nil
end
local function box(parent, x, y, w, h, color, r)
  local o = lvgl.Object(parent, { x=x, y=y, w=w, h=h, bg_color=color or 0,
    bg_opa=lvgl.OPA(color and 100 or 0), border_width=0, pad_all=0, radius=r or (color and 16 or 0) })
  o:clear_flag(lvgl.FLAG.SCROLLABLE) o:clear_flag(CLICKABLE) o:add_flag(lvgl.FLAG.EVENT_BUBBLE)
  return o
end
local function disc(p, x, y, r, c) return box(p, math.floor(x-r+0.5), math.floor(y-r+0.5), r*2, r*2, c, r) end
local function move(o, x, y) o:set { x=math.floor(x+0.5), y=math.floor(y+0.5) } end
local function label(parent, x, y, size, color, text, thin)
  return lvgl.Label(parent, { x=x, y=y, text=text or "", text_color=color, text_font=font(size, thin) })
end
local function txt(o, s) if shown[o]~=s then shown[o]=s o:set { text=s } end end
-- centre text on x (default: middle of the screen)
local function mid(o, s, size, x) if shown[o]~=s then shown[o]=s o:set { x=math.floor((x or 168)-strw(s)*size/2000+0.5), text=s } end end
-- taps only: holding still reaches the band, which opens its own edit screen
local function tap(o, fn) o:add_flag(CLICKABLE) o:onevent(lvgl.EVENT.SHORT_CLICKED, function() pcall(fn) end) return o end
local function show(o, on) if on then o:clear_flag(HIDDEN) else o:add_flag(HIDDEN) end end
local root = box(nil, 0, 0, 336, 480) root:set { bg_opa=lvgl.OPA(100) }
local clockv = box(root, 0, 0, 336, 480)
local opened, idle, view = false, 0, nil
local ZONE = { 0, 0, 336, 480 } -- where three quick taps open the notes
local function src(name) return SCRIPT_PATH..name..".png" end
local function pic(p, x, y, name)
  local o = p:Image { x=x, y=y, src=src(name) }
  o:clear_flag(CLICKABLE) o:add_flag(lvgl.FLAG.EVENT_BUBBLE)
  return o
end
local function digits(p, spots) -- spots: { x, y, image prefix }
  local o, last = {}, {}
  for i,q in ipairs(spots) do o[i]=pic(p, q[1], q[2], q[3].."0") end
  return function(text) for i,q in ipairs(spots) do
    local d=text:sub(i,i)
    if last[i]~=d then last[i]=d o[i]:set { src=src(q[3]..d) } end
  end end
end
local DAYS = {"Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"}
local MONTHS = {"January","February","March","April","May","June","July","August","September","October","November","December"}
local function today()
  local y,m,d,w = os.date("%Y-%m-%d-%w"):match("(%d+)-(%d+)-(%d+)-(%d+)")
  w = tonumber(w) return tonumber(y), tonumber(m), tonumber(d), w==0 and 7 or w
end
local function date() local _,_,d,w = today() return DAYS[w]:sub(1,3).." "..d end
local function civil(y, m, d) -- days since 1970-01-01
  if m<=2 then y=y-1 end
  local e = y//400 local yo = y-e*400
  local doy = (153*(m+(m>2 and -3 or 9))+2)//5+d-1
  return e*146097+yo*365+yo//4-yo//100+doy-719468
end
local function hm(h, m) return string.format("%02d:%02d", h, m) end
local function read(p) local ok, s = pcall(function() local f=io.open(p,"r") if not f then return nil end local s=f:read("*a") f:close() return s end) return ok and s or nil end
local function write(p, s) pcall(function() local f=io.open(p,"w") if f then f:write(s) f:close() end end) end
local function feedof(name, fn, gone) -- the band multiplies its own values by 256; its largest number means it has no value
  local ok, dm = pcall(require, "dataman")
  if ok then pcall(dm.subscribe, name, root, function(_, raw) local v=raw//256 if v>=8388607 or v<=-8388607 then if gone then pcall(gone) end else pcall(fn, v, raw) end end) end
end
local DEG = { weatherCurrentTemperature=1, weatherTodayTemperatureMax=1, weatherTodayTemperatureMin=1 }
local function watch(name, fn, gone) -- temperatures follow the unit the band is set to, and change with it
  if not DEG[name] then return feedof(name, fn, gone) end
  local c, f, far = nil, nil, false
  local function say()
    if c==nil then if gone then gone() end return end
    if not far then fn(c) return end
    local w = (c*18+325)//10
    if f~=nil and math.abs(f-w)<=3 then w=f end
    fn(w)
  end
  feedof(name, function(v) c=v say() end, function() c=nil say() end)
  feedof("weatherTemperatureUnit", function(_, raw) local on = raw~=0 if on~=far then far=on if c~=nil then say() end end end)
  feedof(name.."Fahrenheit", function(v) f=v if far and c~=nil then say() end end)
end
local function sprite(p, set, n) -- proportional text made of PNG glyphs ("*" stands for the degree sign)
  local o, name, gw = {}, {}, CFG.gw[set]
  for i=1,n do o[i]=pic(p,0,0,set.."48") show(o[i],false) end
  return function(s, x, y, align)
    local w = 0 for i=1,#s do w=w+(gw["k"..s:byte(i)] or 0) end
    x = align=="right" and x-w or align=="left" and x or x-w//2
    for i=1,n do local b=s:byte(i)
      if b and gw["k"..b] then
        if name[i]~=b then name[i]=b o[i]:set { src=src(set..b) } end
        o[i]:set { x=x, y=y } show(o[i],true) x=x+gw["k"..b]
      else show(o[i],false) end
    end
  end
end
local function weather(fn) -- calls fn(values) on every change; codes follow Xiaomi's weather list
  local v = {}
  for k,n in pairs { t="CurrentTemperature", hi="TodayTemperatureMax", lo="TodayTemperatureMin", code="CurrentWeather", hum="CurrentHumidity", uv="CurrentUVIndex", air="CurrentAirQualityIndex" } do
    watch("weather"..n, function(x) if (k=="t" or k=="hi" or k=="lo") and (x>140 or x<-90) then x=nil end v[k]=x fn(v) end, function() v[k]=nil fn(v) end)
  end
end
local function rightx(o, s, size, x) o:set { x=math.floor(x-strw(s)*size/1000+0.5), text=s } end
local PX, PW = 0, 336 -- how far the screen reaches, in design units
local function comma(n) return (tostring(n):reverse():gsub("(%d%d%d)","%1,"):reverse():gsub("^,","")) end
local function topline(y, heavy) -- the readouts picked in the app, centred as one line
  local S, val, seen, z = {}, {}, nil, heavy and 24 or 22
  for i,k in ipairs(CFG.top) do
    S[i] = { k=k, i=k~="date" and pic(clockv,0,y+2,"i_"..k) or nil, l=label(clockv,0,y,z,CFG.tc or WHITE), b=heavy and label(clockv,0,y,z,CFG.tc or WHITE) or nil }
  end
  local function lay()
    local w, key = (#S-1)*22, ""
    for _,q in ipairs(S) do
      q.s = q.k=="date" and date() or val[q.k] or "--"
      q.w = strw(q.s)*z//1000+(q.i and 29 or 0) w=w+q.w key=key..q.s.."|"
    end
    if key==seen then return end seen=key
    local x = 168-w//2
    for _,q in ipairs(S) do
      if q.i then q.i:set { x=x } end
      q.l:set { x=x+(q.i and 29 or 0), text=q.s }
      if q.b then q.b:set { x=x+(q.i and 29 or 0)+1, text=q.s } end -- drawn twice, a hair apart: heavier than the band's own bold
      x = x+q.w+22
    end
  end
  local function on(k, name, f) for _,q in ipairs(S) do if q.k==k then watch(name, function(v) val[k]=f(v) lay() end, function() val[k]=nil lay() end) break end end end
  on("steps","healthStepCount",comma) on("battery","systemStatusBattery",function(v) return math.max(0,math.min(100,v)).."%" end)
  on("heart","healthHeartRate",function(v) return v>0 and tostring(v) or "--" end) on("temp","weatherCurrentTemperature",function(v) return v.."°" end)
  return lay
end
-- Pictures are loaded once and only ever moved: changing a picture makes the band unpack it again, which stutters.
local TIMERS = {}
local function space_face()
  local M = {}
  local function put(name, x, y) local o=clockv:Image({ x=x, y=y, src=src(name) }) o:clear_flag(CLICKABLE) o:add_flag(lvgl.FLAG.EVENT_BUBBLE) return o end
  if CFG.back then put("bg",0,0) end
  local tw = {}
  if not CFG.back then for i=1,10 do tw[i]=disc(clockv, PX+12+((i*83)%(PW-24)), 10+((i*67)%205), 1, WHITE) end end
  local globe, cols = nil, {} -- a turning globe: narrow windows onto one picture, each sliding at the pace of its own place on the ball
  for i,q in ipairs(CFG.layers) do if q.mv=="cols" then globe=q
    for j=1,#q.c,7 do local c=q.c local w=box(clockv,0,0,1,1) w:set({ x=c[j], y=c[j+1], w=c[j+2], h=c[j+3] })
      local o=w:Image({ x=0, y=-c[j+6], src=src(q.n) }) o:clear_flag(CLICKABLE) o:add_flag(lvgl.FLAG.EVENT_BUBBLE)
      cols[#cols+1]={ o=o, p=c[j+4], s=c[j+5] } end
  else M[#M+1]={ o=put(q.n,q.x,q.y), q=q, x=q.x, y=q.y } end end
  for i,q in ipairs(CFG.path) do M[#M+1]={ o=q.n and put(q.n,-60,-60) or box(clockv,0,0,1,1), q=q, x=-60, y=-60 }
    if not q.n then M[#M].o:set({ x=-60, y=-60, w=q.d, h=q.d, radius=q.d, bg_color=q.c }) end end
  local T, beat = 0, 0
  local function step()
    if opened then return end
    T = T+0.033
    if globe and beat%3==0 then local k=1-(T/globe.t)%1
      for _,c in ipairs(cols) do local x=-(c.s+math.floor(k*c.p)) if x~=c.x then c.x=x c.o:set({ x=x }) end end end
    for _,m in ipairs(M) do local q, x, y = m.q, m.x, m.y
      if q.mv=="loop" then x=q.x-((T*q.v+q.ph)%q.p)
      elseif q.mv=="sway" then local a=(T/q.t+q.ph)*6.28319 x=q.x+q.ax*math.sin(a) y=q.y+q.ay*math.sin(q.ax==0 and a or a*2)
      elseif q.pts then
        local n = #q.pts//3 local f = ((T/q.t+q.ph)%1)*n local i = math.floor(f) f=f-i
        local j = (i+1)%n
        x = q.pts[i*3+1]*(1-f)+q.pts[j*3+1]*f y = q.pts[i*3+2]*(1-f)+q.pts[j*3+2]*f
        if q.sx then local a=(T/q.st)*6.28319 x=x+q.sx*math.sin(a) y=y+q.sy*math.sin(a*2) end
        if q.pts[i*3+3]==0 then y=-60 end
      end
      x, y = math.floor(x+0.5), math.floor(y+0.5)
      if x~=m.x or y~=m.y then m.x, m.y = x, y m.o:set({ x=x, y=y }) end
    end
    beat = beat+1
    if beat%10==0 then local s=tw[beat//10%12+1] if s then s:set { bg_opa=lvgl.OPA(30+(beat*37)%70) } end end
  end
  step()
  if CFG.moving==1 then TIMERS[1]=lvgl.Timer { period=33, cb=function() pcall(step) end } end
  local top = topline(18, true)
  local hh, mm = sprite(clockv,"n",2), sprite(clockv,"n",2)
  return function(h,m)
    top()
    hh(string.format("%02d",h), 168, 50)
    mm(string.format("%02d",m), 168, 150)
  end
end
local function sky(code) -- scene number, name
  if not code then return 1, "No weather yet" elseif code==0 then return 0, "Clear" elseif code==1 then return 1, "Partly cloudy" elseif code==2 then return 1, "Overcast"
  elseif code==4 or code==5 then return 2, "Thunderstorm" elseif code==18 or code==32 or code==49 then return 1, "Fog" elseif code==53 or code==20 or (code>=29 and code<=31) then return 1, "Haze"
  elseif code==6 or code==19 then return 3, "Sleet" elseif (code>=13 and code<=17) or (code>=26 and code<=28) or code==302 then return 3, "Snow"
  elseif code==3 then return 2, "Showers" elseif code==7 then return 2, "Light rain" elseif (code>=8 and code<=12) or (code>=21 and code<=25) or code==301 then return 2, "Rain" end
  return 1, "Cloudy"
end
--@moonwall
local function face() return space_face() end
--@jupiterwall
local function face() return space_face() end
--@saturnwall
local function face() return space_face() end
--@blackhole
local function face() return space_face() end
--@earthwall
local function face() return space_face() end
--@marswall
local function face() return space_face() end
--@sunwall
local function face() return space_face() end
--@neptunewall
local function face() return space_face() end
--@peakswall
local function face() return space_face() end
--@geowall
local function face() return space_face() end
--@pastel
local function face()
  pic(clockv,0,0,"bg")
  local set = digits(clockv, { {40,34,"h"},{172,34,"h"},{40,196,"m"},{172,196,"m"} })
  local function pill(x) local b=box(clockv,x,384,140,58,CFG.tone,29) return label(b,0,16,22,CFG.ink) end
  local a, b = pill(22), pill(174)
  mid(a,"--",22,70)
  watch("systemStatusBattery", function(v) mid(a, math.max(0,math.min(100,v)).."%", 22, 70) end)
  return function(h,m) set(string.format("%02d%02d",h,m)) mid(b, date(), 22, 70) end
end
--@cookie
local function face()
  pic(clockv,0,0,"bg")
  local d = label(clockv,0,424,24,CFG.ink)
  local function hand(set) local o, off, last = pic(clockv,0,0,set.."0"), CFG.off[set], nil
    return function(i) if i~=last then last=i o:set { src=src(set..i), x=off[i+1][1], y=off[i+1][2] } end end end
  local hour, min, dot = hand("h"), hand("m"), disc(clockv,168,110,9,CFG.dot)
  return function(h,m,s)
    hour((h%12)*5+m//12) min(m) mid(d, date(), 24)
    local a = math.rad(s*6) move(dot, 168+118*math.sin(a)-9, 220-118*math.cos(a)-9)
  end
end
--@dots
local function face()
  local set = digits(clockv, { {12,130,"d"},{88,130,"d"},{182,130,"d"},{258,130,"d"} })
  for _,y in ipairs{158,190} do disc(clockv,168,y,5,0xFF3B30) end
  local d = label(clockv,0,76,24,WHITE)
  local ring = {}
  box(clockv,18,284,142,142,0x161618,71) box(clockv,176,284,142,142,0x161618,40)
  for i=0,23 do local a=math.rad(i*15) ring[i]=disc(clockv,89+58*math.sin(a),355-58*math.cos(a),4,0x3A3A3C) end
  local batt, steps, sl = label(clockv,0,337,30,WHITE), label(clockv,0,326,30,WHITE), label(clockv,0,368,18,DIM)
  mid(batt,"--",30,89) mid(steps,"--",30,247) mid(sl,"steps",18,247)
  watch("systemStatusBattery", function(v) v=math.max(0,math.min(100,v)) mid(batt,tostring(v),30,89)
    for i=0,23 do ring[i]:set { bg_color = i*100<v*24 and (v<=20 and 0xFF3B30 or WHITE) or 0x3A3A3C } end end)
  watch("healthStepCount", function(v) mid(steps,tostring(v),30,247) end)
  return function(h,m) set(string.format("%02d%02d",h,m)) mid(d, date(), 24) end
end
--@daily
local function face()
  local clock, d = sprite(clockv,"c",5), label(clockv,0,176,24,DIM)
  local function gauge(x, color, back, name)
    local b = box(clockv,x,234,92,184,back,30)
    local f = box(clockv,x,418-44,92,44,color,30)
    pic(clockv,x+26,366,name)
    local l = label(clockv,0,426,20,WHITE) mid(l,"--",20,x+46)
    return function(p, s) local h=44+math.floor(140*math.max(0,math.min(1,p))) f:set { y=418-h, h=h } mid(l,s,20,x+46) end
  end
  local steps, batt, day = gauge(16,0xFF9F0A,0x3A2508,"steps"), gauge(122,0x30D158,0x0F3318,"power"), gauge(228,0x64D2FF,0x12303D,"sun")
  watch("healthStepCount", function(v) steps(v/CFG.goal, tostring(v)) end)
  watch("systemStatusBattery", function(v) v=math.max(0,math.min(100,v)) batt(v/100, v.."%") end)
  return function(h,m) clock(hm(h,m),168,66) mid(d, date(), 24) day((h*60+m)/1440, ((h*60+m)*100//1440).."%") end
end
--@flip
local function face()
  pic(clockv,0,0,"bg")
  local set = digits(clockv, { {46,46,"d"},{178,46,"d"},{46,246,"d"},{178,246,"d"} })
  for _,y in ipairs{117,317} do box(clockv,24,y,288,4,0x000000) end
  local a = label(clockv,0,428,24,ACC)
  return function(h,m)
    set(string.format("%02d%02d",h,m))
    mid(a, date(), 24)
  end
end
--@lcd
local function face()
  pic(clockv,0,0,"bg")
  local INK = 0x1C2418
  local set = digits(clockv, { {34,186,"d"},{94,186,"d"},{172,186,"d"},{232,186,"d"} })
  for _,y in ipairs{218,250} do box(clockv,158,y,8,8,INK) end
  local s1, s2 = label(clockv,250,140,24,INK), label(clockv,36,140,24,INK)
  local st, ba = label(clockv,36,318,20,INK), label(clockv,0,318,20,INK)
  txt(st,"--")
  watch("healthStepCount", function(v) txt(st, v.." st") end)
  watch("systemStatusBattery", function(v) rightx(ba, math.max(0,math.min(100,v)).."%", 20, 300) end)
  return function(h,m,s)
    set(string.format("%02d%02d",h,m))
    local _,_,d,w = today()
    txt(s2, DAYS[w]:sub(1,3):upper().."  "..d) rightx(s1, string.format("%02d",s), 24, 300)
  end
end
--@nixie
local function face()
  local set = digits(clockv, { {24,24,"d"},{172,24,"d"},{24,226,"d"},{172,226,"d"} })
  local d = label(clockv,0,436,20,0xB08050)
  return function(h,m) set(string.format("%02d%02d",h,m)) mid(d, date(), 20) end
end
--@orbits
local function face()
  local set, at = {}, { {148,0xFF375F,0x3A0D17,6}, {126,0x30D158,0x0D3016,6}, {104,0x0A84FF,0x08243F,6} }
  local N = {60,50,42}
  for k,q in ipairs(at) do set[k]={} for i=0,N[k]-1 do local a=math.rad(i*360/N[k]) set[k][i]=disc(clockv,168+q[1]*math.sin(a),240-q[1]*math.cos(a),q[4],q[3]) end end
  local last = {0,0,0}
  local function fill(k, p) -- only touch the dots that change
    local n = math.max(0, math.min(N[k], math.ceil(p*N[k])))
    for i=math.min(n,last[k]),math.max(n,last[k])-1 do set[k][i]:set { bg_color = i<n and at[k][2] or at[k][3] } end
    last[k]=n
  end
  local clock, d, st = sprite(clockv,"c",5), label(clockv,0,266,20,DIM), label(clockv,0,176,20,0xFF375F)
  watch("healthStepCount", function(v) fill(1, v/CFG.goal) mid(st, tostring(v), 20) end)
  watch("systemStatusBattery", function(v) fill(2, v/100) end)
  return function(h,m) clock(hm(h,m),168,212) mid(d, date(), 20) fill(3, (m+1)/60) end
end
--@field
local function face()
  pic(clockv,0,0,"bg")
  local d = label(clockv,0,270,18,0xD8CDAE)
  local function hand(set) local o, off, last = pic(clockv,0,0,set.."0"), CFG.off[set], nil
    return function(i) if i~=last then last=i o:set { src=src(set..i), x=off[i+1][1], y=off[i+1][2] } end end end
  local hour, min, sec = hand("h"), hand("m"), hand("s")
  disc(clockv,168,240,7,ACC)
  return function(h,m,s) hour((h%12)*5+m//12) min(m) sec(s) mid(d, date(), 18) end
end
--@weather
local function face()
  local W, H, U = CFG.w, CFG.h, CFG.u -- the sky is placed in real screen pixels
  local sky_l = lvgl.Object(clockv, { x=0, y=0, w=W, h=H, bg_color=0, bg_opa=lvgl.OPA(0), border_width=0, pad_all=0, radius=0 })
  sky_l:clear_flag(lvgl.FLAG.SCROLLABLE) sky_l:clear_flag(CLICKABLE) sky_l:add_flag(lvgl.FLAG.EVENT_BUBBLE)
  local function put(name, x, y) local o=sky_l:Image({ x=x, y=y, src=src(name) }) o:clear_flag(CLICKABLE) o:add_flag(lvgl.FLAG.EVENT_BUBBLE) return o end
  local function plate(color) local o=lvgl.Object(clockv, { x=0, y=0, w=W, h=H, bg_color=color, bg_opa=lvgl.OPA(0), border_width=0, pad_all=0, radius=0 })
    o:clear_flag(lvgl.FLAG.SCROLLABLE) o:clear_flag(CLICKABLE) o:add_flag(lvgl.FLAG.EVENT_BUBBLE) return o end
  local M = CFG.margin
  local bg, bgx = put("s_clear", -M, 0), -M
  local flash, dark = plate(0xE8DCFF), plate(0x000000)
  local moving, T, scene = CFG.moving==1, 0, nil
  -- what falls or drifts in each kind of weather; made the first time it is needed, then kept
  local groups, active = {}, nil
  local function rnd(a,b) return a+math.random()*(b-a) end
  local function add(g, name, x, y, vx, vy, w, h, sway) g[#g+1]={ o=put(name, math.floor(x), math.floor(y)), x=x, y=y, vx=vx*U, vy=vy*U, w=w*U, h=h*U, s=sway or 0, p=rnd(0,6) } end
  local MAKE = {
    rain=function(g) for i=1,8 do add(g, i%2==0 and "rn0" or "rn1", rnd(-40,W), rnd(-130*U,H), -52, i%2==0 and 640 or 540, 100,130) end
      for i=1,3 do add(g, "dr", W*(i*0.31-0.13), rnd(-150*U,H*0.5), 0, 26+i*13, 22,150) end end,
    storm=function(g) for i=1,6 do add(g, i%2==0 and "rn0" or "rn1", rnd(-40,W), rnd(-130*U,H), -80, 660, 100,130) end end,
    snow=function(g) for i=1,14 do add(g, "fk0", (i*83*U)%(W+40)-40, rnd(-130*U,H), -9, 34+i*1.5, 110,130, 7) end
      for i=1,7 do add(g, "fk1", (i*131*U)%(W+40)-40, rnd(-110*U,H), -14, 58+i*3, 96,110, 10) end
      for i=1,3 do add(g, "fk2", rnd(0,W), rnd(-44*U,H), -20, 92+i*6, 44,44, 14) end end,
    fog=function(g) g.strip={ {o=put("mist",0,0),y=0.42,v=9}, {o=put("mist",0,0),y=0.62,v=-15} } end,
    dust=function(g) g.strip={ {o=put("sand",0,0),y=0.30,v=26}, {o=put("sand",0,0),y=0.60,v=44} } end,
    night=function(g) g.dots={} for i=1,8 do local o=lvgl.Object(sky_l, { x=math.floor((i*97)%(W-20)+8), y=math.floor(H*0.34+(i*71)%(H*0.42)), w=2, h=2, radius=1, bg_color=WHITE, bg_opa=lvgl.OPA(60), border_width=0, pad_all=0 }) o:clear_flag(CLICKABLE) g.dots[i]=o end
      g.star=put("star", -200, -200) end,
  }
  local GROUP = { rain="rain", storm="storm", snow="snow", fog="fog", dust="dust", clearn="night" }
  local bolt, strike, burst = nil, 3, 0
  local function seen(g, on)
    for _,q in ipairs(g) do show(q.o, on) end
    if g.strip then for _,q in ipairs(g.strip) do show(q.o, on) end end
    if g.dots then for _,o in ipairs(g.dots) do show(o, on) end show(g.star, on) end
  end
  local function go(name, night)
    if name==scene then return end scene=name
    bg:set({ src=src("s_"..name) })
    if active then seen(active, false) active=nil end
    local k = GROUP[name]
    if k then if not groups[k] then groups[k]={} MAKE[k](groups[k]) end active=groups[k] seen(active, true) end
    if bolt then show(bolt, false) end flash:set({ bg_opa=lvgl.OPA(0) })
  end
  local function at(o, x, y, q) x,y=math.floor(x+0.5),math.floor(y+0.5) if q.px~=x or q.py~=y then q.px,q.py=x,y o:set({ x=x, y=y }) end end
  local B = {}
  local function step()
    if opened then return end
    local dt = 0.033 T=T+dt
    at(bg, -M+M*0.96*math.sin(T*6.28319/70), 0, B)
    local g = active if not g then return end
    for _,q in ipairs(g) do
      q.y=q.y+q.vy*dt q.x=q.x+q.vx*dt
      if q.y>H then q.y=-q.h if q.vx~=0 then q.x=rnd(-q.w*0.4, W) else q.x=rnd(10, W-q.w-10) end end
      if q.x< -q.w then q.x=W end
      at(q.o, q.x+q.s*U*math.sin(T*1.1+q.p), q.y, q)
    end
    if g.strip then for _,q in ipairs(g.strip) do at(q.o, -((T*q.v*U)%CFG.per), H*q.y, q) end end
    if g.star then
      local c = T%11 if c<0.6 then at(g.star, W*0.15+c*W*0.9, H*0.30+c*H*0.42, g) else at(g.star, -200, -200, g) end
      local n = math.floor(T*4) if n~=g.n then g.n=n g.dots[n%8+1]:set({ bg_opa=lvgl.OPA(25+(n*37)%75) }) end
    end
    if scene=="storm" then
      strike=strike-dt
      if strike<=0 then strike=rnd(3.5,8) burst=0.34
        if not bolt then bolt=put("bolt",0,0) end
        bolt:set({ x=math.floor(rnd(-0.02,0.50)*W), y=math.floor(H*0.28) }) show(bolt, true) end
      if burst>0 then burst=burst-dt
        local f = burst>0.26 and 34 or burst>0.20 and 6 or burst>0.13 and 22 or burst>0 and 7 or 0
        flash:set({ bg_opa=lvgl.OPA(f) }) if burst<=0 then show(bolt, false) end
      end
    end
  end
  -- iPhone-style layout on top
  local clock = sprite(clockv,"c",5)
  local da, ic, te = label(clockv,0,38,24,WHITE), pic(clockv,0,36,"i_clear"), label(clockv,0,38,24,WHITE)
  local name_l = label(clockv,0,406,20,WHITE)
  local function gauge(x, set) local o, l, last, was = pic(clockv,x,382,set.."0"), sprite(clockv,"n",4), 0
    return function(p, s) local i=math.floor(math.max(0,math.min(1,p))*20+0.5) if i~=last then last=i o:set { src=src(set..i) } end if s~=was then was=s l(s,x+37,407) end end end
  local ba, st = gauge(20,"b"), gauge(242,"s")
  watch("systemStatusBattery", function(v) v=math.max(0,math.min(100,v)) ba(v/100, tostring(v)) end)
  watch("healthStepCount", function(v) st(v/CFG.goal, v>=10000 and (v//1000).."k" or v>=1000 and string.format("%.1fk",v/1000) or tostring(v)) end)
  local V, hour, minute, icon, SUN = {}, 12, 0, nil, {}
  local function draw()
    local y,mo,d = today() local t = hour*60+minute
    local doy = civil(y,mo,d)-civil(y,1,1) -- sunrise and sunset from the sun's height on this day
    local dec = -0.4091*math.cos((doy+10)*6.28319/365)
    local c0 = math.max(-1, math.min(1, -math.tan(CFG.lat*0.0174533)*math.tan(dec)-0.0145))
    local len = 2*math.acos(c0)*229.183
    local noon = CFG.noon+((CFG.lat>0)==(mo>=4 and mo<=10) and CFG.dst or 0)
    local rise, set = noon-len/2, noon+len/2 -- only until the band has its own times
    if SUN[1] and SUN[2] and SUN[3] and SUN[4] then
      local r, s = SUN[1]*60+SUN[2], SUN[3]*60+SUN[4]
      local off = CFG.std+((CFG.lat>0)==(mo>=4 and mo<=10) and CFG.dst or 0)
      -- firmware may give these in UTC: local midday tells the two apart
      local function gap(x) local g=math.abs((x-noon)%1440) return math.min(g, 1440-g) end
      local s2 = s<r and s+1440 or s
      if gap((r+s2)/2+off)<35 and gap((r+s2)/2+off)<gap((r+s2)/2) then r, s = (r+off)%1440, (s+off)%1440 end
      if r>0 and s>r and s-r<1440 then rise, set = r, s end
    end
    local night = t<rise-25 or t>set+25
    local low = not night and (t<rise+35 or t>set-45)
    local c, _, name = V.code, sky(V.code)
    local k
    if c==4 or c==5 then k="storm" elseif name=="Fog" then k="fog" elseif name=="Haze" then k="dust"
    elseif c==2 or name=="Cloudy" then k="over"
    elseif _==3 then k="snow" elseif _==2 then k="rain"
    elseif c==nil or c==0 then k = night and "clearn" or low and "dusk" or "clear"
    else k = night and "partn" or low and "dusk" or "part" end
    go(k)
    dark:set({ bg_opa=lvgl.OPA(night and (k=="rain" or k=="snow" or k=="over" or k=="fog" or k=="dust") and 48 or 0) })
    if icon~=k then icon=k ic:set { src=src("i_"..(k=="dusk" and (c==1 and "part" or "clear") or k)) } end
    local a, b = date(), V.t and V.t.."*" or "--" b=b:gsub("%*","°")
    local w1, w2 = strw(a)*24//1000, strw(b)*24//1000 local x = 168-(w1+w2+50)//2
    local has = V.t or c show(ic, has)
    if has then da:set { x=x, text=a } ic:set { x=x+w1+8 } te:set { x=x+w1+50, text=b } else mid(da, a, 24) shown[da]=nil te:set { text="" } name="No weather" end
    mid(name_l, name, 20)
  end
  weather(function(v) V=v draw() end)
  for i,k in ipairs{"RiseHour","RiseMinute","SetHour","SetMinute"} do -- sunrise and sunset, straight from the band
    watch("weatherCurrentSun"..k, function(v) SUN[i] = v>=0 and v<(i%2==1 and 24 or 60) and v or nil draw() end)
  end
  draw() step()
  if moving then TIMERS[1]=lvgl.Timer { period=33, cb=function() pcall(step) end } end
  return function(h,m) clock(hm(h,m),168,72) if h~=hour or m~=minute then hour,minute=h,m draw() end end
end
--@glass
local function face()
  pic(clockv,0,0,"bg")
  local clock = sprite(clockv,"c",5)
  local d = label(clockv,0,206,24,WHITE)
  local a, b = label(clockv,0,372,30,WHITE), label(clockv,0,372,30,WHITE)
  mid(label(clockv,0,344,18,0xE5E5EA),"Steps",18,94) mid(label(clockv,0,344,18,0xE5E5EA),"Battery",18,242) mid(a,"--",30,94) mid(b,"--",30,242)
  watch("healthStepCount", function(v) mid(a, tostring(v), 30, 94) end)
  watch("systemStatusBattery", function(v) mid(b, v.."%", 30, 242) end)
  return function(h,m) clock(hm(h,m),168,112) mid(d, date(), 24) end
end
--@liquid
local function face()
  pic(clockv,0,0,"bg")
  local set = digits(clockv, { {12,18,"a"},{172,18,"b"},{12,226,"c"},{172,226,"d"} })
  local d = label(clockv,0,441,22,WHITE)
  return function(h,m) set(string.format("%02d%02d",h,m)) mid(d, date(), 22) end
end
--@console
local function face()
  local function gauge(x, y, set, size, z) -- open ring with the number in the middle; changes only when the number does
    local o, l, last = pic(clockv,x,y,set.."0"), label(clockv,0,y+z//2-size*7//10,size,WHITE), 0
    mid(l,"--",size,x+z//2)
    return function(p, s) local i=math.floor(math.max(0,math.min(1,p))*20+0.5) if i~=last then last=i o:set { src=src(set..i) } end mid(l,s,size,x+z//2) end
  end
  local function short(n) return n>=10000 and (n//1000).."k" or n>=1000 and string.format("%.1fk", n/1000) or tostring(n) end

  local clock, temp = sprite(clockv,"c",5), sprite(clockv,"t",4)
  local wd, dd = label(clockv,22,26,24,0x64D2FF), label(clockv,22,56,30,WHITE)
  local cond, hi, lo = label(clockv,22,138,24,0x64D2FF), label(clockv,0,186,24,WHITE), label(clockv,0,218,24,0x8E8E93)
  box(clockv,22,278,292,8,0x12303D,4) local dot = disc(clockv,28,282,8,0x64D2FF)
  local b, s, hr = gauge(10,344,"b",24,98), gauge(119,344,"s",24,98), gauge(228,344,"h",24,98)
  watch("systemStatusBattery", function(v) b(v/100, tostring(math.min(100,v))) end)
  watch("healthStepCount", function(v) s(v/CFG.goal, short(v)) end)
  watch("healthHeartRate", function(v) if v>0 then hr((v-40)/140, tostring(v)) end end)
  local V = {}
  local function draw()
    local _, name = sky(V.code)
    txt(cond, name) temp(V.t and V.t.."*" or "--", 22, 184, "left")
    rightx(hi, V.hi and "H "..V.hi or "", 24, 314) rightx(lo, V.lo and "L "..V.lo or "", 24, 314)
    if V.t and V.hi and V.lo and V.hi>V.lo then move(dot, 22+276*math.max(0,math.min(1,(V.t-V.lo)/(V.hi-V.lo))), 274) end
  end
  weather(function(v) V=v draw() end) draw()
  return function(h,m) local _,_,d,w=today() txt(wd, DAYS[w]:sub(1,3):upper()) txt(dd, tostring(d)) clock(hm(h,m),314,32,"right") end
end
--@instrument
local function face()
  pic(clockv,0,0,"bg")
  local function gauge(x, y, set, size, z) -- open ring with the number in the middle; changes only when the number does
    local o, l, last = pic(clockv,x,y,set.."0"), label(clockv,0,y+z//2-size*7//10,size,WHITE), 0
    mid(l,"--",size,x+z//2)
    return function(p, s) local i=math.floor(math.max(0,math.min(1,p))*20+0.5) if i~=last then last=i o:set { src=src(set..i) } end mid(l,s,size,x+z//2) end
  end
  local function short(n) return n>=10000 and (n//1000).."k" or n>=1000 and string.format("%.1fk", n/1000) or tostring(n) end

  local tl, tr, bl, br = gauge(8,10,"t",20,68), gauge(260,10,"b",20,68), gauge(8,402,"h",20,68), gauge(260,402,"s",20,68)
  local function sub(x, y, name, color) mid(label(clockv,0,y-24,16,color),name,16,x) return label(clockv,0,y-6,22,WHITE) end
  local wd, dn = label(clockv,0,150,16,0xFF453A), label(clockv,0,167,24,WHITE)
  local uv, hum, air = sub(234,240,"UV",0x30D158), sub(102,240,"HUM",0x64D2FF), sub(168,306,"AIR",0xFFD60A)
  mid(uv,"--",22,234) mid(hum,"--",22,102) mid(air,"--",22,168)
  watch("systemStatusBattery", function(v) tr(v/100, tostring(math.min(100,v))) end)
  watch("healthStepCount", function(v) br(v/CFG.goal, short(v)) end)
  watch("healthHeartRate", function(v) if v>0 then bl((v-40)/140, tostring(v)) end end)
  weather(function(v)
    if v.t then tl(v.hi and v.lo and v.hi>v.lo and (v.t-v.lo)/(v.hi-v.lo) or 0.5, tostring(v.t)) end
    if v.uv then mid(uv,tostring(v.uv),22,234) end if v.hum then mid(hum,tostring(v.hum),22,102) end if v.air then mid(air,tostring(v.air),22,168) end
  end)
  local function hand(set) local o, off, last = pic(clockv,0,0,set.."0"), CFG.off[set], nil
    return function(i) if i~=last then last=i o:set { src=src(set..i), x=off[i+1][1], y=off[i+1][2] } end end end
  local hour, min, sec = hand("h_"), hand("m"), hand("s_")
  disc(clockv,168,240,7,ACC) disc(clockv,168,240,3,0)
  return function(h,m,s) local _,_,d,w=today() mid(wd,DAYS[w]:sub(1,3):upper(),16) mid(dn,tostring(d),24) hour((h%12)*5+m//12) min(m) sec(s) end
end
--@perimeter
local function face()
  pic(clockv,0,0,"bg")
  local d, b = label(clockv,0,CFG.near and 286 or 310,22,ACC), label(clockv,0,CFG.near and 164 or 148,22,0x8E8E93)
  watch("systemStatusBattery", function(v) mid(b, math.max(0,math.min(100,v)).."%", 22) end)
  local function hand(set) local o, off, last = pic(clockv,0,0,set.."0"), CFG.off[set], nil
    return function(i) if i~=last then last=i o:set { src=src(set..i), x=off[i+1][1], y=off[i+1][2] } end end end
  local hour, min, sec = hand("h"), hand("m"), hand("s")
  disc(clockv,168,240,7,ACC) disc(clockv,168,240,3,0)
  return function(h,m,s) mid(d, date(), 22) hour((h%12)*5+m//12) min(m) sec(s) end
end
--@rings
local function face()
  local clock = sprite(clockv,"c",5)
  local wd, dd = label(clockv,22,24,22,0xFA114F), label(clockv,22,50,26,WHITE)
  local function ring(set, R) local o, last = pic(clockv,168-R-1,318-R-1,set.."0"), 0
    return function(p) local i=math.max(p>0 and 1 or 0, math.floor(math.max(0,math.min(1,p))*20)) if i~=last then last=i o:set { src=src(set..i) } end end end
  local a, b, c = ring("a",146), ring("b",113), ring("c",80)
  local st, ba = label(clockv,0,288,24,0xFA114F), label(clockv,0,318,24,0xA6FF00)
  watch("healthStepCount", function(v) a(v/CFG.goal) mid(st, tostring(v), 24) end)
  watch("systemStatusBattery", function(v) b(v/100) mid(ba, math.min(100,v).."%", 24) end)
  return function(h,m) local _,_,d,w=today() txt(wd, DAYS[w]:sub(1,3):upper()) txt(dd, tostring(d)) clock(hm(h,m),314,28,"right") c((h*60+m)/1440) end
end
--@numerals
local function face()
  local set = digits(clockv, { {2,10,"h"},{170,10,"h"},{2,244,"m"},{170,244,"m"} })
  return function(h,m) set(string.format("%02d%02d",h,m)) end
end
--@cat
local function face()
  ZONE = { 0, 0, 336, 170 }
  local clock, d = sprite(clockv,"c",5), label(clockv,0,126,22,DIM)
  local tail, cat = pic(clockv,222,262,"t3"), pic(clockv,24,246,"open")
  box(clockv,-120,456,576,24,CFG.shelf,0)
  local heart, z, say = pic(clockv,206,220,"heart"), label(clockv,204,214,30,WHITE,"z"), label(clockv,0,196,20,WHITE)
  show(heart,false) show(z,false)
  local beat, love, eyes = 0, 0, "open"
  local SWAY = {3,4,5,6,6,5,4,3,2,1,0,0,1,2}
  tap(box(clockv,30,230,280,220), function() love=18 end)
  local function step()
    if opened then return end
    beat = beat+1
    local h = tonumber(os.date("%H")) local night = h>=23 or h<7
    if not night or beat%3==0 then local i=SWAY[(night and beat//3 or beat)%#SWAY+1] tail:set { src=src("t"..i) } end
    local e = (love>0 or night or beat%38<2) and "shut" or "open"
    if e~=eyes then eyes=e cat:set { src=src(e) } end
    if love>0 then love=love-1 end
    show(heart, love>0) show(z, night and love==0)
    if love>0 then move(heart, 214+(beat%6)*2, 196+love*3) elseif night then move(z, 206+(beat%16)//4*8, 226-(beat%16)//4*10) end
    mid(say, love>0 and "Purr..." or "", 20)
  end
  TIMERS[1] = lvgl.Timer { period=120, cb=function() pcall(step) end } step()
  return function(h,m) clock(hm(h,m),168,38) mid(d, date(), 22) end
end
--@phosphor
local function face()
  pic(clockv,0,0,"bg")
  local INK = CFG.soft
  local clip = box(clockv,20,212,296,78) local line = pic(clip,0,0,"ecg")
  local clock, d, bp = sprite(clockv,"c",5), label(clockv,24,24,20,INK), label(clockv,0,24,20,INK)
  local function row(y, name) label(clockv,24,y,20,INK,name) return pic(clockv,104,y+4,"b0"), label(clockv,0,y,20,ACC) end
  local bb, bl = row(318,"PWR") local sb, sl = row(358,"WALK") label(clockv,24,404,20,INK,"HEART") local hl = label(clockv,0,404,20,ACC)
  local wl = label(clockv,24,436,20,INK)
  local function bar(o, p) o:set { src=src("b"..math.floor(math.max(0,math.min(1,p))*10+0.5)) } end
  watch("systemStatusBattery", function(v) bar(bb,v/100) rightx(bl,v.."%",20,316) end)
  watch("healthStepCount", function(v) bar(sb,v/CFG.goal) rightx(sl, v>=1000 and string.format("%.1fk",v/1000) or tostring(v),20,316) end)
  watch("healthHeartRate", function(v) if v>0 then rightx(hl,v.." bpm",20,316) end end)
  weather(function(v) local _,n=sky(v.code) txt(wl, "OUTSIDE  "..(v.t or "--").."  "..n) end)
  local X, last = 0, nil
  TIMERS[1] = lvgl.Timer { period=33, cb=function() pcall(function() if opened then return end X=(X+2.3)%140 local i=math.floor(X) if i~=last then last=i line:set { x=-i } end end) end }
  return function(h,m,s) clock(hm(h,m),168,86) txt(d, date()) rightx(bp, string.format("SEC %02d",s), 20, 312) end
end
--@tictac
local function face()
  local FILE = "/data/bandtic.txt"
  ZONE = { 0, 0, 336, 80 }
  local win, loss = (read(FILE) or ""):match("(%d+) (%d+)") win, loss = tonumber(win) or 0, tonumber(loss) or 0
  local clock, score, msg = sprite(clockv,"c",5), label(clockv,0,34,20,DIM), label(clockv,0,440,22,WHITE)
  local cell, B, over, wait = {}, {}, false, 0
  local WIN = { {1,2,3},{4,5,6},{7,8,9},{1,4,7},{2,5,8},{3,6,9},{1,5,9},{3,5,7} }
  local function who(b) for _,w in ipairs(WIN) do local a=b[w[1]] if a and a==b[w[2]] and a==b[w[3]] then return a, w end end for i=1,9 do if not b[i] then return nil end end return "-" end
  local function status() rightx(score, "You "..win.."  Band "..loss, 20, 314) end
  local function clear() for i=1,9 do B[i]=nil show(cell[i].x,false) show(cell[i].o,false) cell[i].b:set { bg_color=CARD } end over=false mid(msg,"Your move",22) end
  local function finish()
    local r, w = who(B) if not r then return false end
    over, wait = true, 4
    if w then for _,i in ipairs(w) do cell[i].b:set { bg_color = r=="x" and 0x1E5E34 or 0x6E1F28 } end end
    if r=="x" then win=win+1 mid(msg,"You win!",22) elseif r=="o" then loss=loss+1 mid(msg,"The band wins",22) else mid(msg,"A draw",22) end
    write(FILE, win.." "..loss) status() return true
  end
  local function try(p) for i=1,9 do if not B[i] then B[i]=p local r=who(B) B[i]=nil if r==p then return i end end end end
  local function reply() -- wins if it can, blocks if it must, and slips now and then so you can beat it
    local i = try("o") or (math.random(1,6)>1 and try("x")) or (not B[5] and math.random(1,3)>1 and 5) or nil
    if not i then local f={} for k=1,9 do if not B[k] then f[#f+1]=k end end i=f[math.random(1,#f)] end
    B[i]="o" show(cell[i].o,true) if not finish() then mid(msg,"Your move",22) end
  end
  math.randomseed(os.time())
  for i=1,9 do local x, y = 22+((i-1)%3)*100, 110+((i-1)//3)*106
    local b = box(clockv,x,y,92,98,CARD,20) cell[i] = { b=b, x=pic(b,14,17,"x"), o=pic(b,14,17,"o") }
    tap(b, function() if over then if wait<=0 then clear() end return end if B[i] or wait>0 then return end B[i]="x" show(cell[i].x,true) if not finish() then wait=1 mid(msg,"Thinking...",22) end end) end
  clear() status()
  lvgl.Timer { period=450, cb=function() pcall(function() if wait>0 and not opened then wait=wait-1 if wait==0 and not over then reply() elseif wait==0 then mid(msg,"Tap to play again",22) end end end) end }
  return function(h,m) clock(hm(h,m),22,30,"left") end
end
--@hexhud
local function face()
  pic(clockv,0,0,"bg")
  local set = digits(clockv, { {22,103,"h"},{92,103,"h"},{176,103,"m"},{246,103,"m"} })
  local sec = digits(clockv, { {16,42,"s"},{44,42,"s"} })
  local d = label(clockv,0,48,24,WHITE)
  local function cellv(x, name) label(clockv,x+12,350,18,DIM,name) return label(clockv,0,384,30,WHITE) end
  local a, b, c = cellv(12,"POWER"), cellv(118,"STEPS"), cellv(224,"PULSE")
  mid(a,"--",30,62) mid(b,"--",30,168) mid(c,"--",30,274)
  watch("systemStatusBattery", function(v) mid(a,v.."%",30,62) end)
  watch("healthStepCount", function(v) mid(b, v>=1000 and string.format("%.1fk",v/1000) or tostring(v),30,168) end)
  watch("healthHeartRate", function(v) if v>0 then mid(c,tostring(v),30,274) end end)
  return function(h,m,s) set(string.format("%02d%02d",h,m)) sec(string.format("%02d",s)) rightx(d, date():upper(), 24, 322) end
end
--@neon
local function face()
  pic(clockv,0,0,"bg")
  local set = digits(clockv, { {18,34,"h"},{168,34,"h"},{18,222,"m"},{168,222,"m"} })
  local d = label(clockv,0,430,24,CFG.soft)
  return function(h,m) set(string.format("%02d%02d",h,m)) mid(d, date(), 24) end
end
--@carbon
local function face()
  pic(clockv,0,0,"bg")
  local function sub(x, set) local o, l, last = pic(clockv,x-36,204,set.."0"), label(clockv,0,226,20,WHITE), 0 mid(l,"--",20,x)
    return function(p, s) local i=math.floor(math.max(0,math.min(1,p))*20+0.5) if i~=last then last=i o:set { src=src(set..i) } end mid(l,s,20,x) end end
  local b, s = sub(102,"b"), sub(234,"q")
  watch("systemStatusBattery", function(v) b(v/100, tostring(v)) end)
  watch("healthStepCount", function(v) s(v/CFG.goal, v>=1000 and string.format("%.1fk",v/1000) or tostring(v)) end)
  local d = label(clockv,0,308,22,WHITE)
  local function hand(set) local o, off, last = pic(clockv,0,0,set.."0"), CFG.off[set], nil
    return function(i) if i~=last then last=i o:set { src=src(set..i), x=off[i+1][1], y=off[i+1][2] } end end end
  local hour, min, sec = hand("h"), hand("m"), hand("s") disc(clockv,168,240,9,ACC) disc(clockv,168,240,3,0)
  return function(h,m,s) mid(d, date(), 22) hour((h%12)*5+m//12) min(m) sec(s) end
end
--@heritage
local function face()
  pic(clockv,0,0,"bg")
  local d = label(clockv,0,178,18,0x6B6254)
  local function hand(set) local o, off, last = pic(clockv,0,0,set.."0"), CFG.off[set], nil
    return function(i) if i~=last then last=i o:set { src=src(set..i), x=off[i+1][1], y=off[i+1][2] } end end end
  local sec, hour, min = hand("s"), hand("h"), hand("m") disc(clockv,168,240,5,0x1D3A66)
  return function(h,m,s) mid(d, date(), 18) hour((h%12)*5+m//12) min(m) sec(s) end
end
--@mission
local function face()
  local set = digits(clockv, { {14,92,"d"},{88,92,"d"},{182,92,"d"},{256,92,"d"} })
  for _,y in ipairs{132,176} do box(clockv,162,y,10,10,ACC,2) end
  local sec = digits(clockv, { {252,24,"e"},{288,24,"e"} })
  local wk, last = {}, nil
  for i=1,7 do wk[i]=label(clockv,0,30,18,DIM) mid(wk[i], DAYS[i]:sub(1,1), 18, 26+(i-1)*26) end
  local dt = label(clockv,18,56,20,WHITE)
  local F = {}
  for i,n in ipairs{"Battery","Steps","Pulse","Temp","Humidity","UV"} do local x, y = 14+((i-1)%3)*105, 246+((i-1)//3)*110
    box(clockv,x,y,98,2,CFG.dim,1) label(clockv,x+2,y+12,18,DIM,n) F[i]=label(clockv,x+2,y+42,30,WHITE,"--") end
  watch("systemStatusBattery", function(v) txt(F[1],v.."%") end)
  watch("healthStepCount", function(v) txt(F[2], v>=10000 and string.format("%.1fk",v/1000) or tostring(v)) end)
  watch("healthHeartRate", function(v) if v>0 then txt(F[3],tostring(v)) end end)
  weather(function(v) if v.t then txt(F[4],v.t.."°") end if v.hum then txt(F[5],v.hum.."%") end if v.uv then txt(F[6],tostring(v.uv)) end end)
  return function(h,m,s)
    set(string.format("%02d%02d",h,m)) sec(string.format("%02d",s))
    local _,mm,d,w = today()
    if w~=last then last=w for i=1,7 do wk[i]:set { text_color = i==w and ACC or DIM } end txt(dt, MONTHS[mm].." "..d) end
  end
end
--@quad
local function face()
  pic(clockv,0,0,"bg")
  local clock, d = sprite(clockv,"c",5), label(clockv,0,132,22,0xC7C7CC)
  local function t(x, y, n) label(clockv,x+18,y+106,18,WHITE,n) return label(clockv,x+18,y+62,44,WHITE,"--") end
  local s, h, w, b = t(12,172,"steps"), t(172,172,"bpm"), t(12,326,"outside"), t(172,326,"battery")
  watch("healthStepCount", function(v) txt(s, v>=10000 and string.format("%.1fk",v/1000) or tostring(v)) end)
  watch("healthHeartRate", function(v) if v>0 then txt(h,tostring(v)) end end)
  watch("systemStatusBattery", function(v) txt(b,v.."%") end)
  weather(function(v) if v.t then txt(w,v.t.."°") end end)
  return function(H,m) clock(hm(H,m),168,40) mid(d, date(), 22) end
end
--@ridge
local function face()
  local sun = pic(clockv,136,190,"sun")
  pic(clockv,0,230,"hill")
  local clock, d, st = sprite(clockv,"c",5), label(clockv,0,136,22,DIM), label(clockv,0,444,20,DIM)
  watch("healthStepCount", function(v) mid(st, v.." steps", 20) end)
  return function(h,m) -- the sun crosses the sky through the day and sits behind the ridge at night
    clock(hm(h,m),168,48) mid(d, date(), 22)
    local p = (h*60+m-360)/840 local on = p>0 and p<1
    move(sun, 20+232*(on and p or 0.5), on and 320-150*math.sin(p*3.14159) or 330)
  end
end
--@halo
local function face()
  pic(clockv,0,0,"bg")
  local clock = sprite(clockv,"c",5)
  local d, dot = label(clockv,0,268,20,DIM), disc(clockv,168,94,7,WHITE)
  return function(h,m,s)
    clock(hm(h,m),168,196) mid(d, date(), 20)
    local a = math.rad(s*6) move(dot, 168+133*math.sin(a)-7, 240-133*math.cos(a)-7)
  end
end
--@modules
local function face()
  pic(clockv,0,0,"bg")
  local clock, temp = sprite(clockv,"c",5), sprite(clockv,"t",4)
  local d, cond, hl = label(clockv,24,38,20,ACC), label(clockv,34,124,20,WHITE), label(clockv,34,214,18,0xAEAEB2)
  local function tile(x, y, name) label(clockv,x,y,18,0xAEAEB2,name) return label(clockv,x,y+26,30,WHITE,"--") end
  local steps, batt, hum, uv = tile(34,276,"Steps"), tile(186,276,"Battery"), tile(34,376,"Humidity"), tile(186,376,"UV index")
  local bar = box(clockv,186,340,12,8,ACC,4)
  watch("healthStepCount", function(v) txt(steps, tostring(v)) end)
  watch("systemStatusBattery", function(v) v=math.max(0,math.min(100,v)) txt(batt, v.."%") bar:set { w=math.max(12,112*v//100) } end)
  local V = {}
  local function draw()
    local _, name = sky(V.code)
    txt(cond, name) temp(V.t and V.t.."*" or "--", 32, 152, "left") txt(hl, V.hi and V.lo and ("High "..V.hi.."   Low "..V.lo) or "")
    txt(hum, V.hum and V.hum.."%" or "--") txt(uv, V.uv and tostring(V.uv) or "--")
  end
  weather(function(v) V=v draw() end) draw()
  return function(h,m) clock(hm(h,m),312,28,"right") txt(d, date()) end
end
--@math
local function face()
  local FILE = "/data/bandmath.txt"
  ZONE = { 0, 0, 336, 70 }
  local best = tonumber((read(FILE) or ""):match("%d+")) or 0
  local t, st, sum = label(clockv,24,26,24,WHITE), label(clockv,0,30,20,ACC), label(clockv,0,112,44,WHITE)
  local msg = label(clockv,0,176,20,DIM)
  box(clockv,24,212,288,8,GREY,4) local bar = box(clockv,24,212,288,8,ACC,4)
  local score, right, left, total, on, wait, kind = 0, 0, 0, 1, false, 0, 0 -- kind: 1 to 4 is + - x /, 0 is a mix
  local tiles = {}
  local function rnd(a,b) return math.random(a,b) end
  local function status() local s="Best "..best mid(st, s, 20, 312-strw(s)*20//2000) end
  local function ask()
    local lv = CFG.level+score//10
    local k, a, b, r, op = kind>0 and kind or rnd(1, lv>=2 and 4 or 2), 0, 0, 0, "+"
    if k==1 then a,b=rnd(2,10+lv*12),rnd(2,10+lv*12) r=a+b
    elseif k==2 then a,b=rnd(6,12+lv*12),0 b=rnd(1,a) r=a-b op="-"
    elseif k==3 then a,b=rnd(2,6+lv*2),rnd(2,9) r=a*b op="x"
    else b=rnd(2,9) r=rnd(2,6+lv*2) a=b*r op="/" end
    mid(sum, a.." "..op.." "..b, 44)
    local list, seen = {r}, {[r]=true}
    while #list<4 do local w=r+rnd(1,3+lv*2)*(rnd(0,1)*2-1) if rnd(1,4)==1 then w=r+10*(rnd(0,1)*2-1) end if w>=0 and not seen[w] then seen[w]=true list[#list+1]=w end end
    for i=4,2,-1 do local j=rnd(1,i) list[i],list[j]=list[j],list[i] end
    right=r for i=1,4 do tiles[i].v=list[i] mid(tiles[i].l, tostring(list[i]), 30, 70) tiles[i].o:set { bg_color=CARD } end
    total = math.max(8, 24-score//3) left=total bar:set { w=288 }
    mid(msg, "Score "..score, 20)
  end
  local function over(why)
    on, wait = false, 5
    for i=1,4 do if tiles[i].v==right then tiles[i].o:set { bg_color=0x248A3D } end end
    local new = score>best
    if new then best=score write(FILE, tostring(best)) end
    mid(msg, new and "New best: "..score.."!" or why..", score "..score, 20) status() score=0
  end
  local function press(i)
    if wait>0 then return end
    if not on then kind=i on=true score=0 ask() return end
    if i==0 then return end
    if tiles[i].v==right then score=score+1 ask() else tiles[i].o:set { bg_color=0xD70015 } over("Not quite") end
  end
  for i=1,4 do
    local o = box(clockv, 24+((i-1)%2)*148, 240+((i-1)//2)*106, 140, 98, CARD, 28)
    local l = label(o,0,32,30,WHITE)
    tiles[i] = { o=o, l=l, v=-1 } tap(o, function() press(i) end)
  end
  tap(box(clockv,24,100,288,106), function() press(0) end)
  math.randomseed(os.time())
  local function idle() mid(sum, "Mix", 44) mid(msg, "Pick one, or tap here to mix", 20) bar:set { w=288 } for i,s in ipairs{"+","-","x","/"} do mid(tiles[i].l, s, 30, 70) tiles[i].v=-1 tiles[i].o:set { bg_color=CARD } end end
  idle() status()
  lvgl.Timer { period=500, cb=function() pcall(function()
    if on and not opened then left=left-1 bar:set { w=math.max(8,288*left//total) } if left<=0 then over("Time's up") end
    elseif wait>0 then wait=wait-1 if wait==0 then idle() end end
  end) end }
  return function(h,m) txt(t, hm(h,m)) end
end
--@minimal
local function face()
  local clock, d = sprite(clockv,"c",5), label(clockv,0,276,24,ACC)
  return function(h,m) clock(hm(h,m),168,178) mid(d, date(), 24) end
end
--@bold
local function face()
  local set = digits(clockv, { {38,34,"h"},{170,34,"h"},{38,220,"m"},{170,220,"m"} })
  local d = label(clockv,0,418,24,DIM)
  return function(h,m) set(string.format("%02d%02d",h,m)) mid(d, date(), 24) end
end
--@aurora
local function face()
  local set = digits(clockv, { {38,34,"h"},{170,34,"h"},{38,220,"m"},{170,220,"m"} })
  local d = label(clockv,0,418,24,WHITE)
  return function(h,m) set(string.format("%02d%02d",h,m)) mid(d, date(), 24) end
end
--@blocks
local function face()
  local set = digits(clockv, { {42,52,"h"},{178,52,"h"},{42,234,"m"},{178,234,"m"} })
  local d = label(clockv,0,418,24,DIM)
  return function(h,m) set(string.format("%02d%02d",h,m)) mid(d, date(), 24) end
end
--@analog
local function face()
  pic(clockv,0,0,"bg")
  local d = label(clockv,0,288,20,DIM)
  local function hand(set) local o, off, last = pic(clockv,0,0,set.."0"), CFG.off[set], nil
    return function(i) if i~=last then last=i o:set { src=src(set..i), x=off[i+1][1], y=off[i+1][2] } end end end
  local hour, min, sec = hand("h"), hand("m"), hand("s")
  disc(clockv,168,240,8,ACC) disc(clockv,168,240,3,0)
  return function(h,m,s) hour((h%12)*5+m//12) min(m) sec(s) mid(d, date(), 20) end
end
--@ring
local function face()
  local dots, last = {}, nil
  for i=0,59 do
    local a, r = math.rad(i*6), i%5==0 and 5 or 3
    dots[i] = disc(clockv, 168+148*math.sin(a), 240-148*math.cos(a), r, GREY)
  end
  local clock, d = sprite(clockv,"c",5), label(clockv,0,276,24,DIM)
  return function(h,m,s)
    clock(hm(h,m),168,196) mid(d, date(), 24)
    if last and s==last+1 then dots[s]:set { bg_color=ACC }
    elseif s~=last then for i=0,59 do dots[i]:set { bg_color = i<=s and ACC or GREY } end end
    last = s
  end
end
--@words
local function face()
  local o = {} for i=1,3 do o[i]=pic(clockv,28,92+(i-1)*76,"wpast") end
  local M = {[5]="five",[10]="ten",[15]="quarter",[20]="twenty",[25]="twentyfive",[30]="half"}
  local d, last = label(clockv,30,398,24,DIM), nil
  return function(h,m)
    if last==m then return end last=m
    local r, w = (m+2)//5*5, nil
    local hour = "a"..((r>30 and h+1 or h)-1)%12+1
    if r==0 or r==60 then w={hour,"woclock"} elseif r<=30 then w={"w"..M[r],"wpast",hour} else w={"w"..M[60-r],"wto",hour} end
    for i=1,3 do show(o[i], w[i]~=nil) if w[i] then o[i]:set { src=src(w[i]) } end end
    txt(d, date().."   "..hm(h,m))
  end
end
--@activity
local function face()
  local set = digits(clockv, { {14,58,"s"},{84,58,"s"},{182,58,"s"},{252,58,"s"} })
  for _,y in ipairs{84,124} do box(clockv,162,y,12,12,ACC,6) end
  local d = label(clockv,0,180,24,DIM)
  local function card(y, name) local c=box(clockv,24,y,288,84,CARD,24) label(c,22,12,20,DIM,name) return label(c,22,38,30,WHITE,"--"), c end
  local steps = card(236,"Steps")
  local batt, c = card(332,"Battery")
  box(c,130,48,136,12,GREY,6)
  local bar = box(c,130,48,12,12,ACC,6)
  watch("healthStepCount", function(v) txt(steps, tostring(v)) end)
  watch("systemStatusBattery", function(v) v=math.max(0,math.min(100,v)) txt(batt, v.."%") bar:set { w=math.max(12,136*v//100) } end)
  return function(h,m) set(string.format("%02d%02d",h,m)) mid(d, date(), 24) end
end
--@terminal
local function face()
  local o, v = {}, { "~ $ status", "", "", "", "", "", "~ $ " }
  local steps, batt = "--", 0
  for i=1,7 do o[i]=label(clockv, 30, 78+(i-1)*44, 24, (i==1 or i==7) and DIM or ACC) end
  watch("healthStepCount", function(n) steps=tostring(n) end)
  watch("systemStatusBattery", function(n) batt=n end)
  return function(h,m,s)
    local y,mo,d = today()
    v[2] = string.format("time   %02d:%02d:%02d",h,m,s)
    v[3] = string.format("date   %d-%02d-%02d",y,mo,d)
    v[4] = "steps  "..steps
    v[5] = "power  "..batt.."%"
    v[6] = "["..("|"):rep(batt//5)..("."):rep(20-batt//5).."]"
    v[7] = "~ $ "..(s%2==0 and "_" or "")
    for i=1,7 do txt(o[i], v[i]) end
  end
end
--@calendar
local function face()
  local clock, mo = sprite(clockv,"c",5), label(clockv,28,92,20,ACC)
  for i=1,7 do local l=label(clockv,0,132,18,DIM) mid(l, DAYS[i]:sub(1,1), 18, 42+(i-1)*42) end
  local mark, cells, last = disc(clockv,0,0,19,ACC), {}, nil
  for i=1,42 do cells[i]=label(clockv,0,168+((i-1)//7)*44,20,WHITE) end
  return function(h,m)
    clock(hm(h,m),26,38,"left")
    local y,mm,d,w = today()
    if last==d then return end last=d
    txt(mo, MONTHS[mm].." "..y)
    local first = (w-d)%7 -- blanks before the 1st
    local n = civil(mm==12 and y+1 or y, mm%12+1, 1)-civil(y,mm,1)
    for i=1,42 do
      local k = i-first
      mid(cells[i], (k>=1 and k<=n) and tostring(k) or "", 20, 42+((i-1)%7)*42)
      cells[i]:set { text_color = k==d and 0x000000 or ((i-1)%7>=5 and DIM or WHITE) }
    end
    local i = first+d-1
    move(mark, 42+(i%7)*42-19, 168+(i//7)*44+13-19)
  end
end
--@year
local function face()
  local clock = sprite(clockv,"c",5)
  pic(clockv,21,124,"dim")
  local a, b = box(clockv,21,124,294,1), box(clockv,21,124,1,14)
  pic(a,0,0,"lit") local bi = pic(b,0,0,"lit")
  local n, l, last = label(clockv,0,392,30,WHITE), label(clockv,0,432,20,DIM), nil
  return function(h,m)
    clock(hm(h,m),168,46)
    local y,mo,d = today()
    if last==d then return end last=d
    local done, all = civil(y,mo,d)-civil(y,1,1)+1, civil(y+1,1,1)-civil(y,1,1)
    local r, c = done//21, done%21
    show(a, r>0) show(b, c>0)
    a:set { h=math.max(1,r*14) } b:set { y=124+r*14, w=math.max(1,c*14) } bi:set { y=-r*14 }
    mid(n, "Day "..done, 30) mid(l, (all-done).." days left in "..y, 20)
  end
end
--@countdown
local function face()
  pic(clockv,0,0,"bg")
  local clock, num = sprite(clockv,"c",5), sprite(clockv,"t",4)
  local n, u = label(clockv,0,352,24,WHITE), label(clockv,0,274,24,WHITE)
  mid(n, CFG.name, 24)
  local last
  return function(h,m)
    clock(hm(h,m),168,46)
    local y,mo,d = today()
    if last==d then return end last=d
    local k = civil(CFG.y,CFG.m,CFG.d)-civil(y,mo,d)
    num(tostring(math.min(9999,math.abs(k))),168,158)
    mid(u, k==0 and "It's today!" or (math.abs(k)==1 and "day " or "days ")..(k>0 and "until" or "since"), 24)
  end
end
--@timetable
local function face()
  local clock, dl = sprite(clockv,"c",5), label(clockv,28,88,20,DIM)
  local c = box(clockv,16,128,304,142,CARD,28)
  local k, n, l = label(c,22,14,18,ACC), label(c,22,40,30,WHITE), label(c,22,80,20,DIM)
  box(c,22,114,260,10,GREY,5) local bar = box(c,22,114,10,10,ACC,5)
  local h1 = label(clockv,28,286,18,DIM)
  local r = {} for i=1,3 do r[i]={ label(clockv,28,314+(i-1)*42,20,ACC), label(clockv,104,314+(i-1)*42,20,WHITE) } end
  return function(h,m)
    clock(hm(h,m),26,36,"left")
    local _,_,d,w = today()
    txt(dl, DAYS[w].." "..d)
    local now, day, cur, nx = h*60+m, CFG.week[w], nil, 1
    for i,e in ipairs(day) do if now>=e[1] and now<e[2] then cur=e end if now>=e[1] then nx=i+1 end end
    local list, title, from = day, "Next", nx
    if cur then
      txt(k,"Now") txt(n,cur[3]) txt(l,(cur[2]-now).." min left")
      bar:set { w=math.max(10,260*(now-cur[1])//math.max(1,cur[2]-cur[1])) }
    else
      local e = day[nx]
      txt(k, e and "Free" or "Done") txt(n, e and "Break" or "No more today")
      txt(l, e and ("Starts in "..(e[1]-now>=60 and ((e[1]-now)//60).." h " or "")..((e[1]-now)%60).." min") or "Enjoy your day")
      bar:set { w=e and 10 or 260 }
    end
    if not day[nx] then
      for i=1,7 do local x=(w-1+i)%7+1 if #CFG.week[x]>0 then list,title,from=CFG.week[x],DAYS[x],1 break end end
    end
    txt(h1, title)
    for i=1,3 do local e=list[from+i-1] txt(r[i][1], e and hm(e[1]//60,e[1]%60) or "") txt(r[i][2], e and e[3] or "") end
  end
end
--@photo
local function face()
  pic(clockv,0,0,"bg")
  local set = digits(clockv, { {14,330,"s"},{84,330,"s"},{182,330,"s"},{252,330,"s"} })
  for _,y in ipairs{356,396} do box(clockv,162,y,12,12,WHITE,6) end
  local d = label(clockv,0,438,24,WHITE)
  return function(h,m) set(string.format("%02d%02d",h,m)) mid(d, date(), 24) end
end
--@horizon
local function face()
  local bg, last = pic(clockv,0,0,"b0"), nil
  local set = digits(clockv, { {14,64,"s"},{84,64,"s"},{182,64,"s"},{252,64,"s"} })
  for _,y in ipairs{90,130} do box(clockv,162,y,12,12,WHITE,6) end
  local d = label(clockv,0,176,24,WHITE)
  return function(h,m)
    local i = (h<6 or h>=21) and 3 or h<9 and 0 or h<17 and 1 or 2
    if i~=last then last=i bg:set { src=src("b"..i) } end
    set(string.format("%02d%02d",h,m)) mid(d, date(), 24)
  end
end
--@moon
local function face()
  local N = {"New moon","Waxing crescent","First quarter","Waxing gibbous","Full moon","Waning gibbous","Last quarter","Waning crescent"}
  for _,p in ipairs{{40,60,2},{290,96,3},{62,300,2},{300,280,2},{24,190,2},{250,40,2},{312,180,2}} do disc(clockv,p[1],p[2],p[3],0x636366) end
  local o = pic(clockv,78,60,"p0")
  local clock, n, d, last = sprite(clockv,"c",5), label(clockv,0,344,24,ACC), label(clockv,0,384,20,DIM), nil
  return function(h,m)
    clock(hm(h,m),168,276)
    local y,mo,dd = today()
    if last==dd then return end last=dd
    local age = (civil(y,mo,dd)+0.5-10962.76)%29.530588 -- new moon on 2000-01-06
    o:set { src=src("p"..math.floor(age/29.530588*16+0.5)%16) }
    mid(n, N[math.floor(age/29.530588*8+0.5)%8+1], 24) mid(d, date(), 20)
  end
end
--@pet
local function face()
  local FILE, NAME = "/data/bandpet.txt", CFG.name
  local act
  ZONE = { 0, 0, 336, 112 } -- the rest of the screen belongs to the pet
  local now = os.time()
  local food, joy, last, born, walked = 70, 70, now, now, 0
  local a,b,c,d,e = (read(FILE) or ""):match("(%d+) (%d+) (%d+) (%d+) (%d+)")
  if a then food,joy,last,born,walked = tonumber(a),tonumber(b),tonumber(c),tonumber(d),tonumber(e) end
  local function clamp(v) return math.max(0, math.min(100, v)) end
  local function save() write(FILE, string.format("%d %d %d %d %d", food, joy, last, born, walked)) end
  local function asleep() local h=tonumber(os.date("%H")) local f,t=CFG.from,CFG.to if f>t then return h>=f or h<t end return h>=f and h<t end
  local function age() -- hungrier by 4 and more bored by 3 every hour, half that at night
    local q = (os.time()-last)//900
    if q>0 then
      local k = asleep() and 1 or 2
      food=clamp(food-math.ceil(q*k/2)) joy=clamp(joy-math.ceil(q*k*3/8)) last=last+q*900 save()
    elseif q<0 then last=os.time() end
  end
  local t = label(clockv,0,24,44,WHITE)
  local say = label(clockv,0,84,20,DIM)
  local scene, night_on = pic(clockv,0,112,"day"), false
  local days = (now-born)//86400+1
  local body = box(clockv,88,112,160,192)
  local pet = pic(body,0,32,"a")
  if days>=7 then pic(body,50,8,"crown") elseif days>=3 then pic(body,96,28,"bow") end
  local food_i, ball, heart, zz = pic(clockv,144,120,"apple"), pic(clockv,238,240,"ball"), pic(clockv,226,130,"heart"), label(clockv,250,150,30,WHITE,"z")
  tap(box(clockv,68,122,200,180), function() act("love") end)
  local function meter(x, name, color)
    label(clockv,x,322,18,DIM,name) box(clockv,x,350,140,12,GREY,6)
    local o = box(clockv,x,350,12,12,color,6)
    return function(v) o:set { w=math.max(12,140*v//100) } end
  end
  local mf, mj = meter(20,"Food",0xFF9F0A), meter(176,"Fun",0xFF375F)
  local function button(x, text, what)
    local o = box(clockv,x,380,140,60,CARD,30)
    local l = label(o,0,17,22,WHITE) mid(l, text, 22, 70)
    tap(o, function() act(what) end)
  end
  local mode, left, msg, beat = nil, 0, nil, 0
  act = function(what)
    if left>0 then return end
    age()
    if asleep() then mode,left,msg = "shh",4,"Shh, "..NAME.." is sleeping" return end
    if what=="feed" then
      if food>=96 then mode,left,msg = "no",4,NAME.." is full" return end
      food=clamp(food+20) mode,left,msg = "eat",7,"Yum!"
    elseif what=="play" then
      if food<10 then mode,left,msg = "no",4,"Too hungry to play" return end
      joy=clamp(joy+20) food=clamp(food-4) mode,left,msg = "play",8,"Catch!"
    else joy=clamp(joy+2) mode,left,msg = "love",4,NAME.." loves you" end
    save()
  end
  button(20,"Feed","feed") button(176,"Play","play")
  watch("healthStepCount", function(v) -- every 500 steps together cheer the pet up
    if v<walked then walked=0 end
    if v-walked>=500 then joy=clamp(joy+4*((v-walked)//500)) walked=v-v%500 save() end
  end)
  local look
  local function draw(name, x, y) if look~=name then look=name pet:set { src=src(name) } end move(body, x, y-32) end
  local function frame()
    beat=beat+1
    local night, k = asleep(), left
    if left>0 then left=left-1 end
    if night~=night_on then night_on=night scene:set { src=src(night and "night" or "day") } end show(zz, night) show(food_i, mode=="eat" and k>4) show(ball, mode=="play" and k>0) show(heart, mode=="love" and k>0)
    if night then draw("z", 88, 144) move(zz, 246+(beat%4)*8, 176-(beat%4)*14)
    elseif k>0 and mode=="eat" then move(food_i, 144, 120+(7-k)*28) draw(k%2==0 and "e" or "y", 88, 144)
    elseif k>0 and mode=="play" then move(ball, 24+(beat%2)*240, 180+(beat%2)*50) draw("y", 78+(beat%2)*20, 144-(beat%2)*22)
    elseif k>0 and mode=="love" then draw("y", 88, 144-(k%2)*12) move(heart, 230, 150-(4-k)*10)
    elseif k>0 then draw("k", 84+(beat%2)*8, 144)
    elseif food<25 or joy<25 then draw(beat%6<3 and "s" or "k", 88, 144)
    else draw(beat%8==7 and "k" or beat%2==0 and "a" or "b", 88, 144) end
    mf(food) mj(joy)
    mid(say, k>0 and msg or night and NAME.." is asleep" or food<25 and NAME.." is hungry" or joy<25 and NAME.." is bored" or NAME..", day "..((os.time()-born)//86400+1), 20)
  end
  age() save() pcall(frame)
  lvgl.Timer { period=500, cb=function() pcall(frame) end }
  return function(h,m,s) mid(t, hm(h,m), 44) if s==0 then age() end end
end
--@breathe
local function face()
  ZONE = { 0, 0, 336, 86 }
  local clock, o = sprite(clockv,"c",5), pic(clockv,28,100,"f0")
  local t, d = label(clockv,0,392,30,WHITE), label(clockv,0,434,20,DIM)
  local step, idle = nil, 0
  local function rest() step=nil o:set { src=src("f8") } mid(t,"Breathe",30) mid(d,"Tap to start a minute",20) end
  tap(box(clockv,0,100,336,380), function() if step then rest() else step=0 end end)
  rest()
  lvgl.Timer { period=250, cb=function() pcall(function() -- 5 s in, 5 s out, six times
    if not step or opened then return end
    local k = step%40
    o:set { src=src("f"..(k<20 and k*15//19 or (39-k)*15//19)) }
    mid(t, k<20 and "Breathe in" or "Breathe out", 30) mid(d, (240-step+3)//4 .." seconds left", 20)
    step = step+1
    if step>=240 then rest() mid(t,"Well done",30) end
  end) end }
  return function(h,m) clock(hm(h,m),168,26) end
end
--@world
local function face()
  local clock, d = sprite(clockv,"c",5), label(clockv,28,92,20,ACC)
  local rows = {}
  for i,c in ipairs(CFG.cities) do
    local b = box(clockv,16,132+(i-1)*110,304,102,CARD,28)
    label(b,20,18,24,WHITE,c[1])
    rows[i] = { sprite(b,"b",5), label(b,20,56,18,DIM), c[2] }
  end
  return function(h,m)
    clock(hm(h,m),24,34,"left") txt(d, date())
    for _,r in ipairs(rows) do
      local n = h*60+m+r[3]
      r[1](hm(n%1440//60,n%60),286,32,"right")
      txt(r[2], n<0 and "Yesterday" or n>=1440 and "Tomorrow" or "Today")
    end
  end
end
--@calculator
local function face()
  ZONE = { 0, 0, 336, 96 }
  local t = label(clockv,24,14,18,DIM)
  local big, small = sprite(clockv,"b",9), sprite(clockv,"d",14)
  local cur, acc, op, fresh, lastop, lastb, held, heldop = "0", nil, nil, true, nil, nil, nil, nil
  local function num() return (tonumber(cur) or 0)+0.0 end
  local function fmt(v)
    if v~=v or v==math.huge or v==-math.huge then return "Error" end
    if v==0 then return "0" end
    local e = math.floor(math.log(math.abs(v))/math.log(10)+1e-12)
    if math.abs(v)/10.0^e>=9.999995 and (e>=8 or e<-6) then e=e+1 end -- rounds up to the next power
    local far = e>=9 or e<-6
    local s = string.format("%."..(far and 5 or math.max(0,math.min(8,8-e))).."f", far and v/10.0^e or v)
    if s:find("%.") then s=s:gsub("0+$",""):gsub("%.$","") end
    if far then s=s.."e"..math.floor(e) end
    return s
  end
  local err = label(clockv,214,46,30,WHITE)
  local ops = {}
  local function draw()
    local s, bad = cur, cur=="Error"
    if not bad and not s:find("e") then
      local sign, int, rest = s:match("^(%-?)(%d+)(.*)$")
      if int then s=sign..int:reverse():gsub("(%d%d%d)","%1,"):reverse():gsub("^,","")..rest end
    end
    txt(err, bad and "Error" or "")
    big((not bad and #s<=8) and s or "", 310, 36, "right") small((not bad and #s>8) and s or "", 310, 48, "right")
    for k,o in pairs(ops) do o:set { bg_color = (op==k and fresh) and 0xFFD9A0 or 0xFF9F0A } end
  end
  local function calc(a, o, b) if o=="+" then return a+b elseif o=="-" then return a-b elseif o=="x" then return a*b end return b==0 and 0/0 or a/b end
  local pct = false
  local function press(k)
    if cur=="Error" and k~="C" then return end
    if k~="%" and not k:match("[%+%-x/]") then pct=false end
    if k:match("%d") then
      if fresh then cur=k fresh=false elseif #cur:gsub("[-.]","")<9 then cur=cur=="0" and k or cur=="-0" and "-"..k or cur..k end
    elseif k=="." then if fresh then cur="0." fresh=false elseif not cur:find("%.") then cur=cur.."." end
    elseif k=="C" then cur,acc,op,fresh,lastop,held = "0",nil,nil,true,nil,nil
    elseif k=="n" then cur = cur:sub(1,1)=="-" and cur:sub(2) or cur=="0" and "0" or "-"..cur
    elseif k=="%" then cur=fmt((op=="+" or op=="-") and acc*num()/100 or num()/100) fresh,pct=true,true
    elseif k=="=" then
      local v = num()
      if op then
        lastop,lastb = op,v v=calc(acc,op,v) op=nil
        if held then v=calc(held,heldop,v) held=nil end
        cur=fmt(v)
      elseif lastop then cur=fmt(calc(v,lastop,lastb)) end
      fresh = true
    else -- x and / go before + and -
      local v, strong = num(), k=="x" or k=="/"
      if op and (not fresh or pct) then
        if strong and (op=="+" or op=="-") then held,heldop = acc,op
        else v=calc(acc,op,v) if held and not strong then v=calc(held,heldop,v) held=nil end cur=fmt(v) end
      end
      acc,op,fresh,pct = v,k,true,false
    end
    draw()
  end
  local K = { {"C","n","%","/"}, {"7","8","9","x"}, {"4","5","6","-"}, {"1","2","3","+"}, {"0","",".","="} }
  for r,row in ipairs(K) do for c,k in ipairs(row) do if k~="" then
    local w = k=="0" and 152 or 72
    local o = box(clockv, 12+(c-1)*80, 102+(r-1)*74, w, 68, c==4 and 0xFF9F0A or r==1 and 0x636366 or 0x2C2C2E, 34)
    pic(o, k=="0" and 14 or w//2-22, 12, "k"..k:byte())
    if c==4 and k~="=" then ops[k]=o end
    tap(o, function() press(k) end)
  end end end
  draw()
  return function(h,m) txt(t, hm(h,m)) end
end
--@notes
local NOTES, TOTAL, SAVE = IDX.notes, IDX.total, "/data/bandnotes.txt"
local page, note, list_page = 1, 1, 0
local head = label(root, 22, 14, 18, ACC)
local reader, list, jump = box(root, 0, 46, 336, 434), box(root, 0, 46, 336, 434), box(root, 0, 46, 336, 434)
view = function(v)
  opened, idle = v~="clock", 0
  show(clockv, v=="clock") show(reader, v=="reader") show(list, v=="list") show(jump, v=="jump") show(head, v~="clock")
end
local function button(parent, x, y, w, text, fn, color)
  local o = box(parent, x, y, w, 46, color or CARD, 23)
  local l = label(o, 0, 11, 20, WHITE) mid(l, text, 20, w//2)
  tap(o, function() idle=0 fn() end) return l
end
local lines = {}
for i=1, IDX.rows do lines[i] = label(reader, 14, (i-1)*IDX.lh, IDX.size, WHITE, "", true) end
local pos_label, jump_label
local function go(p)
  idle, page = 0, math.max(1, math.min(TOTAL, p))
  for i,n in ipairs(NOTES) do if page>=n[2] then note=i end end
  local i=0
  for s in ((PAGES[page] or "").."\n"):gmatch("(.-)\n") do i=i+1 if lines[i] then txt(lines[i], s) end end
  for k=i+1,#lines do txt(lines[k], "") end
  local n=NOTES[note]
  local a=page-n[2]+1
  txt(head, n[1]) mid(pos_label, a.."/"..n[3], 20, 49) mid(jump_label, a.." / "..n[3], 30)
  write(SAVE, IDX.id.." "..page)
end
tap(box(reader, 0, 0, 112, 372), function() go(page-1) end)
tap(box(reader, 112, 0, 224, 372), function() go(page+1) end)
local open_list
button(reader, 14, 380, 98, "Notes", function() open_list() end)
pos_label = button(reader, 119, 380, 98, "", function() view("jump") end)
button(reader, 224, 380, 98, "Close", function() view("clock") end)
local rows = {}
local function draw_list()
  for i=1,6 do local n=NOTES[list_page*6+i] show(rows[i][1], n~=nil) if n then txt(rows[i][2], n[1]) end end
  txt(head, "Notes")
end
for i=1,6 do
  local r = box(list, 14, (i-1)*61, 308, 54, CARD, 20)
  rows[i] = { r, label(r, 18, 13, 20, WHITE) }
  tap(r, function() local n=NOTES[list_page*6+i] if n then view("reader") go(n[2]) end end)
end
button(list, 14, 380, 98, "Up", function() list_page=math.max(0,list_page-1) draw_list() end)
button(list, 119, 380, 98, "Close", function() view("clock") end)
button(list, 224, 380, 98, "Down", function() list_page=math.min((#NOTES-1)//6,list_page+1) draw_list() end)
open_list = function() list_page=(note-1)//6 draw_list() view("list") end
jump_label = label(jump, 0, 20, 30, WHITE)
local function hop(d) local n=NOTES[note] go(math.max(n[2], math.min(n[2]+n[3]-1, page+d))) end
for i,d in ipairs{10,100,1000} do
  button(jump, 14, 26+i*60, 148, "- "..d, function() hop(-d) end)
  button(jump, 174, 26+i*60, 148, "+ "..d, function() hop(d) end)
end
button(jump, 14, 380, 308, "Read from here", function() view("reader") end, IDX.fill)
local id, p = (read(SAVE) or ""):match("(%d+) (%d+)")
go(id==IDX.id and tonumber(p) or 1) view("clock")
--@notepad
local function face()
  local clock, d = sprite(clockv,"c",5), label(clockv,28,92,20,ACC)
  if not IDX then local l=label(clockv,0,240,22,DIM) mid(l,"No notes yet",22) end
  for i=1,IDX and math.min(4,#NOTES) or 0 do
    local n, y = NOTES[i], 132+(i-1)*72
    local b = box(clockv,16,y,304,64,CARD,22)
    label(b,20,20,22,WHITE,n[1])
    tap(b, function() go(n[2]) view("reader") end)
  end
  if IDX and #NOTES>4 then local m=box(clockv,16,424,304,46,GREY,23) local t=label(m,0,12,20,WHITE) mid(t,"All "..#NOTES.." notes",20,152) tap(m, function() open_list() end) end
  return function(h,m) clock(hm(h,m),26,38,"left") txt(d, date()) end
end
--@flapper
local function press(o, fn, up) -- reacts at once; the area keeps the touch, so holding doesn't open the band's menu
  o:add_flag(CLICKABLE) o:clear_flag(lvgl.FLAG.EVENT_BUBBLE)
  o:onevent(lvgl.EVENT.ALL, function(_, code)
    if code==lvgl.EVENT.PRESSED then pcall(fn) elseif up and (code==lvgl.EVENT.RELEASED or code==lvgl.EVENT.PRESS_LOST) then pcall(up) end
  end)
  return o
end
local function face()
  local FILE = "/data/bandflap.txt"
  local best = tonumber((read(FILE) or ""):match("%d+")) or 0
  pic(clockv,0,0,"bg")
  local GAP, STEP, P = 158, 196, {}
  for i=1,3 do P[i]={ x=400+i*STEP, a=pic(clockv,-80,0,"top"), b=pic(clockv,-80,0,"low"), gy=200 } end
  pic(clockv,0,430,"ground")
  local birds = { pic(clockv,78,200,"b1"), pic(clockv,78,200,"b2") } show(birds[2],false)
  local score, t, msg, sub = label(clockv,0,52,54,WHITE), label(clockv,0,16,20,WHITE), label(clockv,0,120,34,WHITE), label(clockv,0,364,20,WHITE)
  local on, wait, y, v, n, speed, frame = false, 0, 220, 0, 0, 3.4, 0
  local function put(p) move(p.a, p.x, p.gy-300) move(p.b, p.x, p.gy+GAP) end
  local function hole() return math.random(96, 246) end
  local function reset() for i,p in ipairs(P) do p.x=330+i*STEP p.gy=hole() p.done=false put(p) end y,v,n,speed=220,-7,0,3.4 mid(score,"0",54) mid(msg,"",34) mid(sub,"",20) end
  local function over()
    on, wait = false, 18
    local new = n>best if new then best=n write(FILE, tostring(n)) end
    mid(msg, new and "New best!" or "Ouch!", 34) mid(sub,"Best "..best..". Tap to fly again",20)
  end
  local function flap() if on then v=-8.4 elseif wait<=0 then reset() on=true end end
  local function step()
    if opened then return end
    frame=frame+1
    if not on then
      if wait>0 then wait=wait-1 if y<396 then v=v+0.9 y=math.min(396,y+v) move(birds[1],78,y) move(birds[2],78,y) end
      elseif n==0 and frame%2==0 then y=214+10*math.sin(frame/9) move(birds[1],78,y) move(birds[2],78,y) end
      return
    end
    v=math.min(12,v+0.86) y=y+v if y<0 then y,v=0,0 end
    local up = v<1 and frame%6<3 or v>=5 if birds.up~=up then birds.up=up show(birds[1],not up) show(birds[2],up) end
    move(birds[1],78,y) move(birds[2],78,y)
    for _,p in ipairs(P) do
      p.x=p.x-speed
      if p.x<PX-66 then p.x=p.x+STEP*3 p.gy=hole() p.done=false end
      put(p)
      if not p.done and p.x+60<78 then p.done=true n=n+1 mid(score,tostring(n),54) speed=math.min(5.4,3.4+n*0.05) end
      if p.x<78+38 and p.x+60>78+8 and (y+7<p.gy or y+36>p.gy+GAP) then return over() end
    end
    if y>392 then over() end
  end
  math.randomseed(os.time())
  for i,p in ipairs(P) do p.x=-500 put(p) end
  mid(msg,"Sky Flap",34) mid(sub,"Tap to fly. Best "..best,20)
  press(box(clockv,0,64,336,416), flap)
  TIMERS[#TIMERS+1]=lvgl.Timer { period=33, cb=function() pcall(step) end }
  return function(h,m) mid(t, hm(h,m), 20) end
end
--@hopper
local function press(o, fn, up)
  o:add_flag(CLICKABLE) o:clear_flag(lvgl.FLAG.EVENT_BUBBLE)
  o:onevent(lvgl.EVENT.ALL, function(_, code)
    if code==lvgl.EVENT.PRESSED then pcall(fn) elseif up and (code==lvgl.EVENT.RELEASED or code==lvgl.EVENT.PRESS_LOST) then pcall(up) end
  end)
  return o
end
local function face()
  local FILE = "/data/bandhop.txt"
  local best = tonumber((read(FILE) or ""):match("%d+")) or 0
  pic(clockv,0,0,"bg")
  local N, P = 8, {}
  for i=1,N do P[i]={ s=pic(clockv,-90,0,"p1"), m=pic(clockv,-90,0,"p2"), c=pic(clockv,-90,0,"p3"), j=pic(clockv,-90,0,"spring"), k=1, x=0, y=0, vx=0 } end
  local me = { pic(clockv,150,300,"me1"), pic(clockv,150,300,"me2") } show(me[2],false)
  local t, score, msg, sub = label(clockv,24,20,22,WHITE), label(clockv,0,20,22,WHITE), label(clockv,0,120,34,WHITE), label(clockv,0,170,20,WHITE)
  local on, wait, x, y, vx, vy, dir, high, frame = false, 0, 148, 330, 0, 0, 0, 0, 0
  local function put(p) move(p.k==1 and p.s or p.k==2 and p.m or p.c, p.x, p.y) if p.sp then move(p.j, p.x+22, p.y-14) end end
  local function hide(p) move(p.s,-500,0) move(p.m,-500,0) move(p.c,-500,0) move(p.j,-500,0) end
  local function fresh(p, y0)
    hide(p) local hard=math.min(1,high/9000) local r=math.random()
    p.k = r<0.12+hard*0.28 and 2 or r<0.2+hard*0.45 and 3 or 1
    p.x, p.y, p.vx, p.gone = math.random(6,266), y0, p.k==2 and (math.random(0,1)*2-1)*(1.4+hard*1.6) or 0, false
    p.sp = p.k==1 and math.random(1,9)==1 put(p)
  end
  local function points() return math.floor(high/10) end
  local function say() local s=comma(points()) rightx(score, s, 22, 312) end
  local function reset()
    high=0 for i,p in ipairs(P) do fresh(p, 452-(i-1)*60) end
    P[1].k, P[1].x, P[1].sp, P[1].vx = 1, 134, false, 0 hide(P[1]) put(P[1])
    x,y,vx,vy,dir = 148,380,0,-15,0 mid(msg,"",34) mid(sub,"",20) say()
  end
  local function over() on,wait=false,18 local n=points() local new=n>best if new then best=n write(FILE,tostring(n)) end mid(msg,new and "New best!" or "Missed it!",34) mid(sub,"Best "..comma(best)..". Tap to jump again",20) end
  local function steer(d) if on then dir=d vx=d*math.max(6.2,math.abs(vx)) elseif wait<=0 then reset() on=true end end
  local function step()
    if opened then return end
    frame=frame+1
    if not on then if wait>0 then wait=wait-1 end return end
    if dir~=0 then vx=dir*math.min(8.4,math.abs(vx)+0.5) else vx=vx*0.95 end
    x=x+vx if x<-30 then x=330 elseif x>330 then x=-30 end
    vy=vy+0.72 local py=y y=y+vy
    if vy>0 then for _,p in ipairs(P) do
      if not p.gone and py+42<=p.y+5 and y+42>=p.y and x+34>p.x+2 and x+8<p.x+62 then
        if p.k==3 then p.gone=true hide(p) end
        vy = p.sp and x+26>p.x+14 and -23 or -15 y=p.y-42 break
      end
    end end
    if y<190 then
      local d=190-y y=190 high=high+d say()
      for _,p in ipairs(P) do p.y=p.y+d if p.y>484 then local top=484 for _,q in ipairs(P) do if q~=p and q.y<top then top=q.y end end fresh(p, top-math.random(50, 62+math.floor(math.min(26,high/500)))) else if not p.gone then put(p) end end end
    end
    for _,p in ipairs(P) do if p.vx~=0 then p.x=p.x+p.vx if p.x<4 or p.x>268 then p.vx=-p.vx end put(p) end end
    local down=vy>-6 if me.d~=down then me.d=down show(me[1],down) show(me[2],not down) end
    move(me[1],x,y) move(me[2],x,y)
    if y>490 then over() end
  end
  math.randomseed(os.time())
  for i,p in ipairs(P) do fresh(p, 452-(i-1)*60) end P[1].x,P[1].k,P[1].sp,P[1].vx=134,1,false,0 hide(P[1]) put(P[1]) move(me[1],144,410)
  mid(msg,"Moon Hop",34) mid(sub,"Press left or right to steer",20) say()
  press(box(clockv,0,60,168,420), function() steer(-1) end, function() if dir<0 then dir=0 end end)
  press(box(clockv,168,60,168,420), function() steer(1) end, function() if dir>0 then dir=0 end end)
  TIMERS[#TIMERS+1]=lvgl.Timer { period=33, cb=function() pcall(step) end }
  return function(h,m) txt(t, hm(h,m)) end
end
--@muncher
local function press(o, fn)
  o:add_flag(CLICKABLE) o:clear_flag(lvgl.FLAG.EVENT_BUBBLE)
  o:onevent(lvgl.EVENT.ALL, function(_, code) if code==lvgl.EVENT.PRESSED then pcall(fn) end end)
  return o
end
local function face()
  local FILE, C, OX, OY = "/data/bandmunch.txt", 24, 12, 64
  local best = tonumber((read(FILE) or ""):match("%d+")) or 0
  local MAP = CFG.map
  local function open(c, r) local s=MAP[r+1] return s and s:sub(c+1,c+1)~="#" and s:sub(c+1,c+1)~="" end
  pic(clockv,0,0,"bg")
  local dots, left = {}, 0
  for r=0,#MAP-1 do for c=0,12 do local k=MAP[r+1]:sub(c+1,c+1)
    if k=="." or k=="o" then dots[r*13+c]={ o=disc(clockv, OX+c*C+12, OY+r*C+12, k=="o" and 6 or 2, k=="o" and ACC or 0xFFE9C9), big=k=="o" } end end end
  local DX, DY = { 1,-1,0,0 }, { 0,0,1,-1 } -- right, left, down, up
  local foes = {} for i=1,3 do foes[i]={ n=pic(clockv,0,0,"foe"..i), s=pic(clockv,0,0,"scared"), home={ 5+(i-1), 7 } } end
  local me = { a=pic(clockv,0,0,"gulp1"), b=pic(clockv,0,0,"gulp2") }
  local t, score, msg = label(clockv,24,20,22,WHITE), label(clockv,0,20,22,WHITE), label(clockv,0,436,22,WHITE)
  local on, wait, n, lives, level, fear, want, frame, combo = false, 0, 0, 3, 1, 0, 1, 0, 0
  local function say() rightx(score, comma(n), 22, 312) end
  local function hearts() mid(msg, "Level "..level.."    Lives "..lives, 22) end
  local function at(o, p, sh) local x, y = OX+(o.c+DX[o.d]*o.p)*C-sh, OY+(o.r+DY[o.d]*o.p)*C-sh move(p, x, y) end
  local function place_all()
    me.c, me.r, me.d, me.p, me.go = 6, 11, 1, 0, false want=1
    for i,f in ipairs(foes) do f.c, f.r, f.d, f.p, f.out = f.home[1], f.home[2], i%2+1, 0, i*24 end
    fear=0
  end
  local function draw()
    at(me, me.a, 2) at(me, me.b, 2)
    local bite=me.go and frame%8<4 if me.bite~=bite then me.bite=bite show(me.a,not bite) show(me.b,bite and true or false) end
    for _,f in ipairs(foes) do local sc=fear>0 and not f.back and not (fear<45 and frame%10<5)
      if f.sc~=sc then f.sc=sc show(f.n,not sc) show(f.s,sc) end at(f, sc and f.s or f.n, 1) end
  end
  local function fill() left=0 for _,d in pairs(dots) do d.gone=false show(d.o,true) left=left+1 end end
  local function start() n,lives,level=0,3,1 fill() place_all() say() hearts() on=true end
  local function over() on,wait=false,20 local new=n>best if new then best=n write(FILE,tostring(n)) end mid(msg, new and "New best! Tap to play" or "Game over. Tap to play", 22) end
  local function turn(d) want=d if not on and wait<=0 then start() want=d end end
  local function eat()
    local d=dots[me.r*13+me.c]
    if d and not d.gone then d.gone=true show(d.o,false) left=left-1 n=n+(d.big and 50 or 10) say()
      if d.big then fear=math.max(110,230-level*20) combo=0 for _,f in ipairs(foes) do f.back=false end end
      if left==0 then level=level+1 wait=14 fill() place_all() hearts() end
    end
  end
  local function walk(o, v, choose)
    if o.p==0 then choose(o) if not o.go then return end end
    o.p=o.p+v
    if o.p>=1 then o.c, o.r, o.p = o.c+DX[o.d], o.r+DY[o.d], 0 return true end
  end
  local function mine(o)
    if open(o.c+DX[want], o.r+DY[want]) then o.d=want end
    o.go=open(o.c+DX[o.d], o.r+DY[o.d])
  end
  local function hunt(o)
    o.go=true local list, b, bd = {}, nil, nil
    for d=1,4 do local back=(d==1 and o.d==2) or (d==2 and o.d==1) or (d==3 and o.d==4) or (d==4 and o.d==3)
      if not back and open(o.c+DX[d], o.r+DY[d]) then list[#list+1]=d
        local e=math.abs(o.c+DX[d]-me.c)+math.abs(o.r+DY[d]-me.r) if fear>0 and not o.back then e=-e end
        if not bd or e<bd then b,bd=d,e end end end
    if #list==0 then o.d=(o.d%2==1) and o.d+1 or o.d-1 return end
    o.d = math.random(1,100)<=math.min(88, 42+level*8) and b or list[math.random(1,#list)]
  end
  local function step()
    if opened then return end
    frame=frame+1
    if wait>0 then wait=wait-1 return end
    if not on then return end
    if me.p>0 and ((want==1 and me.d==2) or (want==2 and me.d==1) or (want==3 and me.d==4) or (want==4 and me.d==3)) then me.c, me.r, me.p, me.d = me.c+DX[me.d], me.r+DY[me.d], 1-me.p, want end
    if walk(me, 0.17, mine) then eat() if wait>0 then draw() return end end
    if fear>0 then fear=fear-1 if fear==0 then for _,f in ipairs(foes) do f.back=false end end end
    for _,f in ipairs(foes) do
      if f.out>0 then f.out=f.out-1 else walk(f, (fear>0 and not f.back) and 0.08 or math.min(0.155, 0.105+level*0.01), hunt) end
      local dx=(f.c+DX[f.d]*f.p)-(me.c+DX[me.d]*me.p) local dy=(f.r+DY[f.d]*f.p)-(me.r+DY[me.d]*me.p)
      if dx*dx+dy*dy<0.4 then
        if fear>0 and not f.back then combo=combo+1 n=n+100*2^combo//1 n=math.floor(n) say() f.c, f.r, f.d, f.p, f.out, f.back = f.home[1], f.home[2], 1, 0, 30, true
        else lives=lives-1 if lives==0 then draw() return over() end wait=20 place_all() hearts() break end
      end
    end
    draw()
  end
  math.randomseed(os.time())
  fill() place_all() draw() say() mid(msg,"Press a side to start",22)
  press(box(clockv,0,56,112,424), function() turn(2) end) press(box(clockv,224,56,112,424), function() turn(1) end)
  press(box(clockv,112,56,112,190), function() turn(4) end) press(box(clockv,112,246,112,234), function() turn(3) end)
  TIMERS[#TIMERS+1]=lvgl.Timer { period=33, cb=function() pcall(step) end }
  return function(h,m) txt(t, hm(h,m)) end
end
--@custom
local function face()
  pic(clockv,0,0,"bg")
  local top = #CFG.top>0 and topline(CFG.infoy)
  local a, b = sprite(clockv,"c",CFG.two==1 and 2 or 5), CFG.two==1 and sprite(clockv,"c",2)
  local d = CFG.datey and label(clockv,0,CFG.datey,24,CFG.tc)
  return function(h,m)
    if top then top() end
    if b then a(string.format("%02d",h),168,CFG.y) b(string.format("%02d",m),168,CFG.y2) else a(hm(h,m),168,CFG.y) end
    if d then mid(d, date(), 24) end
  end
end
--@main
local ok, update = pcall(face)
if not ok then print(update) local t=label(clockv,0,200,44,WHITE) update=function(h,m) mid(t,hm(h,m),44) end end
--@tick
local function tick()
  local h,m,s = os.date("%H:%M:%S"):match("(%d+):(%d+):(%d+)")
  update(tonumber(h), tonumber(m), tonumber(s))
  if opened then idle=idle+1 if idle>180 then view("clock") end end
end
local fine, why = pcall(tick) if not fine then print(why) end
lvgl.Timer { period=1000, cb=function() pcall(tick) end }
pageOnPause = function() for _,t in ipairs(TIMERS) do pcall(function() t:pause() end) end end
pageOnResume = function() for _,t in ipairs(TIMERS) do pcall(function() t:resume() end) end pcall(tick) end
--@tallkit
-- narrow bands: X is a sheet 336 wide and 824 high
local X
local function sheet() X = whole(clockv) G[X] = mk(CLOCK.k, CLOCK.x, CLOCK.y) end
if not face0 then sheet() end
local function feed(kind, fn) -- fn(text, share of full)
  if kind=="battery" then watch("systemStatusBattery", function(v) v=math.max(0,math.min(100,v)) fn(v.."%", v/100) end)
  elseif kind=="steps" then watch("healthStepCount", function(v) fn(comma(v), v/(CFG.goal or 8000)) end)
  elseif kind=="heart" then watch("healthHeartRate", function(v) if v>0 then fn(tostring(v), (v-40)/140) end end)
  elseif kind=="hum" then watch("weatherCurrentHumidity", function(v) fn(v.."%", v/100) end)
  elseif kind=="uv" then watch("weatherCurrentUVIndex", function(v) fn(tostring(v), v/11) end)
  else watch("weatherCurrentTemperature", function(v) fn(v.."°", 0) end, function() fn("--°", 0) end) end
end
local function readout(kind, x, y, size, color, tail)
  local l = label(X,0,y,size,color) mid(l,"--",size,x) feed(kind, function(s) mid(l,s..(tail or ""),size,x) end)
end
local function caption(x, y, size, color, s) mid(label(X,0,y,size,color), s, size, x) end
local function meter(x, y, w, h, kind, color, back)
  box(X,x,y,w,h,back or GREY,h//2) local f = box(X,x,y,h,h,color,h//2)
  feed(kind, function(_,p) f:set { w=math.max(h, math.floor(w*math.max(0,math.min(1,p)))) } end)
end
local function duo(y, a, b, color) -- two values with their symbols
  for i,k in ipairs{a,b} do local x = i==1 and 98 or 238 pic(X, x-16, y, "i_"..k) readout(k, x, y+40, 34, color or WHITE) end
end
local function outside(color, soft) -- the weather, above a dial
  local t, n = label(X,0,84,64,color), label(X,0,168,24,soft)
  mid(t,"--",64) mid(n,"Weather",24)
  weather(function(v) if v.t then mid(t, v.t.."°", 64, 174) end local _, name = sky(v.code) if v.code then mid(n, name, 24) end end)
end
local function pairs2(h, m) return string.format("%02d%02d", h, m) end
local BIG = function(a, b, y1, y2) return { {14,y1,a},{172,y1,a},{14,y2,b},{172,y2,b} } end
--@bold_tall
local function face()
  local set, d = digits(X, BIG("h","m",140,336)), label(X,0,84,30,DIM)
  for i,q in ipairs{ {"steps","Steps"}, {"battery","Battery"} } do local y = 556+(i-1)*84
    label(X,34,y,24,DIM,q[2]) local v = label(X,0,y-4,30,WHITE) rightx(v,"--",30,302) feed(q[1], function(s) rightx(v,s,30,302) end)
    meter(34,y+42,268,12,q[1],ACC)
  end
  return function(h,m) set(pairs2(h,m)) mid(d, date(), 30) end
end
--@aurora_tall
local function face()
  local set, d = digits(X, BIG("h","m",140,336)), label(X,0,84,30,WHITE)
  local n, w = label(X,0,542,26,DIM), label(X,0,576,40,WHITE) mid(w,"--",40)
  weather(function(v) if v.t then mid(w, v.t.."°", 40, 172) end if v.code then local _, s = sky(v.code) mid(n, s, 26) end end)
  duo(650, "steps", "battery")
  return function(h,m) set(pairs2(h,m)) mid(d, date(), 30) end
end
--@pastel_tall
local function face()
  pic(X,0,0,"bg")
  local set = digits(X, BIG("h","m",110,304))
  local function pill(x, y, w, icon) local b=box(X,x,y,w,72,CFG.tone,36) local l=label(b,0,20,28,CFG.ink) if icon then pic(b,20,20,"i_"..icon) end
    return function(s) mid(l, s, 28, icon and w//2+18 or w//2) end end
  local d, s, b, h = pill(20,508,296), pill(20,592,296,"steps"), pill(20,676,142,"battery"), pill(174,676,142,"heart")
  s("--") b("--") h("--") feed("steps",s) feed("battery",b) feed("heart",h)
  return function(hh,m) set(pairs2(hh,m)) local _,_,n,w=today() d(DAYS[w].." "..n) end
end
--@numerals_tall
local function face()
  local set = digits(X, { {2,96,"h"},{170,96,"h"},{2,334,"m"},{170,334,"m"} })
  local d = label(X,0,592,34,WHITE)
  duo(654, "steps", "battery")
  return function(h,m) set(pairs2(h,m)) mid(d, date(), 34) end
end
--@blocks_tall
local function face()
  local set, d = digits(X, { {22,130,"h"},{174,130,"h"},{22,344,"m"},{174,344,"m"} }), label(X,0,80,28,DIM)
  for i,k in ipairs{"steps","battery"} do local y, c = 574+(i-1)*84, {}
    label(X,24,y,22,DIM,i==1 and "Steps" or "Battery") local v = label(X,0,y,22,WHITE) rightx(v,"--",22,312)
    for j=1,10 do c[j]=box(X,24+(j-1)*29,y+34,24,24,CARD,6) end
    feed(k, function(s,p) rightx(v,s,22,312) for j=1,10 do c[j]:set { bg_color = j<=math.ceil(p*10) and ACC or CARD } end end)
  end
  return function(h,m) set(pairs2(h,m)) mid(d, date(), 28) end
end
--@horizon_tall
local function face()
  local bg, last = pic(X,0,0,"b0"), nil
  local set, d = digits(X, BIG("s","s",136,330)), label(X,0,82,28,WHITE)
  readout("temp",172,530,44,WHITE) readout("steps",168,744,24,WHITE," steps")
  return function(h,m)
    local i = (h<6 or h>=21) and 3 or h<9 and 0 or h<17 and 1 or 2
    if i~=last then last=i bg:set { src=src("b"..i) } end
    set(pairs2(h,m)) mid(d, date(), 28)
  end
end
--@photo_tall
local function face()
  pic(X,0,0,"bg")
  local set, d = digits(X, { {6,596,"s"},{80,596,"s"},{182,596,"s"},{256,596,"s"} }), label(X,0,700,28,WHITE)
  for _,y in ipairs{618,654} do box(X,162,y,12,12,WHITE,6) end
  return function(h,m) set(pairs2(h,m)) mid(d, date(), 28) end
end
--@activity_tall
local function face()
  local set, d = digits(X, { {34,86,"s"},{170,86,"s"},{34,256,"s"},{170,256,"s"} }), label(X,0,424,28,DIM)
  local function card(y, name, kind) local c=box(X,18,y,300,84,CARD,28) label(c,26,12,20,DIM,name) local l=label(c,26,38,30,WHITE,"--") local f
    if kind~="heart" then box(c,150,49,126,12,GREY,6) f=box(c,150,49,12,12,ACC,6) else label(c,150,42,24,DIM,"bpm") end
    feed(kind, function(s,p) txt(l,s) if f then f:set { w=math.max(12,math.floor(126*math.min(1,p))) } end end) end
  card(476,"Steps","steps") card(568,"Battery","battery") card(660,"Heart","heart")
  return function(h,m) set(pairs2(h,m)) mid(d, date(), 28) end
end
--@dots_tall
local function face()
  local set, d = digits(X, { {24,116,"d"},{180,116,"d"},{24,324,"d"},{180,324,"d"} }), label(X,0,64,28,WHITE)
  local ring = {}
  box(X,20,540,142,142,0x161618,71) box(X,174,540,142,142,0x161618,40)
  for i=0,23 do local a=math.rad(i*15) ring[i]=disc(X,91+58*math.sin(a),611-58*math.cos(a),4,0x3A3A3C) end
  feed("battery", function(_,p) for i=0,23 do ring[i]:set { bg_color = i<p*24 and (p<=0.2 and 0xFF3B30 or WHITE) or 0x3A3A3C } end end)
  readout("battery",91,594,30,WHITE) readout("steps",245,584,32,WHITE) caption(245,624,20,DIM,"steps")
  disc(X,108,727,6,0xFF3B30) readout("heart",178,708,28,WHITE," bpm")
  return function(h,m) set(pairs2(h,m)) mid(d, date(), 28) end
end
--@flip_tall
local function face()
  pic(X,0,0,"bg")
  local S = {} for i,y in ipairs{132,334,536} do S[#S+1]={40,y,"d"} S[#S+1]={172,y,"d"} end
  local set, d = digits(X, S), label(X,0,62,28,ACC)
  for _,y in ipairs{203,405,607} do box(X,22,y,292,4,0) end
  readout("battery",168,722,28,DIM)
  return function(h,m,s) set(string.format("%02d%02d%02d",h,m,s)) mid(d, date(), 28) end
end
--@nixie_tall
local function face()
  local S = {} for _,y in ipairs{104,306,508} do S[#S+1]={24,y,"d"} S[#S+1]={172,y,"d"} end
  local set, d = digits(X, S), label(X,0,62,26,0xD09058)
  readout("battery",168,722,26,0xB08050)
  return function(h,m,s) set(string.format("%02d%02d%02d",h,m,s)) mid(d, date(), 26) end
end
--@neon_tall
local function face()
  pic(X,0,0,"bg")
  local set = digits(X, { {18,112,"h"},{168,112,"h"},{18,424,"m"},{168,424,"m"} })
  local d = label(X,0,346,34,CFG.soft)
  box(X,28,328,280,3,ACC,1) box(X,28,402,280,3,0x5AD7FF,1)
  readout("steps",98,662,32,CFG.soft) caption(98,634,20,DIM,"Steps") readout("battery",238,662,32,0xA8E8FF) caption(238,634,20,DIM,"Battery")
  return function(h,m) set(pairs2(h,m)) mid(d, date(), 34) end
end
--@lcd_tall
local function face()
  pic(X,0,0,"bg")
  local INK = 0x1C2418
  local set = digits(X, { {62,206,"d"},{172,206,"d"},{62,398,"d"},{172,398,"d"} })
  local s1, s2 = label(X,0,156,26,INK), label(X,40,156,26,INK)
  for i,k in ipairs{"steps","heart","battery"} do local y, v = 600+(i-1)*30, nil
    label(X,40,y,22,INK,({"Steps","Heart","Power"})[i]) v=label(X,0,y,22,INK) rightx(v,"--",22,296) feed(k, function(s) rightx(v,s,22,296) end) end
  return function(h,m,s)
    set(pairs2(h,m)) local _,_,d,w = today()
    txt(s2, DAYS[w]:sub(1,3):upper().."  "..d) rightx(s1, string.format("%02d",s), 26, 296)
  end
end
--@mission_tall
local function face()
  local set = digits(X, { {36,148,"d"},{174,148,"d"},{36,362,"d"},{174,362,"d"} })
  local wk, last, dt = {}, nil, label(X,0,102,26,WHITE)
  for i=1,7 do wk[i]=label(X,0,70,20,DIM) mid(wk[i], DAYS[i]:sub(1,1), 20, 78+(i-1)*30) end
  box(X,24,582,288,8,CFG.dim,4) local bar = box(X,24,582,8,8,ACC,4)
  for i,q in ipairs{ {"battery","Battery"},{"steps","Steps"},{"heart","Pulse"},{"temp","Temp"},{"hum","Humidity"},{"uv","UV"} } do local x, y = 66+((i-1)%3)*102, 608+((i-1)//3)*72
    caption(x,y,18,DIM,q[2]) readout(q[1],x,y+24,28,WHITE) end
  return function(h,m,s)
    set(pairs2(h,m)) bar:set { w=math.max(8,288*(s+1)//60) }
    local _,mm,d,w = today()
    if w~=last then last=w for i=1,7 do wk[i]:set { text_color = i==w and ACC or DIM } end mid(dt, MONTHS[mm].." "..d, 26) end
  end
end
--@hexhud_tall
local function face()
  pic(X,0,0,"bg")
  local set = digits(X, { {27,180,"h"},{171,180,"h"},{27,360,"m"},{171,360,"m"} })
  local sec, d = digits(X, { {24,120,"s"},{54,120,"s"} }), label(X,0,122,28,WHITE)
  for i,q in ipairs{ {"battery","POWER"},{"heart","PULSE"},{"temp","TEMP"} } do local x = 62+(i-1)*106 caption(x,570,18,DIM,q[2]) readout(q[1],x,604,32,WHITE) end
  label(X,56,686,18,DIM,"STEPS") local v = label(X,0,682,24,WHITE) rightx(v,"--",24,280) feed("steps", function(s) rightx(v,s,24,280) end) meter(56,716,224,6,"steps",ACC)
  return function(h,m,s) set(pairs2(h,m)) sec(string.format("%02d",s)) rightx(d, date():upper(), 28, 312) end
end
--@liquid_tall
local function face()
  pic(X,0,0,"bg")
  local set, d = digits(X, { {12,120,"a"},{172,120,"b"},{12,336,"c"},{172,336,"d"} }), label(X,0,70,30,WHITE)
  caption(90,604,20,0xE5E5EA,"Steps") caption(246,604,20,0xE5E5EA,"Battery") readout("steps",90,636,32,WHITE) readout("battery",246,636,32,WHITE)
  return function(h,m) set(pairs2(h,m)) mid(d, date(), 30) end
end
--@words_tall
local function face()
  local inner = face0() sheet()
  label(X,30,120,60,WHITE) local t = label(X,30,96,48,WHITE,"--") local n = label(X,30,156,24,DIM,"Weather")
  weather(function(v) if v.t then txt(t, v.t.."°") end if v.code then local _, s = sky(v.code) txt(n, s) end end)
  local st, ba = label(X,30,610,34,WHITE,"--"), label(X,30,656,34,WHITE,"--")
  feed("steps", function(s) txt(st, s.." steps") end) feed("battery", function(s) txt(ba, s.." battery") end)
  return inner
end
--@terminal_tall
local function face()
  local names = { "time","date","steps","heart","power","temp","humid" }
  local v, L = { steps="--", heart="--", power="--", temp="--", humid="--" }, {}
  label(X,34,108,28,DIM,"~ $ status")
  for i,n in ipairs(names) do local y=172+(i-1)*56 label(X,34,y,28,DIM,n) L[n]=label(X,138,y,28,ACC) end
  local bar, cur = label(X,34,572,28,ACC), label(X,34,636,28,DIM)
  feed("steps",function(s) v.steps=s end) feed("heart",function(s) v.heart=s.." bpm" end) feed("temp",function(s) v.temp=s end) feed("hum",function(s) v.humid=s end)
  feed("battery",function(s,p) v.power=s local n=math.floor(p*20) txt(bar,"["..("|"):rep(n)..("."):rep(20-n).."]") end)
  return function(h,m,s)
    local y,mo,d = today() v.time=string.format("%02d:%02d:%02d",h,m,s) v.date=string.format("%d-%02d-%02d",y,mo,d)
    for _,n in ipairs(names) do txt(L[n], v[n]) end txt(cur, "~ $ "..(s%2==0 and "_" or ""))
  end
end
--@carbon_tall
local function face() local inner = face0() sheet() outside(WHITE, 0xC7C7CC) duo(612, "heart", "hum") return inner end
--@heritage_tall
local function face() local inner = face0() sheet() outside(0xF3ECDC, 0xA8884F) duo(612, "steps", "battery", 0xF3ECDC) return inner end
--@analog_tall
local function face() local inner = face0() sheet() outside(WHITE, DIM) duo(612, "steps", "battery") return inner end
--@field_tall
local function face() local inner = face0() sheet() outside(0xECE3C8, 0xA39A80) duo(612, "steps", "battery", 0xECE3C8) return inner end
--@halo_tall
local function face() local inner = face0() sheet() outside(WHITE, DIM) duo(626, "steps", "battery") return inner end
--@ring_tall
local function face() local inner = face0() sheet() outside(WHITE, DIM) duo(612, "steps", "battery") return inner end
--@orbits_tall
local function face()
  local inner = face0() sheet() outside(WHITE, DIM)
  for i,q in ipairs{ {"steps",0xFF375F,"Steps"},{"battery",0x30D158,"Battery"},{"heart",0xFFFFFF,"Heart"} } do local y=600+(i-1)*46
    disc(X,62,y+16,7,q[2]) label(X,82,y,26,DIM,q[3]) local v=label(X,0,y,26,WHITE) rightx(v,"--",26,280) feed(q[1], function(s) rightx(v,s,26,280) end) end
  return inner
end
--@cookie_tall
local function face() local inner = face0() sheet() outside(CFG.ink, CFG.ink) duo(674, "steps", "battery", CFG.ink) return inner end
--@perimeter_tall
local function face() local inner = face0() sheet() outside(WHITE, DIM) duo(612, "steps", "heart") return inner end
