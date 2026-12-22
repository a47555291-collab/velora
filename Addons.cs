using System;
using System.IO;
using System.Linq;
using System.IO.Compression;
using System.Collections.Generic;
using System.Windows.Forms;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;
partial class Velora{
 string pluginMap(string id){return Path.Combine(root,"addon-"+id+".txt");}
 string unpackAddon(string file){
 if(Path.GetFileName(file).Equals("manifest.json",StringComparison.OrdinalIgnoreCase))return Path.GetDirectoryName(file);
 string dir=Path.Combine(root,"Addons",Guid.NewGuid().ToString("N"));
 using(var z=ZipFile.OpenRead(file)){
 if(z.Entries.Count>6000||z.Entries.Sum(i=>i.Length)>128*1024*1024)throw new IOException("Extension too large");
 foreach(var i in z.Entries)if(i.FullName.Contains(":")||i.FullName.Replace('\\','/').Split('/').Contains("..")||Path.IsPathRooted(i.FullName))throw new IOException("Invalid ZIP path");
 z.ExtractToDirectory(dir);
 }
 if(File.Exists(Path.Combine(dir,"manifest.json")))return dir;
 var files=Directory.GetFiles(dir,"manifest.json",SearchOption.AllDirectories);
 if(files.Length!=1)throw new IOException("Expected one manifest.json");
 return Path.GetDirectoryName(files[0]);
 }
 async System.Threading.Tasks.Task installAddon(CoreWebView2Profile profile){
 using(var dlg=new OpenFileDialog{Filter="Extension|manifest.json;*.zip|ZIP|*.zip|Manifest|manifest.json",Title="انتخاب افزونه • ZIP / manifest.json"}){
 if(dlg.ShowDialog(this)!=DialogResult.OK)return;
 if(MessageBox.Show("فقط افزونه‌های مورد اعتماد را نصب کنید. افزونه ممکن است اطلاعات صفحه‌ها را بخواند یا تغییر دهد.\n"+Path.GetFileName(dlg.FileName),"Velora",MessageBoxButtons.YesNo,MessageBoxIcon.Warning,MessageBoxDefaultButton.Button2)!=DialogResult.Yes)return;
 var dir=unpackAddon(dlg.FileName);
 var installed=await profile.AddBrowserExtensionAsync(dir);
 File.WriteAllText(pluginMap(installed.Id),dir);
 if(!installed.IsEnabled)await installed.EnableAsync(true);
 }}
 string addonField(object obj,string key){
 var map=obj as Dictionary<string,object>;if(map==null||!map.ContainsKey(key))return "";
 return map[key] as string??"";
 }
 Dictionary<string,object> addonInfo(CoreWebView2BrowserExtension x){
 var data=new Dictionary<string,object>{{"Name",x.Name},{"Id",x.Id},{"IsEnabled",x.IsEnabled},{"icon",""},{"popup",""}};
 try{
 var dir=File.ReadAllText(pluginMap(x.Id));
 var m=json.Deserialize<Dictionary<string,object>>(File.ReadAllText(Path.Combine(dir,"manifest.json")));
 object action,icons=null;
 if(m.TryGetValue("action",out action)||m.TryGetValue("browser_action",out action)){
 data["popup"]=addonField(action,"default_popup");
 var a=action as Dictionary<string,object>;if(a!=null)a.TryGetValue("default_icon",out icons);}
 if(icons==null)m.TryGetValue("icons",out icons);
 var set=icons as Dictionary<string,object>;
 string icon=icons as string;
 if(set!=null)icon=set.OrderByDescending(i=>i.Key=="48").Select(i=>i.Value as string).FirstOrDefault();
 if(!String.IsNullOrEmpty(icon)&&!icon.Contains(":")&&!icon.Contains("..")&&!icon.Contains("\\")){
 var file=Path.Combine(dir,icon.TrimStart('/'));
 if(new FileInfo(file).Length<524288&&file.EndsWith(".png",StringComparison.OrdinalIgnoreCase))data["icon"]="data:image/png;base64,"+Convert.ToBase64String(File.ReadAllBytes(file));}
 }catch{}
 return data;
 }
 async System.Threading.Tasks.Task addonWindow(CoreWebView2BrowserExtension x){
 var path=(string)addonInfo(x)["popup"];
 if(!x.IsEnabled||String.IsNullOrEmpty(path))return;
 string origin="chrome-extension://"+x.Id+"/";
 var target=new Uri(new Uri(origin),path);
 if(!target.AbsoluteUri.StartsWith(origin,StringComparison.Ordinal))return;
 var id=owner(active);
 var f=new Form{Text=x.Name,Width=440,Height=600,StartPosition=FormStartPosition.CenterParent};
 var w=new WebView2{Dock=DockStyle.Fill};f.Controls.Add(w);f.Show(this);
 await initPage(w,id);
 w.CoreWebView2.NavigationStarting+=(o,e)=>{if(!e.Uri.StartsWith(origin,StringComparison.Ordinal))e.Cancel=true;};
 w.CoreWebView2.Navigate(target.AbsoluteUri);
 }
}
