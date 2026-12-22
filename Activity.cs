using System;
using System.IO;
using System.Text;
using System.Linq;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Windows.Forms;
using System.Net;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;
partial class Velora{
 public class Metric{
 public long stamp,ipAt;
 public string type,site,ip,sid;
 public int seconds,links,buttons,other;
 }
 public class Diary{
 public bool enabled,clicks,publicIP;
 public int days=30;
 public List<Metric> rows=new List<Metric>();
 public string exclude="";
 [System.Web.Script.Serialization.ScriptIgnore]public bool dirty,busy,broken;
 [System.Web.Script.Serialization.ScriptIgnore]public DateTime sampled;
 [System.Web.Script.Serialization.ScriptIgnore]public string warning="",lastIP="";
 [System.Web.Script.Serialization.ScriptIgnore]public long lastSample;
 [System.Web.Script.Serialization.ScriptIgnore]public int epoch;
 }
 string runId=Guid.NewGuid().ToString("N").Substring(0,8);
 Dictionary<string,Diary> books=new Dictionary<string,Diary>();
 Dictionary<WebView2,Metric> reading=new Dictionary<WebView2,Metric>();
 Timer pulse=new Timer(){Interval=1000};
 long lastTick;int periodic;
 static long millis(){return (long)(DateTime.UtcNow-new DateTime(1970,1,1)).TotalMilliseconds;}
 string logFile(string id){return Path.Combine(root,"activity-"+id+".bin");}
 void trim(Diary b){
 long cutoff=millis()-86400000L*b.days;
 if(b.rows.RemoveAll(z=>z.stamp<cutoff)>0)b.dirty=true;
 if(b.rows.Count>5000){b.rows.RemoveRange(0,b.rows.Count-5000);b.dirty=true;}
 }
 Diary book(string id){
 Diary b;if(books.TryGetValue(id,out b))return b;
 b=new Diary();var path=logFile(id);
 if(File.Exists(path))try{b=json.Deserialize<Diary>(Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(path),null,DataProtectionScope.CurrentUser)));trim(b);}
 catch{b=new Diary(){broken=true,warning="read"};}
 books[id]=b;return b;}
 void flush(string id){
 var b=book(id);if(b.broken||!b.dirty)return;
 try{var path=logFile(id);var tmp=path+".writing";var bytes=ProtectedData.Protect(Encoding.UTF8.GetBytes(json.Serialize(b)),null,DataProtectionScope.CurrentUser);
 File.WriteAllBytes(tmp,bytes);if(File.Exists(path))File.Replace(tmp,path,null);else File.Move(tmp,path);
 b.dirty=false;if(b.warning=="write")b.warning="";
 }catch{b.warning="write";}}
 string siteOf(WebView2 w){
 if(w==null||w.IsDisposed||w.CoreWebView2==null)return "";
 Uri u;var url=w.CoreWebView2.Source;return allowed(url)&&Uri.TryCreate(url,UriKind.Absolute,out u)?u.IdnHost.ToLowerInvariant():"";}
 bool blocked(Diary b,string host){return host==""||b.exclude.Split(new[]{',',' ','\r','\n'},StringSplitOptions.RemoveEmptyEntries).Any(s=>host==s||host.EndsWith("."+s,StringComparison.Ordinal));}
 Metric note(string id,string type,string host){
 var b=book(id);if(!b.enabled||b.broken||host!=""&&blocked(b,host))return null;
 var m=new Metric{type=type,site=host,stamp=millis(),sid=runId,ip=b.publicIP?b.lastIP:"",ipAt=b.publicIP?b.lastSample:0};b.rows.Add(m);b.dirty=true;trim(b);return m;}
 void markVisit(WebView2 w,string type){
 reading.Remove(w);var h=siteOf(w);if(h=="")return;
 var m=note(owner(w),type,h);if(m!=null)reading[w]=m;}
 bool focused(){return active!=null&&!active.IsDisposed&&active.Visible&&!settingsOpen&&WindowState!=FormWindowState.Minimized&&Form.ActiveForm==this;}
 Metric ensureReading(WebView2 w){
 var b=book(owner(w));var h=siteOf(w);if(!b.enabled||blocked(b,h))return null;
 Metric m;if(!reading.TryGetValue(w,out m)||m.site!=h||m.stamp<millis()-900000||m.stamp/3600000!=millis()/3600000||!b.rows.Contains(m)){markVisit(w,"use");reading.TryGetValue(w,out m);}return m;}
 void setUpDiary(){
 lastTick=millis();
 pulse.Tick+=delegate{
 var now=millis();long elapsed=now-lastTick;lastTick=now;periodic++;
 if(focused()&&elapsed>0&&elapsed<2400){var m=ensureReading(active);if(m!=null){m.seconds++;book(owner(active)).dirty=true;}}
 if(periodic%10==0)foreach(var id in books.Keys.ToArray()){trim(books[id]);flush(id);if(books[id].publicIP&&owner(active)==id)sample(id,false);}
 };
 pulse.Start();
 FormClosing+=delegate{pulse.Stop();foreach(var id in books.Keys.ToArray()){var site=owner(active)==id?siteOf(active):"";note(id,"exit",blocked(book(id),site)?"":site);flush(id);}};}
 const string hook=@"(()=>{if(window!==top||window.__veloraCount)return;const fn=e=>{if(!e.isTrusted)return;const a=e.target.closest?.('a,button,[role=button]');chrome.webview.postMessage(a?(a.tagName==='A'?'vl-link':'vl-button'):'vl-other')};window.__veloraCount=fn;document.addEventListener('click',fn,true)})()";
 async void clickMode(WebView2 w){
 if(w.IsDisposed||w.CoreWebView2==null)return;var b=book(owner(w));var c=w.CoreWebView2;
 bool on=b.enabled&&b.clicks&&!blocked(b,siteOf(w));
 try{if(on){c.Settings.IsWebMessageEnabled=true;await c.ExecuteScriptAsync(hook);}
 else{if(c.Settings.IsWebMessageEnabled){c.Settings.IsWebMessageEnabled=false;await c.ExecuteScriptAsync("if(window.__veloraCount){document.removeEventListener('click',window.__veloraCount,true);delete window.__veloraCount}");}}}catch(InvalidOperationException){}catch(System.Runtime.InteropServices.COMException){}}
 void trackPage(WebView2 w){
 var c=w.CoreWebView2;string id=owner(w);var b=book(id);
 if(b.enabled&&!b.rows.Any(z=>z.sid==runId))note(id,"start","");
 if(b.publicIP)sample(id,false);
 c.NavigationStarting+=delegate{reading.Remove(w);};
 c.NavigationCompleted+=(o,e)=>{if(e.IsSuccess&&!w.IsDisposed){markVisit(w,"visit");clickMode(w);}};
 c.WebMessageReceived+=(o,e)=>{
 if(w!=active||(!focused()&&!(test&&siteOf(w)=="velora.test"))||!b.enabled||!b.clicks||e.Source!=c.Source)return;
 string k;try{k=e.TryGetWebMessageAsString();}catch{return;}
 if(k!="vl-link"&&k!="vl-button"&&k!="vl-other")return;
 var m=ensureReading(w);if(m==null)return;
 if(k=="vl-link")m.links++;else if(k=="vl-button")m.buttons++;else m.other++;b.dirty=true;};
 w.Disposed+=delegate{reading.Remove(w);};}
 void sendLog(string id){if(id!=owner(active)||IsDisposed)return;var b=book(id);trim(b);send("diary",new{id,b.enabled,b.clicks,b.publicIP,b.days,b.exclude,b.rows,b.warning,b.busy});}
 async void sample(string id,bool force){
 var b=book(id);if(test||!b.enabled||!b.publicIP||b.busy||(!force&&(DateTime.UtcNow-b.sampled).TotalMinutes<30))return;
 int key=b.epoch;b.busy=true;b.sampled=DateTime.UtcNow;
 try{var request=(HttpWebRequest)WebRequest.Create("https://api64.ipify.org/");request.AllowAutoRedirect=false;request.CookieContainer=null;
 using(var stop=new System.Threading.CancellationTokenSource(9000))using(stop.Token.Register(request.Abort))
 using(var resp=await request.GetResponseAsync())using(var sr=new StreamReader(resp.GetResponseStream())){
 var line=(await sr.ReadToEndAsync()).Trim();IPAddress ip;
 if(!IPAddress.TryParse(line,out ip))throw new IOException();if(key!=b.epoch||IsDisposed)return;
 b.lastIP=ip.ToString();b.lastSample=millis();note(id,"ip","");if(b.warning=="network")b.warning="";}}
 catch{if(key==b.epoch){b.warning="network";b.lastIP="";}}
 finally{b.busy=false;if(!IsDisposed){flush(id);sendLog(id);}}}
 async System.Threading.Tasks.Task verifyMetrics(){
 var current=book(owner(active));current.enabled=true;current.clicks=true;current.rows.Clear();
 var core=active.CoreWebView2;active.Bounds=new System.Drawing.Rectangle(0,0,500,300);active.Visible=true;active.BringToFront();
 markVisit(active,"visit");clickMode(active);
 await System.Threading.Tasks.Task.Delay(130);
 var status=await core.ExecuteScriptAsync("document.body.innerHTML='<button style=\"position:fixed;left:0;top:0;width:230px;height:160px\">Local test</button>';window.testClicks=0;document.onclick=()=>window.testClicks++;[!!window.__veloraCount,typeof chrome.webview,document.elementFromPoint(35,35)?.tagName]");
 await core.CallDevToolsProtocolMethodAsync("Emulation.setFocusEmulationEnabled","{\"enabled\":true}");
 await core.ExecuteScriptAsync("document.querySelector('button').focus()");
 await System.Threading.Tasks.Task.Delay(400);
 for(int attempt=0;attempt<3;attempt++){
 foreach(string ev in new[]{"keyDown","keyUp"})await core.CallDevToolsProtocolMethodAsync("Input.dispatchKeyEvent","{\"type\":\""+ev+"\",\"key\":\" \",\"code\":\"Space\",\"windowsVirtualKeyCode\":32,\"nativeVirtualKeyCode\":32}");
 await System.Threading.Tasks.Task.Delay(120);}
 await core.CallDevToolsProtocolMethodAsync("Emulation.setFocusEmulationEnabled","{\"enabled\":false}");
 await System.Threading.Tasks.Task.Delay(300);
 active.Visible=false;string actual=await core.ExecuteScriptAsync("window.testClicks");File.AppendAllText(Path.Combine(root,"isolation.txt")," browser="+actual+" clicks="+current.rows.Sum(r=>r.buttons)+" hook="+status);
 current.enabled=false;current.clicks=false;current.rows.Clear();current.dirty=true;clickMode(active);
 var id="user987654";var b=book(id);b.rows.Clear();b.enabled=true;b.exclude="ignore.invalid";
 var one=note(id,"visit","sample.invalid");one.links=2;one.buttons=1;one.seconds=121;
 note(id,"visit","sub.ignore.invalid");flush(id);books.Remove(id);
 var fresh=book(id);var ok=fresh.rows.Count==1&&fresh.rows[0].links==2&&fresh.rows[0].buttons==1&&fresh.rows[0].seconds==121&&csv(fresh.rows[0]).EndsWith("sample.invalid,121,2,1,0");
 File.AppendAllText(Path.Combine(root,"isolation.txt")," persisted="+ok);
 await ui.CoreWebView2.ExecuteScriptAsync("prefs('Insights')");
 await System.Threading.Tasks.Task.Delay(370);
 var res=await ui.CoreWebView2.ExecuteScriptAsync("testInsight()");
 File.AppendAllText(Path.Combine(root,"isolation.txt")," charts="+res);
 foreach(var pg in new[]{"stats","logs","privacy"}){await System.Threading.Tasks.Task.Delay(550);using(var st=File.Create(Path.Combine(root,pg+".png")))await ui.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,st);await ui.CoreWebView2.ExecuteScriptAsync("auditPage++;renderAudit()");}
 }
 string csv(Metric r){
 var stamp=new DateTime(1970,1,1,0,0,0,DateTimeKind.Utc).AddMilliseconds(r.stamp).ToString("o");
 return String.Join(",",stamp,r.sid,r.type,System.Text.RegularExpressions.Regex.IsMatch(r.site,"^[A-Za-z0-9][A-Za-z0-9.:-]*$")?r.site:"",r.seconds.ToString(),r.links.ToString(),r.buttons.ToString(),r.other.ToString());
 }
 void analytics(string value){
 string id=owner(active);var b=book(id);
 if(value.StartsWith("export:")){var selected=json.Deserialize<int[]>(value.Substring(7));var lines=selected.Where(i=>i>=0&&i<b.rows.Count).Select(i=>csv(b.rows[i])).ToList();
 lines.Insert(0,"utc_time,session,event,domain,seconds,links,buttons,other");
 using(var file=new SaveFileDialog(){Filter="CSV|*.csv",FileName="Velora-"+DateTime.Now.ToString("yyyyMMdd-HHmmss")+".csv"})if(file.ShowDialog()==DialogResult.OK)File.WriteAllLines(file.FileName,lines,Encoding.UTF8);return;}
 if(value=="refresh")sample(id,true);
 if(value.StartsWith("set:")&&!b.broken){
 var opts=json.Deserialize<Diary>(value.Substring(4));
 bool old=b.enabled,oldIP=b.publicIP;
 b.enabled=opts.enabled;b.clicks=opts.clicks&&b.enabled;b.publicIP=opts.publicIP&&b.enabled;
 b.days=new[]{1,7,30,90}.Contains(opts.days)?opts.days:30;
 b.exclude=(opts.exclude??"").Trim().ToLowerInvariant();
 if(!b.publicIP){b.epoch++;b.lastIP="";b.sampled=DateTime.MinValue;if(b.warning=="network")b.warning="";}
 if(b.enabled&&!old)note(id,"start","");
 foreach(var w in tabs.Where(v=>owner(v)==id)){reading.Remove(w);clickMode(w);}
 if(b.publicIP&&!oldIP)sample(id,true);
 b.dirty=true;trim(b);flush(id);}
 if(value=="wipe"||value=="wipeIP"){
 if(MessageBox.Show(value=="wipe"?"Delete all analytics for this profile?":"Delete all IP records for this profile?","Velora",MessageBoxButtons.YesNo,MessageBoxIcon.Warning,MessageBoxDefaultButton.Button2)!=DialogResult.Yes)return;
 b.epoch++;b.lastIP="";b.publicIP=false;
 if(value=="wipe"){b.rows.Clear();b.broken=false;b.enabled=false;b.clicks=false;b.warning="";foreach(var w in tabs.Where(v=>owner(v)==id)){reading.Remove(w);clickMode(w);}}
 else{b.rows.RemoveAll(z=>z.type=="ip");foreach(var r in b.rows)r.ip="";}
 b.dirty=true;flush(id);}
 sendLog(id);}
}