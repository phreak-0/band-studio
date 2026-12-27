--@core
-- Band Studio face for Xiaomi Smart Band 9 Pro (336x480). CFG, IDX and PAGES are prepended by the app.
local lvgl = require("lvgl")
local HIDDEN, CLICKABLE = lvgl.FLAG.HIDDEN, lvgl.FLAG.CLICKABLE
local ACC, DIM, GREY, CARD, WHITE = CFG.accent, 0x8E8E93, 0x2C2C2E, 0x1C1C1E, 0xFFFFFF
-- MiSans advance widths per 1000, char 32..126, for manual centering
local W = {287,286,373,710,584,837,724,202,329,329,439,614,284,457,284,415,637,433,577,595,601,605,614,537,636,611,284,286,614,614,614,507,829,694,678,708,749,600,580,739,734,260,508,685,576,888,737,784,641,784,647,618,613,712,695,1003,677,662,613,353,355,353,454,455,282,550,607,542,607,568,370,607,587,264,265,544,265,887,587,587,607,607,403,491,382,587,544,828,535,553,488,364,238,364,552}
local function strw(s)
  local w = 0
  for i=1,#s do local b=string.byte(s,i) if b<127 and b>31 then w=w+W[b-31] elseif b>=192 then w=w+590 end end
  return w
end
local fonts, shown = {}, {}
local function font(s) if not fonts[s] then fonts[s]=lvgl.Font("MiSans-Regular", s) end return fonts[s] end
local function box(parent, x, y, w, h, color, r)
  local o = lvgl.Object(parent, { x=x, y=y, w=w, h=h, bg_color=color or 0,
    bg_opa=lvgl.OPA(color and 100 or 0), border_width=0, pad_all=0, radius=r or (color and 16 or 0) })
  o:clear_flag(lvgl.FLAG.SCROLLABLE) o:clear_flag(CLICKABLE) o:add_flag(lvgl.FLAG.EVENT_BUBBLE)
  return o
