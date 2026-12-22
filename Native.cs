using System;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using System.Collections.Generic;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
partial class Velora{
 class Job {public CoreWebView2DownloadOperation op;public string owner;public int id;public DateTime started;public long last;public double speed;}
 List<Job> jobs=new List<Job>();
 int serial;
 string owner(WebView2 w){return w==null?"main":w.Tag as string??"main";}
 async System.Threading.Tasks.Task initPage(WebView2 w,string id){
 w.Tag=id;
 if(id=="main")await w.EnsureCoreWebView2Async(env);
 else {var opts=env.CreateCoreWebView2ControllerOptions();opts.ProfileName=id;await w.EnsureCoreWebView2Async(env,opts);}
 w.CoreWebView2.DownloadStarting+=(s,e)=>{if(test){e.ResultFilePath=Path.GetFullPath(Path.Combine(root,"fixture-"+Guid.NewGuid().ToString("N")+".txt"));e.Handled=true;}var d=e.DownloadOperation;if(siteOf(w)!="")note(id,"download",siteOf(w));jobs.Add(new Job{op=d,owner=id,id=++serial,started=DateTime.UtcNow});if(!test)send("started",id);};
 }
 void reportJobs(){
 var a=new List<object>();foreach(var j in jobs.Where(j=>j.owner==owner(active)).ToArray())try{
 var d=j.op;var age=(DateTime.UtcNow-j.started).TotalSeconds;
 if(age>.3){j.speed=Math.Max(0,(d.BytesReceived-j.last)/age);j.last=d.BytesReceived;j.started=DateTime.UtcNow;}
 a.Add(new {id=j.id,file=Path.GetFileName(d.ResultFilePath),received=d.BytesReceived,total=d.TotalBytesToReceive,status=d.State.ToString(),reason=d.InterruptReason.ToString(),resume=d.CanResume,speed=j.speed,mime=d.MimeType});
 }catch(Exception){jobs.Remove(j);}
 send("jobs",a);
 }
 async void desk(string msg){try{
 var x=msg.Split(',');var id=owner(active);
 if(x[0]=="clip"){string data=x[1]=="title"?active.CoreWebView2.DocumentTitle:String.Join(Environment.NewLine,tabs.Where(t=>owner(t)==id&&allowed(t.CoreWebView2.Source)).Select(t=>t.CoreWebView2.Source));if(!String.IsNullOrEmpty(data))Clipboard.SetText(data);return;}
 if(x[0]=="sort"){var sorted=tabs.OrderBy(t=>t.CoreWebView2.DocumentTitle).ToArray();tabs.Clear();tabs.AddRange(sorted);sync();return;}
 if(x[0]=="refresh"){foreach(var tab in tabs)if(owner(tab)==id&&allowed(tab.CoreWebView2.Source))tab.CoreWebView2.Reload();return;}
 if(x[0]=="scroll"){await active.CoreWebView2.ExecuteScriptAsync(x[1]=="top"?"scrollTo({top:0,behavior:'smooth'})":"scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'})");return;}
 if(x[0]=="switch"&&System.Text.RegularExpressions.Regex.IsMatch(x[1],@"^(main|user[0-9]{1,16})$")){
 var dest=tabs.LastOrDefault(v=>owner(v)==x[1]);if(dest==null)add("",x[1]);else select(dest);return;}
 if(active==null)return;var c=active.CoreWebView2;var prof=c.Profile;
 if(x[0]=="cookies"){
 var list=await prof.CookieManager.GetCookiesAsync(null);
 if(owner(active)!=id)return;
 if(x.Length>1&&x[1].Length>0){
 var target=list.Where(z=>z.Domain==x[1]).ToList();
 if(target.Count>0&&MessageBox.Show("Delete cookies for "+x[1]+"? You may be signed out.","Velora",MessageBoxButtons.YesNo)==DialogResult.Yes){
 foreach(var item in target)prof.CookieManager.DeleteCookie(item);list=await prof.CookieManager.GetCookiesAsync(null);}}
 if(owner(active)==id)send("jar",list.GroupBy(z=>z.Domain).Select(g=>new {host=g.Key,count=g.Count(),session=g.Count(z=>z.IsSession),secure=g.Count(z=>z.IsSecure)}).OrderByDescending(z=>z.count).Take(5000).ToArray());return;}
 if(x[0]=="forget"){
 if(MessageBox.Show("Remove saved passwords for this Velora profile? This cannot be undone.","Velora",MessageBoxButtons.YesNo,MessageBoxIcon.Warning,MessageBoxDefaultButton.Button2)==DialogResult.Yes){await prof.ClearBrowsingDataAsync(CoreWebView2BrowsingDataKinds.PasswordAutosave);send("cleared","passwords");}return;}
 if(x[0]=="accounts"){System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo("https://accounts.google.com/AccountChooser"){UseShellExecute=true});return;}
 if(x[0]=="jobs"){reportJobs();return;}
 if(x[0]=="job"){
 var targets=jobs.Where(j=>j.owner==id&&(x[1]=="all"||j.id.ToString()==x[1])).ToList();
 if(x[2]=="cancel"&&MessageBox.Show("Cancel the selected downloads?","Velora",MessageBoxButtons.YesNo)!=DialogResult.Yes)return;
 foreach(var j in targets){var d=j.op;
 if(x[2]=="pause"&&d.State==CoreWebView2DownloadState.InProgress)d.Pause();
 if(x[2]=="resume"&&d.CanResume)d.Resume();
 if(x[2]=="cancel"&&(d.CanResume||d.State==CoreWebView2DownloadState.InProgress))d.Cancel();
 if(x[2]=="dismiss"&&d.State!=CoreWebView2DownloadState.InProgress&&!d.CanResume)jobs.Remove(j);
 if(x[2]=="folder"&&Directory.Exists(Path.GetDirectoryName(d.ResultFilePath)))System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(Path.GetDirectoryName(d.ResultFilePath)){UseShellExecute=true});
 }reportJobs();}
 }catch(Exception e){error(e);}}
 async System.Threading.Tasks.Task testProfiles(){
 using(var view=new WebView2()){Controls.Add(view);view.Visible=false;await initPage(view,"user98765");
 try{
 var folder=Directory.CreateDirectory(Path.Combine(root,"qa-addon")).FullName;
 File.WriteAllText(Path.Combine(folder,"manifest.json"),"{\"manifest_version\":3,\"name\":\"QA Velora\",\"version\":\"1.0\",\"action\":{\"default_popup\":\"panel.html\",\"default_icon\":\"mark.png\"}}");
 File.WriteAllText(Path.Combine(folder,"panel.html"),"<title>AddonOK</title>");
 using(var mark=new System.Drawing.Bitmap(32,32))mark.Save(Path.Combine(folder,"mark.png"),System.Drawing.Imaging.ImageFormat.Png);
 var pack=Path.Combine(root,Guid.NewGuid()+".zip");
 System.IO.Compression.ZipFile.CreateFromDirectory(folder,pack);
 var dir=unpackAddon(pack);
 var ext=await view.CoreWebView2.Profile.AddBrowserExtensionAsync(dir);
 File.WriteAllText(pluginMap(ext.Id),dir);
 var info=addonInfo(ext);
 view.CoreWebView2.Navigate("chrome-extension://"+ext.Id+"/"+info["popup"]);
 for(int n=0;n<20&&view.CoreWebView2.DocumentTitle!="AddonOK";n++)await System.Threading.Tasks.Task.Delay(100);
 var result13=await ui.CoreWebView2.ExecuteScriptAsync("(()=>{let old=ls.saved;ls.saved=JSON.stringify(['https://www.unique13.invalid/page']);let r=['url','search'].map(id=>{let b=$(id);b.value='uniqu';b.dispatchEvent(new InputEvent('input',{inputType:'insertText'}));return [b.value,b.selectionStart]});ls.saved=old||'[]';return r})()");
 File.WriteAllText(Path.Combine(root,"qa13.txt"),view.CoreWebView2.DocumentTitle+" icon="+((string)info["icon"]).Length+" "+result13);
 await ext.RemoveAsync();
 }catch(Exception err){File.WriteAllText(Path.Combine(root,"qa13.txt"),err.ToString());}
 var first=active.CoreWebView2.Profile.CookieManager;var second=view.CoreWebView2.Profile.CookieManager;var cookie=first.CreateCookie("velora_test","sample","profile-check.invalid","/");
 first.AddOrUpdateCookie(cookie);
 var a=await first.GetCookiesAsync("https://profile-check.invalid/");var b=await second.GetCookiesAsync("https://profile-check.invalid/");
 File.WriteAllText(Path.Combine(root,"isolation.txt"),"Test cookie counts "+a.Count+" and "+b.Count);first.DeleteCookie(cookie);}
 await active.CoreWebView2.ExecuteScriptAsync("(()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['Velora local test'],{type:'text/plain'}));a.download='fixture.txt';document.body.appendChild(a);a.click()})()");
 for(int z=0;z<20&&(jobs.Count==0||jobs[0].op.State==CoreWebView2DownloadState.InProgress);z++)await System.Threading.Tasks.Task.Delay(100);
 File.AppendAllText(Path.Combine(root,"isolation.txt")," download="+(jobs.Count>0?jobs[0].op.State+" "+jobs[0].op.InterruptReason+" bytes="+jobs[0].op.BytesReceived:"none"));
 try{
 var check14=await ui.CoreWebView2.ExecuteScriptAsync("(()=>{try{let old=ls.guessMode;let a=[0,1,2].map(m=>{ls.guessMode=m;let b=$('search');b.value='weath';b.dispatchEvent(new InputEvent('input',{inputType:'insertText'}));return b.value});ls.guessMode=old||0;quickPanel();a.push($('miniAddons').innerText);show('');return a}catch(e){return String(e)}})()");
 File.WriteAllText(Path.Combine(root,"qa14.txt"),check14);
 var shot=await snapshotHtml(active);writeBook(Path.Combine(root,"qa14.html"),new List<string>{shot,shot});
 }catch(Exception err14){File.AppendAllText(Path.Combine(root,"qa14.txt"),err14.ToString());}
 await verifyMetrics();var proof=await ui.CoreWebView2.ExecuteScriptAsync("verifyLumen()");File.AppendAllText(Path.Combine(root,"isolation.txt")," toolbar="+await ui.CoreWebView2.ExecuteScriptAsync("[!!document.getElementById('impBtn'),document.querySelectorAll('#transferHub button').length,!!document.querySelector('#userKey .velFace')]")+" export="+exportText("[\"https://example.org/a?x=1&b=2\"]",true).Contains("&amp;b=2"));
 File.AppendAllText(Path.Combine(root,"isolation.txt")," "+proof);
 foreach(var pg in new[]{"Accounts","Import & export"}){await ui.CoreWebView2.ExecuteScriptAsync("prefs('"+pg+"')");await System.Threading.Tasks.Task.Delay(370);using(var st=File.Create(Path.Combine(root,pg+".png")))await ui.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,st);}
 await ui.CoreWebView2.ExecuteScriptAsync("prefs('Appearance')");
 
 }
}