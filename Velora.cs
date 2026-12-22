using System;
using System.IO;
using System.Linq;
using System.Drawing;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using System.Collections.Generic;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;
partial class Velora:Form{
 [DllImport("user32.dll")]static extern bool ReleaseCapture();
 [DllImport("user32.dll")]static extern IntPtr SendMessage(IntPtr h,int m,int a,int b);
 [DllImport("user32.dll")]static extern bool SetProcessDpiAwarenessContext(IntPtr context);
 static bool test;int top=102;
 static string root=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"VeloraPreview");
 [STAThread]static void Main(string[] args){
 try{SetProcessDpiAwarenessContext((IntPtr)(-4));}catch(EntryPointNotFoundException){}
 test=args.Contains("--test");if(test)root=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,@"..\work\test2");
 Directory.CreateDirectory(root);
 Application.EnableVisualStyles();Application.Run(new Velora());
 }
 WebView2 ui=new WebView2();
 CoreWebView2Environment env;
 List<WebView2> tabs=new List<WebView2>();
 WebView2 active;int side,right;
 JavaScriptSerializer json=new JavaScriptSerializer(){MaxJsonLength=32000000};

 readonly List<string> dirs=new List<string>();
 void discover(){
 dirs.Clear();var profiles=new List<object>();
 var local=Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
 foreach(string pair in new[]{@"Chrome|Google\Chrome\User Data",@"Edge|Microsoft\Edge\User Data",@"Brave|BraveSoftware\Brave-Browser\User Data",@"Vivaldi|Vivaldi\User Data",@"Chromium|Chromium\User Data",@"Opera|Opera Software\Opera Stable",@"Opera GX|Opera Software\Opera GX Stable",@"Firefox|Mozilla\Firefox\Profiles"}){
 var a=pair.Split('|');var p=Path.Combine(a[0].StartsWith("Opera")||a[0]=="Firefox"?Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData):local,a[1]);
 if(test)p=Path.Combine(root,"fake",a[0]);
 if(!Directory.Exists(p))continue;
 foreach(var d in a[0].StartsWith("Opera")?new[]{p}:Directory.GetDirectories(p)){
 bool ff=File.Exists(Path.Combine(d,"places.sqlite")),bm=File.Exists(Path.Combine(d,"Bookmarks")),hi=File.Exists(Path.Combine(d,"History"));
 if(!(bm||hi||ff))continue;
 dirs.Add(d);profiles.Add(new {name=a[0]+"  ·  "+Path.GetFileName(d),bm=bm||ff,hi=hi||ff});}}
 send("profiles",profiles);}
 [DllImport("winsqlite3.dll",CallingConvention=CallingConvention.Cdecl)]static extern int sqlite3_open_v2(byte[] path,out IntPtr db,int flags,IntPtr vfs);
 [DllImport("winsqlite3.dll",CallingConvention=CallingConvention.Cdecl)]static extern int sqlite3_prepare16_v2(IntPtr db,[MarshalAs(UnmanagedType.LPWStr)]string sql,int size,out IntPtr stmt,IntPtr tail);
 [DllImport("winsqlite3.dll",CallingConvention=CallingConvention.Cdecl)]static extern int sqlite3_step(IntPtr stmt);
 [DllImport("winsqlite3.dll",CallingConvention=CallingConvention.Cdecl)]static extern IntPtr sqlite3_column_text16(IntPtr stmt,int col);
 [DllImport("winsqlite3.dll",CallingConvention=CallingConvention.Cdecl)]static extern int sqlite3_finalize(IntPtr stmt);
 [DllImport("winsqlite3.dll",CallingConvention=CallingConvention.Cdecl)]static extern int sqlite3_close(IntPtr db);
 List<string> query(string path,string sql){
 IntPtr db=IntPtr.Zero,st=IntPtr.Zero;var rows=new List<string>();
 try{
 if(sqlite3_open_v2(System.Text.Encoding.UTF8.GetBytes(path+"\0"),out db,1,IntPtr.Zero)!=0||sqlite3_prepare16_v2(db,sql,-1,out st,IntPtr.Zero)!=0)throw new IOException();
 int rc;while((rc=sqlite3_step(st))==100){var u=Marshal.PtrToStringUni(sqlite3_column_text16(st,0));if(allowed(u)&&u.Length<2048)rows.Add(u);}
 if(rc!=101)throw new IOException();return rows;
 }finally{if(st!=IntPtr.Zero)sqlite3_finalize(st);if(db!=IntPtr.Zero)sqlite3_close(db);}}
 void walk(object node,List<string> links){
 var obj=node as Dictionary<string,object>;if(obj!=null){if(obj.ContainsKey("url")){var s=obj["url"] as string;if(allowed(s)&&s.Length<2048)links.Add(s);}else foreach(var ch in obj.Values)walk(ch,links);}
 var arr=node as object[];if(arr!=null)foreach(var ch in arr)walk(ch,links);}
 object readProfile(string d,string flags){
 var bookmarks=new List<string>();var history=new List<string>();var file=Path.Combine(d,"places.sqlite");bool ff=File.Exists(file);var issues="";
 if(flags.Contains("b"))try{if(ff)bookmarks=query(file,"SELECT p.url FROM moz_places p JOIN moz_bookmarks b ON b.fk=p.id WHERE b.type=1 LIMIT 5000");else walk(new JavaScriptSerializer(){MaxJsonLength=32000000}.DeserializeObject(File.ReadAllText(Path.Combine(d,"Bookmarks"))),bookmarks);}catch{issues+=" Bookmarks unavailable.";}
 if(flags.Contains("h"))try{history=query(ff?file:Path.Combine(d,"History"),ff?"SELECT url FROM moz_places WHERE last_visit_date IS NOT NULL ORDER BY last_visit_date DESC LIMIT 2000":"SELECT url FROM urls ORDER BY last_visit_time DESC LIMIT 2000");}catch{issues+=" History unavailable. Close source browser and retry.";}
 return new {bookmarks=bookmarks.Distinct().Take(5000).ToArray(),history,issues};}
 void error(Exception e){if(test)File.AppendAllText(Path.Combine(root,"error.txt"),e.ToString());else MessageBox.Show(e.Message,"Velora");}

 int curve=24;Panel grip;
 void roundWindow(){
 if(WindowState==FormWindowState.Minimized||Width<100||Height<100)return;
 int d;using(var g=CreateGraphics())d=(int)(2*curve*g.DpiX/96f);
 if(grip!=null){grip.Visible=WindowState!=FormWindowState.Maximized;int inset=Math.Max(0,(int)(d*.16));grip.Location=new Point(Width-inset-grip.Width,Height-inset-grip.Height);}
 if(WindowState==FormWindowState.Maximized||d<2){Region=null;return;}
 using(var path=new System.Drawing.Drawing2D.GraphicsPath()){
 path.AddArc(0,0,d,d,180,90);path.AddArc(Width-d,0,d,d,270,90);path.AddArc(Width-d,Height-d,d,d,0,90);path.AddArc(0,Height-d,d,d,90,90);path.CloseFigure();Region=new Region(path);}
 }
 class Welcome:Panel{
 public Timer timer=new Timer(){Interval=16};
 System.Diagnostics.Stopwatch age=System.Diagnostics.Stopwatch.StartNew();
 Image mark;bool motion;
 public Welcome(bool animate){
 motion=animate;Dock=DockStyle.Fill;DoubleBuffered=true;
 using(var src=typeof(Velora).Assembly.GetManifestResourceStream("logo.png"))using(var image=Image.FromStream(src))mark=new Bitmap(image,256,256);
 timer.Tick+=delegate{Invalidate();};if(motion)timer.Start();
 }
 protected override void Dispose(bool disposing){if(disposing){timer.Dispose();mark.Dispose();}base.Dispose(disposing);}
 protected override void OnPaint(PaintEventArgs e){
 var g=e.Graphics;g.SmoothingMode=System.Drawing.Drawing2D.SmoothingMode.AntiAlias;g.InterpolationMode=System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
 using(var bg=new System.Drawing.Drawing2D.LinearGradientBrush(ClientRectangle,Color.FromArgb(3,7,23),Color.FromArgb(20,18,55),45f))g.FillRectangle(bg,ClientRectangle);
 float s=g.DpiX/96f;g.TranslateTransform(Width/2,Height/2);g.ScaleTransform(s,s);
 double t=motion?age.Elapsed.TotalSeconds:1;
 float f=(float)(1-Math.Pow(Math.Max(0,1-t*1.65),3));
 using(var shape=new System.Drawing.Drawing2D.GraphicsPath()){shape.AddEllipse(-390,-350,780,650);using(var glow=new System.Drawing.Drawing2D.PathGradientBrush(shape)){glow.CenterColor=Color.FromArgb(120,49,89,222);glow.SurroundColors=new[]{Color.Transparent};g.FillPath(glow,shape);}}
 for(int i=0;i<42;i++){float y=76+i*2.7f;float wave=(float)Math.Sin(t*1.35+i*.035)*37;using(var pen=new Pen(Color.FromArgb(70-i,70+i*3,181-i*2,255),1.25f))g.DrawBezier(pen,-1200,y-400,-450,450+wave,400,-320-wave,1200,y+120);}
 for(int i=0;i<3;i++){float k=(float)((t*.27+i/3.0)%1);float r=82+220*k;using(var pen=new Pen(Color.FromArgb((int)(49*(1-k)),178,216,255),1))g.DrawEllipse(pen,-r,-r-35,2*r,2*r);}
  float size=94+18*f;g.DrawImage(mark,-size/2,-35-size/2+(1-f)*32,size,size);
 using(var font=new Font("Segoe UI Light",36,FontStyle.Regular,GraphicsUnit.Pixel))using(var fmt=new StringFormat(){Alignment=StringAlignment.Center})g.DrawString("Velora",font,Brushes.White,0,36,fmt);
 using(var p=new Pen(Color.FromArgb(55,255,255,255),3))g.DrawLine(p,-72,110,72,110);
 float x=(float)(49*Math.Sin(t*3));using(var p=new Pen(Color.FromArgb(206,246,255),3))g.DrawLine(p,x-22,110,x+22,110);
 }
 }
 Welcome intro;
 bool finished;
 void reveal(){if(finished)return;finished=true;intro.Dispose();send("reveal",true);if(!test)send("welcome12",true);}
 int skin=1;
 string script(){
 string css=skin==0?"":@"#search a h3{letter-spacing:-.3px!important;font-weight:450!important;transition:color .18s ease}#search a:hover h3{text-decoration-thickness:1px;text-underline-offset:4px}form[role=search] div.RNNXgb{border-radius:26px!important;box-shadow:0 6px 24px #527fb52b!important;border:1px solid #7996cf66!important}#search img{border-radius:12px}#search a:focus-visible{outline:2px solid #648ef0;outline-offset:3px}";
 if(skin==2)css+=@"#search h3{font-size:22px!important;line-height:1.4!important}#search div.VwiC3b{font-size:16px!important;line-height:1.65!important}";
 if(skin==3)css+=@"#search h3{letter-spacing:-.5px!important}#search div.MjjYud{margin-block:8px!important}#search div.VwiC3b{line-height:1.38!important}";
 return "(function(){if(window!==top||location.protocol!=='https:'||!['www.google.com','google.com'].includes(location.hostname)||location.pathname!='/search')return;let s=document.querySelector('style[data-velora-theme]');if(!s){s=document.createElement('style');s.dataset.veloraTheme='';document.head.appendChild(s)}s.textContent="+json.Serialize(css)+"})()";
 }
 async void stylePage(CoreWebView2 core){try{Uri u;if(Uri.TryCreate(core.Source,UriKind.Absolute,out u)&&(u.Host=="www.google.com"||u.Host=="google.com")&&u.AbsolutePath=="/search")await core.ExecuteScriptAsync(script());}catch(InvalidOperationException){}catch(COMException){}}
 Velora(){setUpDiary();
 Text="Velora";Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);AutoScaleMode=AutoScaleMode.None;FormBorderStyle=FormBorderStyle.None;MinimumSize=new Size(780,520);using(var g=CreateGraphics()){float scale=g.DpiX/96f;var area=Screen.PrimaryScreen.WorkingArea;MinimumSize=new Size(Math.Min(area.Width,(int)(780*scale)),Math.Min(area.Height,(int)(520*scale)));Size=new Size(Math.Min(area.Width,(int)(1380*scale)),Math.Min(area.Height,(int)(860*scale)));}StartPosition=FormStartPosition.CenterScreen;
 BackColor=Color.MidnightBlue;Controls.Add(ui);ui.Dock=DockStyle.Fill;var corner=grip=new Panel(){Width=11,Height=11,Cursor=Cursors.SizeNWSE,BackColor=Color.SlateGray};Controls.Add(corner);corner.Location=new Point(ClientSize.Width-6,ClientSize.Height-6);corner.Anchor=AnchorStyles.Bottom|AnchorStyles.Right;corner.BringToFront();using(var shape=new System.Drawing.Drawing2D.GraphicsPath()){shape.AddEllipse(0,0,10,10);grip.Region=new Region(shape);}corner.MouseDown+=delegate{ReleaseCapture();SendMessage(Handle,161,17,0);};
 intro=new Welcome(!File.Exists(Path.Combine(root,"still")));Controls.Add(intro);intro.BringToFront();roundWindow();
 Resize+=delegate{roundWindow();layout();};Shown+=async delegate{try{
 if(test){using(var snap=new Bitmap(Width,Height)){intro.DrawToBitmap(snap,ClientRectangle);snap.Save(Path.Combine(root,"intro.png"),System.Drawing.Imaging.ImageFormat.Png);}}
 foreach(string file in new[]{"home.html","studio.js","studio.css","lake.png","logo.png","tide.png","dusk.png","Vazir-Regular.woff2","Vazir-Light.woff2","Vazir-Bold.woff2","OFL.txt"})using(var s=GetType().Assembly.GetManifestResourceStream(file))using(var f=File.Create(Path.Combine(root,file)))s.CopyTo(f);
 await ui.EnsureCoreWebView2Async(await CoreWebView2Environment.CreateAsync(null,Path.Combine(root,"Shell")));
 var u=ui.CoreWebView2;var addr=new Uri(Path.Combine(root,"home.html")).AbsoluteUri;
 u.Settings.AreDefaultContextMenusEnabled=false;u.Settings.IsZoomControlEnabled=false;u.Settings.AreDevToolsEnabled=false;
 u.NavigationStarting+=(o,e)=>e.Cancel=new Uri(e.Uri)!=new Uri(addr);u.NewWindowRequested+=(o,e)=>e.Handled=true;
 if(test)File.WriteAllText(dnsFile,"velora-dns.invalid 127.0.0.1");env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(root,"Pages"),new CoreWebView2EnvironmentOptions(){AreBrowserExtensionsEnabled=true,AdditionalBrowserArguments=dnsArgs()});
 u.WebMessageReceived+=(o,e)=>{if(test)File.AppendAllText(Path.Combine(root,"log.txt"),e.Source+" "+e.TryGetWebMessageAsString()+"\n");if(new Uri(e.Source)==new Uri(addr))command(e.TryGetWebMessageAsString());};
 u.NavigationCompleted+=async(o,e)=>{if(test)File.AppendAllText(Path.Combine(root,"log.txt"),e.WebErrorStatus+" "+await u.ExecuteScriptAsync("document.title+' '+typeof cmd"));};u.Navigate(addr);
 }catch(Exception e){error(e);Close();}};
 }
 protected override void WndProc(ref Message m){
 base.WndProc(ref m);if(m.Msg==132&&WindowState==FormWindowState.Normal){var p=PointToClient(Cursor.Position);if(p.X>=Width-8&&p.Y>=Height-8)m.Result=(IntPtr)17;}
 }
 bool settingsOpen;
 string[] prefs="1,1,1,1,1,1,1,100,2,0,1,1,1".Split(',');
 void configure(WebView2 view,bool zoom){
 var core=view.CoreWebView2;var cfg=core.Settings;
 cfg.IsStatusBarEnabled=prefs[0]=="1";cfg.AreDefaultContextMenusEnabled=prefs[1]=="1";cfg.IsZoomControlEnabled=prefs[2]=="1";cfg.IsPinchZoomEnabled=prefs[3]=="1";cfg.IsSwipeNavigationEnabled=prefs[4]=="1";cfg.AreDevToolsEnabled=prefs[5]=="1";cfg.IsScriptEnabled=prefs[6]=="1";if(zoom)view.ZoomFactor=Math.Max(.5,Math.Min(2,int.Parse(prefs[7])/100.0));
 core.Profile.PreferredTrackingPreventionLevel=prefs[8]=="3"?CoreWebView2TrackingPreventionLevel.Strict:CoreWebView2TrackingPreventionLevel.Balanced;
 core.Profile.PreferredColorScheme=prefs[9]=="1"?CoreWebView2PreferredColorScheme.Dark:prefs[9]=="2"?CoreWebView2PreferredColorScheme.Light:CoreWebView2PreferredColorScheme.Auto;
 core.Profile.IsGeneralAutofillEnabled=prefs[10]=="1";core.Profile.IsPasswordAutosaveEnabled=prefs[11]=="1";cfg.AreDefaultScriptDialogsEnabled=prefs[12]=="1";
 }
 
 async System.Threading.Tasks.Task testMap(){
 var listener=new System.Net.Sockets.TcpListener(System.Net.IPAddress.Loopback,0);
 using(var view=new WebView2()){try{
 listener.Start();Controls.Add(view);view.Visible=false;
 await view.EnsureCoreWebView2Async(env);
 var wait=listener.AcceptTcpClientAsync();
 view.CoreWebView2.Navigate("http://velora-dns.invalid:"+((System.Net.IPEndPoint)listener.LocalEndpoint).Port+"/");
 var finished=await System.Threading.Tasks.Task.WhenAny(wait,System.Threading.Tasks.Task.Delay(2700));
 bool mapped=finished==wait;
 if(mapped)using(var client=wait.Result){var bytes=System.Text.Encoding.ASCII.GetBytes("HTTP/1.1 200 OK\r\nContent-Length: 2\r\nConnection: close\r\n\r\nOK");await client.GetStream().WriteAsync(bytes,0,bytes.Length);}
 File.WriteAllText(Path.Combine(root,"map-check.txt"),"Local mapping reached loopback: "+mapped);
 }finally{listener.Stop();}}}
 string dnsFile=Path.Combine(root,"domain-map.txt");
 string validHost(string raw){
 string h=raw.Trim().ToLowerInvariant();
 if(h.Length>253||!h.Contains(".")||Uri.CheckHostName(h)!=UriHostNameType.Dns||!System.Text.RegularExpressions.Regex.IsMatch(h,@"^[a-z0-9.-]+$"))throw new FormatException("Enter a hostname, for example www.example.org");
 return h;
 }
 string[] parseRules(string input){
 var rules=new List<string>();
 foreach(var ln in input.Split('\n')){
 if(String.IsNullOrWhiteSpace(ln))continue;
 var pair=ln.Trim().Split(new[]{' ','\t'},StringSplitOptions.RemoveEmptyEntries);System.Net.IPAddress ip;
 if(pair.Length!=2||!System.Net.IPAddress.TryParse(pair[1],out ip)||ip.AddressFamily!=System.Net.Sockets.AddressFamily.InterNetwork||ip.ToString()!=pair[1])throw new FormatException("Use one hostname and IPv4 address per line.");
 var host=validHost(pair[0]);
 if(rules.Count>=50||rules.Any(r=>r.StartsWith(host+" ")))throw new FormatException("Use up to 50 unique hosts.");
 rules.Add(host+" "+ip);}
 return rules.ToArray();}
 string dnsArgs(){
 if(!File.Exists(dnsFile))return "";
 try{var rules=parseRules(File.ReadAllText(dnsFile));if(rules.Length==0)return "";
 return "--host-resolver-rules=\""+String.Join(",",rules.Select(s=>"MAP "+s))+"\"";
 }catch(Exception e){error(e);return "";}}
 async void lookup(string a){
 try{var args=a.Split(',');var host=validHost(args[1]);string[] ips;
 if(args[0]=="Custom"){
 System.Net.IPAddress server;if(args.Length!=3||!System.Net.IPAddress.TryParse(args[2],out server)||server.AddressFamily!=System.Net.Sockets.AddressFamily.InterNetwork||args[2]!=server.ToString()||!Char.IsLetterOrDigit(host[0]))throw new FormatException("Enter a hostname and DNS server IPv4 address.");
 string answer=await System.Threading.Tasks.Task.Run(()=>{var info=new System.Diagnostics.ProcessStartInfo(Path.Combine(Environment.SystemDirectory,"nslookup.exe"),"-timeout=3 -retry=1 -type=A "+host.TrimEnd('.')+". "+server.ToString()){UseShellExecute=false,CreateNoWindow=true,RedirectStandardOutput=true,RedirectStandardError=true};using(var proc=System.Diagnostics.Process.Start(info)){var output=proc.StandardOutput.ReadToEndAsync();var errors=proc.StandardError.ReadToEndAsync();if(!proc.WaitForExit(15000)){proc.Kill();return "Timed out";}return (output.Result+" "+errors.Result).Trim();}});
 send("dnsResult",answer);return;}
 if(args[0]=="System"){ips=(await System.Net.Dns.GetHostAddressesAsync(host)).Where(i=>i.AddressFamily==System.Net.Sockets.AddressFamily.InterNetwork).Select(i=>i.ToString()).ToArray();}
 else{var req=(System.Net.HttpWebRequest)System.Net.WebRequest.Create((args[0]=="Google"?"https://dns.google/resolve?name=":"https://cloudflare-dns.com/dns-query?name=")+host+"&type=A");
 req.Accept="application/dns-json";req.AllowAutoRedirect=false;
 using(var response=await req.GetResponseAsync())using(var sr=new StreamReader(response.GetResponseStream())){
 var map=(Dictionary<string,object>)json.DeserializeObject(await sr.ReadToEndAsync());
 ips=map.ContainsKey("Answer")?((object[])map["Answer"]).Cast<Dictionary<string,object>>().Where(r=>r["type"].ToString()=="1").Select(r=>r["data"].ToString()).ToArray():new string[0];}}
 send("dnsResult",ips.Length==0?"No IPv4 answer":host+"  ·  "+String.Join(", ",ips));
 }catch(Exception ex){send("dnsResult",ex.Message);}}
 void layout(){
 MaximizedBounds=Screen.FromControl(this).WorkingArea;
 foreach(var v in tabs)if(v==active&&v.Source!=null&&v.Source.Scheme!="about"){v.Bounds=new Rectangle(side,top,Math.Max(1,ClientSize.Width-side-right),Math.Max(1,ClientSize.Height-top));v.Visible=!test&&!settingsOpen;v.BringToFront();grip.BringToFront();}else v.Visible=false;
 }
 void send(string key,object data){if(!IsDisposed&&ui.CoreWebView2!=null)ui.CoreWebView2.PostWebMessageAsJson(json.Serialize(new {key,data}));}
 void sync(){layout();send("tabs",new {index=tabs.IndexOf(active),items=tabs.Select(v=>new {profile=owner(v),title=v.CoreWebView2.DocumentTitle,url=v.CoreWebView2.Source=="about:blank"?"":v.CoreWebView2.Source}).ToArray()});}
 void select(WebView2 v){active=v;v.CoreWebView2.Resume();sync();if(v.Source!=null&&v.Source.Scheme!="about")v.Focus();else ui.Focus();}
 bool allowed(string s){Uri x;return Uri.TryCreate(s,UriKind.Absolute,out x)&&(x.Scheme=="https"||x.Scheme=="http");}
 async void add(string url,string account=null){try{
 var v=new WebView2(){Visible=false};Controls.Add(v);await initPage(v,account??owner(active));tabs.Add(v);
 var c=v.CoreWebView2;c.Settings.IsWebMessageEnabled=false;configure(v,true);trackPage(v);
 c.NewWindowRequested+=(o,e)=>{e.Handled=true;if(e.IsUserInitiated&&allowed(e.Uri))add(e.Uri,owner(v));};
 c.NavigationStarting+=(o,e)=>{if(!allowed(e.Uri))e.Cancel=true;else if(v==active)send("load",true);};
 c.SourceChanged+=delegate{sync();};c.DocumentTitleChanged+=delegate{sync();};
 c.NavigationCompleted+=(o,e)=>{sync();if(e.IsSuccess){send("history",c.Source);stylePage(c);}if(active==v)send("load",false);};
 v.KeyDown+=(o,e)=>{if(e.Control&&new[]{Keys.T,Keys.W,Keys.L,Keys.R,Keys.D,Keys.K}.Contains(e.KeyCode)){e.Handled=true;if(e.KeyCode==Keys.L||e.KeyCode==Keys.K)ui.Focus();send("key",e.KeyCode.ToString());}};
 select(v);reveal();if(allowed(url))c.Navigate(url);else send("focus","");
 if(test){var fake=Directory.CreateDirectory(Path.Combine(root,"fake","Chrome","Default"));File.WriteAllText(Path.Combine(fake.FullName,"Bookmarks"),"{\"roots\":{\"bar\":{\"children\":[{\"url\":\"https://example.org/\"},{\"url\":\"javascript:test\"}]}}}");var dir=Directory.CreateDirectory(Path.Combine(root,"fixture"));File.WriteAllText(Path.Combine(dir.FullName,"index.html"),"<title>Velora test</title><p>Ready</p>");c.SetVirtualHostNameToFolderMapping("velora.test",dir.FullName,CoreWebView2HostResourceAccessKind.Deny);c.NavigationCompleted+=async(o,e)=>{if(e.IsSuccess){await c.ExecuteScriptAsync("document.body.innerHTML='<div id=search><a href=https://example.org/><h3>Example</h3></a></div>'");var check=script().Replace("www.google.com","velora.test").Replace("/search","/index.html");await c.ExecuteScriptAsync(check);var evidence=await c.ExecuteScriptAsync("[document.querySelector('h3').textContent,document.querySelector('a').href,document.querySelector('style[data-velora-theme]').textContent.length]");File.WriteAllText(Path.Combine(root,"styles.txt"),evidence);send("test",c.DocumentTitle);}};c.Navigate("https://velora.test/index.html");}
 }catch(Exception e){reveal();error(e);}}
 async void command(string s){try{
 int n=s.IndexOf('|');string k=s.Substring(0,n),a=s.Substring(n+1);var c=active==null?null:active.CoreWebView2;
 switch(k){
 case "appearance":var opts=a.Split(',');int rad=Math.Max(0,Math.Min(40,int.Parse(opts[0])));if(rad!=curve){curve=rad;roundWindow();}int sk=int.Parse(opts[1]);if(sk!=skin){skin=sk;foreach(var w in tabs)stylePage(w.CoreWebView2);}var file=Path.Combine(root,"still");if(opts[2]=="1"){if(!File.Exists(file))File.WriteAllText(file,"1");}else if(File.Exists(file))File.Delete(file);break;
 case "dnsRead":send("dnsMap",File.Exists(dnsFile)?File.ReadAllText(dnsFile):"");break;
 case "dnsWrite":var lines=parseRules(a);File.WriteAllLines(dnsFile,lines);send("dnsSaved",lines.Length);break;
 case "lookup":lookup(a);break;
 case "moveTab":var offset=int.Parse(a);var tabPos=tabs.IndexOf(active);if(tabPos+offset>=0&&tabPos+offset<tabs.Count){tabs.RemoveAt(tabPos);tabs.Insert(tabPos+offset,active);sync();}break;
 case "muteOthers":foreach(var tab in tabs)if(tab!=active)tab.CoreWebView2.IsMuted=a=="1";break;
 case "audit":analytics(a);break;
 case "desk":desk(a);break;
 case "fonts":send("fonts",FontFamily.Families.Select(z=>z.Name).Distinct().OrderBy(z=>z).ToArray());break;
 case "config":var previous=prefs;prefs=a.Split(',');foreach(var w in tabs)configure(w,previous[7]!=prefs[7]);break;
 case "saveLinks":case "saveGroups":saveData(a,k=="saveLinks");break; case "copy":if(allowed(a))Clipboard.SetText(a);break;
 case "folder":using(var folder=new FolderBrowserDialog()){if(folder.ShowDialog()==DialogResult.OK)c.Profile.DefaultDownloadFolderPath=folder.SelectedPath;}break;
 case "clear":if(a=="cache")await c.Profile.ClearBrowsingDataAsync(CoreWebView2BrowsingDataKinds.DiskCache);else if(a=="cookies"&&MessageBox.Show("Sign out of sites in Velora and remove their cookies?","Velora",MessageBoxButtons.YesNo)==DialogResult.Yes)await c.Profile.ClearBrowsingDataAsync(CoreWebView2BrowsingDataKinds.Cookies);else break;send("cleared",a);break;
 case "discover":discover();break;
 case "import":var parts=a.Split(',');var directory=dirs[int.Parse(parts[0])];var result=await System.Threading.Tasks.Task.Run(()=>readProfile(directory,parts[1]));send("imported",result);break;
 case "google":System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(a=="mail"?"https://mail.google.com/":"https://passwords.google.com/"){UseShellExecute=true});break;
 case "zoom":active.ZoomFactor=Math.Max(.5,Math.Min(3,a=="reset"?1:active.ZoomFactor+(a=="+"?.1:-.1)));break;
 case "pin":TopMost=!TopMost;send("pin",TopMost);break;
 case "capture":if(active.Source!=null)using(var dialog=new SaveFileDialog(){Filter="PNG image|*.png",FileName="Velora-"+DateTime.Now.ToString("yyyyMMdd-HHmmss")+".png"})if(dialog.ShowDialog()==DialogResult.OK)using(var png=File.Create(dialog.FileName))await c.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,png);break;
 case "print":c.ShowPrintUI();break;
 case "downloads":c.OpenDefaultDownloadDialog();break;
 case "drag":ReleaseCapture();SendMessage(Handle,161,2,0);break;
 case "max":WindowState=WindowState==FormWindowState.Normal?FormWindowState.Maximized:FormWindowState.Normal;break;
 case "min":WindowState=FormWindowState.Minimized;break;
 case "exit":Close();break;
 case "new":add(a);break;
 case "layout":var pair=a.Split(',');side=int.Parse(pair[0]);right=int.Parse(pair[1]);top=int.Parse(pair[2]);settingsOpen=pair.Length>3&&pair[3]=="1";layout();break;
 case "select":select(tabs[int.Parse(a)]);if(siteOf(active)!="")note(owner(active),"switch",siteOf(active));break;
 case "close":int i=int.Parse(a);var old=tabs[i];if(siteOf(old)!="")note(owner(old),"closed",siteOf(old));tabArchives.Remove(old);tabs.Remove(old);old.Dispose();if(tabs.Count==0){active=null;add("",owner(old));}else select(active==old?tabs[Math.Min(i,tabs.Count-1)]:active);break;
 case "go":if(allowed(a)){if(c==null)add(a);else{c.Navigate(a);active.Focus();}}break;
 case "back":if(c.CanGoBack)c.GoBack();break;
 case "next":if(c.CanGoForward)c.GoForward();break;
 case "reload":c.Reload();break;
 case "focus":ui.Focus();break;
 case "mute":c.IsMuted=!c.IsMuted;break;
 case "dev":c.OpenDevToolsWindow();break;
 case "sleep":foreach(var t in tabs.ToArray())if(t!=active&&!t.CoreWebView2.IsDocumentPlayingAudio)await t.CoreWebView2.TrySuspendAsync();break;
 case "resume":c.Resume();break;
 case "archive":if(c!=null)await archivePage(active,a);break;
 case "ext":if(c==null)return;
 if(a=="add")await installAddon(c.Profile);
 else foreach(var ext in await c.Profile.GetBrowserExtensionsAsync()){if(a=="open"+ext.Id)await addonWindow(ext);if(a==ext.Id)await ext.EnableAsync(!ext.IsEnabled);if(a=="-"+ext.Id)await ext.RemoveAsync();}
 send("extensions",(await c.Profile.GetBrowserExtensionsAsync()).Select(x=>addonInfo(x)).ToArray());break;
 case "done":if(test){await testMap();await testProfiles();File.WriteAllText(Path.Combine(root,"radius.txt"),"radius="+curve+" corner="+(Region==null||Region.IsVisible(0,0))+" center="+(Region==null||Region.IsVisible(Width/2,Height/2)));active.Visible=false;ui.Dock=DockStyle.None;ui.Size=new Size(3840,2160);ui.ZoomFactor=2;await System.Threading.Tasks.Task.Delay(950);using(var st=File.Create(Path.Combine(root,"view.png")))await ui.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,st);var checks=await ui.CoreWebView2.ExecuteScriptAsync("(()=>{let result={};for(const p of pages){prefs(p);result[p]=prefNodes.filter(o=>!o.row.hidden).length}prefs('Extensions');let old=$('pins').childElementCount;let tool=()=>document.querySelectorAll('#builtIn .addon')[3];tool().querySelector('input').click();tool().querySelector('.pinButton').click();result.pinAdded=$('pins').childElementCount===old+1;tool().querySelector('.pinButton').click();tool().querySelector('input').click();result.restore=$('pins').childElementCount===old;extPage(true);result.installed=$('customExt').offsetWidth>0;extPage(false);timerClick();result.timer=!!end;timerClick();switchTheme('Light');result.light=!document.body.classList.contains('night');switchTheme('Dark');prefs('Pinned sites');let orig=structuredClone(tiles);let fields=document.querySelectorAll('.dockForm input');fields[0].value='Sample';fields[1].value='example.org';document.querySelector('.dockForm button').click();result.dock=JSON.parse(ls.dockV3).length===orig.length+1;tiles=orig;persistTiles();let groups=structuredClone(collections),it=items;items=[{title:'test',url:'https://example.org/'},{title:'second',url:'https://example.net/'}];prefs('Sessions');document.querySelectorAll('.pick')[1].checked=false;document.querySelector('#sessions button.primary').click();result.group=JSON.parse(ls.collections)[0].urls.length===1;items=it;collections=groups;saveCollections();result.fx=effects.length;document.body.classList.remove('still');$('motion').checked=false;for(let n=0;n<30;n++){playFx($('search'),n);document.querySelectorAll('.fxMask').forEach(e=>e.remove())}result.motion=1;result.font=document.fonts.check('16px Vazir');result.ui=getComputedStyle(document.body).fontFamily;result.dns=!!$('dnsMap');prefs('Search effects');return result})()");File.WriteAllText(Path.Combine(root,"checks.txt"),checks);await System.Threading.Tasks.Task.Delay(380);using(var st=File.Create(Path.Combine(root,"fx.png")))await ui.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,st);await ui.CoreWebView2.ExecuteScriptAsync("show('');$('motion').checked=false;document.body.classList.remove('still')");await System.Threading.Tasks.Task.Delay(700);using(var st=File.Create(Path.Combine(root,"clean.png")))await ui.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,st);File.WriteAllText(Path.Combine(root,"result.txt"),a);Close();}break;
 }
 }catch(Exception e){error(e);}}
}