end
local function disc(p, x, y, r, c) return box(p, math.floor(x-r+0.5), math.floor(y-r+0.5), r*2, r*2, c, r) end
local function move(o, x, y) o:set { x=math.floor(x+0.5), y=math.floor(y+0.5) } end
local function label(parent, x, y, size, color, text)
  return lvgl.Label(parent, { x=x, y=y, text=text or "", text_color=color, text_font=font(size) })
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
local function watch(name, fn) -- the band multiplies its own values by 256
  local ok, dm = pcall(require, "dataman")
  if ok then pcall(dm.subscribe, name, root, function(_, v) pcall(fn, v//256) end) end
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
    watch("weather"..n, function(x) v[k]=x fn(v) end)
  end
end
local function rightx(o, s, size, x) o:set { x=math.floor(x-strw(s)*size/1000+0.5), text=s } end
local function space_face(loops) -- planet pictures f0, f1, ... shown in turn; loops: wrap round, else sway back and forth
  local planet = pic(clockv,0,232,"f0")
  local tw = {}
  for i=1,12 do tw[i]=disc(clockv, 12+((i*83)%312), 10+((i*67)%205), 1, WHITE) end
  local n, k, dir, fr = CFG.frames, 0, 1, 0
  lvgl.Timer { period=240, cb=function() if opened then return end pcall(function()
    fr = fr + 1
    local s = tw[fr%12+1] s:set { bg_opa=lvgl.OPA(30+(fr*37)%70) }
    if n>1 then
      if loops then k=(k+1)%n else
        if k+dir<0 or k+dir>=n then dir=-dir end
        k=k+dir
      end
      planet:set { src=src("f"..k) }
    end
  end) end }
  local dd = label(clockv,0,20,22,0xD0D0D6)
  local hh, mm = sprite(clockv,"n",2), sprite(clockv,"n",2)
  return function(h,m)
    mid(dd, date(), 22)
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
local function face() return space_face(true) end
--@earthwall
local function face() return space_face() end
--@marswall
local function face() return space_face() end
--@sunwall
local function face() return space_face() end
--@neptunewall
local function face() return space_face() end
--@weather
local function face()
  local bg, last, hour, V = pic(clockv,0,0,"w1"), 1, 12, {}
  local top = label(clockv,0,30,22,0xE5E5EA)
  local temp = sprite(clockv,"t",4)
  local cond = label(clockv,0,236,26,WHITE)
  local hl = label(clockv,0,280,20,0xC8C8CE)
  local o = {}
  for i,n in ipairs{"Humidity","UV","Air"} do
    local c = box(clockv, 14+(i-1)*104, 330, 94, 120, 0x000000)
    c:set { bg_opa=lvgl.OPA(38) }
    mid(label(c,0,16,16,0xC8C8CE), n, 16, 47)
    o[i] = label(c,0,54,30,WHITE)
  end
  local function draw()
    local i, name = sky(V.code)
    if i==0 and (hour<6 or hour>=20) then i=4 end
    if i~=last then last=i bg:set { src=src("w"..i) } end
    temp(V.t and V.t.."*" or "--", 168, 92)
    mid(cond, name, 26)
    mid(hl, V.hi and V.lo and ("H "..V.hi.."    L "..V.lo) or "Open weather on your phone", 20)
    for k,x in ipairs{ V.hum and V.hum.."%" or "--", V.uv and tostring(V.uv) or "--", V.air and tostring(V.air) or "--" } do mid(o[k], x, 30, 61+(k-1)*104) end
  end
  weather(function(v) V=v draw() end) draw()
  return function(h,m)
    mid(top, date().."    "..hm(h,m), 22)
    if h~=hour then hour=h draw() end
  end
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
  local set = digits(clockv, { {38,30,"h"},{170,30,"h"},{38,218,"h"},{170,218,"h"} })
  local d = label(clockv,0,418,24,WHITE)
  return function(h,m) set(string.format("%02d%02d",h,m)) mid(d, date(), 24) end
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
  local score, right, left, total, on, wait, next_q = 0, 0, 0, 1, false, 0, nil
  local tiles = {}
  local function rnd(a,b) return math.random(a,b) end
  local function status() local s="Best "..best mid(st, s, 20, 312-strw(s)*20//2000) end
  local function ask()
    local lv = CFG.level+score//10
    local k, a, b, r, op = rnd(1, lv>=2 and 4 or 2), 0, 0, 0, "+"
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
    if not on then on=true score=0 ask() return end
    if tiles[i].v==right then score=score+1 ask() else tiles[i].o:set { bg_color=0xD70015 } over("Not quite") end
  end
  for i=1,4 do
    local o = box(clockv, 24+((i-1)%2)*148, 240+((i-1)//2)*106, 140, 98, CARD, 28)
    local l = label(o,0,32,30,WHITE)
    tiles[i] = { o=o, l=l, v=-1 } tap(o, function() press(i) end)
  end
  math.randomseed(os.time())
  local function idle() mid(sum, "Math", 44) mid(msg, "Tap any tile to start", 20) bar:set { w=288 } for i,s in ipairs{"+","-","x","/"} do mid(tiles[i].l, s, 30, 70) tiles[i].v=-1 tiles[i].o:set { bg_color=CARD } end end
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
for i=1, IDX.rows do lines[i] = label(reader, 14, (i-1)*IDX.lh, IDX.size, WHITE) end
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
--@main
local ok, update = pcall(face)
if not ok then print(update) local t=label(clockv,0,200,44,WHITE) update=function(h,m) mid(t,hm(h,m),44) end end
--@unlock
local taps, first = 0, 0
tap(box(clockv, ZONE[1], ZONE[2], ZONE[3], ZONE[4]), function() -- three taps within two seconds
  local n = os.time()
  if n-first>2 then taps,first = 0,n end
  taps = taps+1
  if taps>=3 then taps=0 go(page) view("reader") end
end)
--@tick
local function tick()
  local h,m,s = os.date("%H:%M:%S"):match("(%d+):(%d+):(%d+)")
  update(tonumber(h), tonumber(m), tonumber(s))
  if opened then idle=idle+1 if idle>180 then view("clock") end end
end
local fine, why = pcall(tick) if not fine then print(why) end
lvgl.Timer { period=1000, cb=function() pcall(tick) end }
pageOnResume = function() pcall(tick) end
